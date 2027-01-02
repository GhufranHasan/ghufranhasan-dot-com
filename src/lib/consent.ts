export const CONSENT_COOKIE = 'gh_consent'
export const CONSENT_VERSION = 1
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60
export const CONSENT_CHANGED = 'gh:consent-change'
export const NOTICE_VERSION = '2027-01-02'
export type PrivacySignal = 'gpc' | 'dnt' | 'none' | 'unavailable'

// Static HTML must not infer permission from a saved cookie alone.
let policy: PrivacySignal | 'pending' = 'pending'
let blockedWrite = false
export function privacyState() {
  return browserSignal() || (blockedWrite ? 'unavailable' : policy)
}

export function cookieText() {
  try {
    return document.cookie
  } catch {
    return ''
  }
}

export async function resolvePrivacyPolicy(signal: AbortSignal) {
  let next: PrivacySignal = 'unavailable'
  try {
    const response = await fetch('/api/privacy/consent', {
      mode: 'same-origin', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer',
      signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
    })
    const body = response.ok ? await response.json() : null
    if (body?.version === NOTICE_VERSION && ['gpc', 'dnt', 'none'].includes(body.signal)) {
      // Access can throw in a sandbox even when cookies are readable.
      window.localStorage.getItem('gh_visitor_signal')
      window.sessionStorage.getItem('gh_site_session_id')
      next = body.signal
    }
  } catch {
    // The enquiry flow remains available even when optional processing is disabled.
  }
  if (signal.aborted) return
  policy = next
  rememberSignal()
  window.dispatchEvent(new Event(CONSENT_CHANGED))
}

export function rememberSignal() {
  const state = privacyState()
  if ((state === 'gpc' || state === 'dnt') && parseConsent(cookieText())?.analytics) {
    try {
      saveConsent({ analytics: false, marketing: false }, 'signal')
    } catch {
      clearOptionalStorage()
    }
  }
}

export type Consent = {
  version: number
  necessary: true
  analytics: boolean
  marketing: boolean
  updatedAt: number
}

export function parseConsent(cookieHeader: string, now = Date.now()): Consent | null {
  try {
    const encoded = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))
      ?.slice(CONSENT_COOKIE.length + 1)
    if (!encoded || encoded.length > 600) return null
    const value = JSON.parse(decodeURIComponent(encoded))
    if (
      value.version !== CONSENT_VERSION ||
      value.necessary !== true ||
      typeof value.analytics !== 'boolean' ||
      typeof value.marketing !== 'boolean' ||
      !Number.isFinite(value.updatedAt) ||
      value.updatedAt > now + 60_000 ||
      value.updatedAt <= now - CONSENT_MAX_AGE * 1000
    )
      return null
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: value.analytics,
      marketing: value.analytics && value.marketing,
      updatedAt: value.updatedAt,
    }
  } catch {
    return null
  }
}

function browserSignal() {
  if (typeof navigator === 'undefined') return null
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true) return 'gpc'
  return navigator.doNotTrack === '1' ||
    (typeof window !== 'undefined' && (window as Window & { doNotTrack?: string }).doNotTrack === '1')
    ? 'dnt' : null
}

export function requestSignal(headers: Headers) {
  if (headers.get('sec-gpc') === '1') return 'gpc'
  return headers.get('dnt') === '1' ? 'dnt' : 'none'
}

export function requestConsent(headers: Headers) {
  const consent = parseConsent(headers.get('cookie') || '')
  const restricted = requestSignal(headers) !== 'none'
  return {
    analytics: !!consent?.analytics && !restricted,
    marketing: !!consent?.marketing && !restricted,
  }
}

export function currentConsent() {
  if (typeof document === 'undefined') return null
  const consent = parseConsent(cookieText())
  return consent && privacyState() !== 'none'
    ? { ...consent, analytics: false, marketing: false }
    : consent
}

export function expireCookie(name: string) {
  if (typeof document === 'undefined') return
  const host = location.hostname
  const domains = ['', ...host.split('.').map((_, index, parts) => parts.slice(index).join('.'))]
  for (const domain of domains) {
    document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ''}${location.protocol === 'https:' ? '; Secure' : ''}`
  }
}

export function clearOptionalStorage() {
  if (typeof window === 'undefined') return
  const globals = window as unknown as Record<string, unknown>
  for (const key of Object.keys(window)) if (key.startsWith('ga-disable-')) globals[key] = true
  window.dispatchEvent(new Event('gh:stop-analytics'))
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      for (const key of ['gh_visitor_signal', 'gh_site_visitor_id', 'gh_site_session_id'])
        window[storageName].removeItem(key)
    } catch {
      /* Storage may be disabled by the browser. */
    }
  }
  for (const entry of cookieText().split(';')) {
    const name = entry.trim().split('=')[0]
    if (
      /^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gcl_|gh_visitor_signal$|gh_site_(visitor|session)_id$)/.test(
        name
      )
    )
      try { expireCookie(name) } catch { /* Storage permissions may have changed. */ }
  }
}

export function saveConsent(
  choices: { analytics: boolean; marketing: boolean },
  source: 'banner' | 'preferences' | 'signal' = 'banner'
) {
  const state = privacyState()
  const restricted = state !== 'none'
  const previous = parseConsent(cookieText())
  const consent: Consent = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: choices.analytics && !restricted,
    marketing: choices.analytics && choices.marketing && !restricted,
    updatedAt: Date.now(),
  }
  try {
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(consent))}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${process.env.NODE_ENV === 'production' || location.protocol === 'https:' ? '; Secure' : ''}`
  } catch { /* Verify persistence below. */ }
  const persisted = parseConsent(cookieText())
  if (!persisted || persisted.updatedAt !== consent.updatedAt ||
    persisted.analytics !== consent.analytics || persisted.marketing !== consent.marketing) {
    blockedWrite = true
    if (typeof window !== 'undefined') {
      clearOptionalStorage()
      window.dispatchEvent(new Event(CONSENT_CHANGED))
    }
    throw new Error('Consent was not persisted')
  }
  if (!consent.analytics) clearOptionalStorage()
  window.dispatchEvent(new Event(CONSENT_CHANGED))
  try {
    const channel = new BroadcastChannel(CONSENT_COOKIE)
    channel.postMessage('updated')
    channel.close()
  } catch { /* Other tabs also check the cookie on focus. */ }
  const withdrawn = (previous?.analytics && !consent.analytics) || (previous?.marketing && !consent.marketing)
  if (typeof fetch === 'function') void fetch('/api/privacy/consent', {
    method: 'POST', mode: 'same-origin', redirect: 'error', referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ source, action: withdrawn ? 'withdraw' : 'choose', signal: state, version: NOTICE_VERSION }),
  }).catch(() => { /* A receipt is never a prerequisite for withdrawal. */ })
  return consent
}
