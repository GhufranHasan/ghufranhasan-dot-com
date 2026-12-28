export const CONSENT_COOKIE = 'gh_consent'
export const CONSENT_VERSION = 1
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60
export const CONSENT_CHANGED = 'gh:consent-change'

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

export function browserPrivacySignal() {
  if (typeof navigator === 'undefined') return false
  return (
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true ||
    navigator.doNotTrack === '1' ||
    (typeof window !== 'undefined' &&
      (window as Window & { doNotTrack?: string }).doNotTrack === '1')
  )
}

export function requestConsent(headers: Headers) {
  const consent = parseConsent(headers.get('cookie') || '')
  const restricted = headers.get('sec-gpc') === '1' || headers.get('dnt') === '1'
  return {
    analytics: !!consent?.analytics && !restricted,
    marketing: !!consent?.marketing && !restricted,
  }
}

export function currentConsent() {
  if (typeof document === 'undefined') return null
  const consent = parseConsent(document.cookie)
  return consent && browserPrivacySignal()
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
  if (Array.isArray(globals.dataLayer)) globals.dataLayer.length = 0
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      for (const key of ['gh_visitor_signal', 'gh_site_visitor_id', 'gh_site_session_id'])
        window[storageName].removeItem(key)
    } catch {
      /* Storage may be disabled by the browser. */
    }
  }
  for (const entry of document.cookie.split(';')) {
    const name = entry.trim().split('=')[0]
    if (
      /^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gcl_|gh_visitor_signal$|gh_site_(visitor|session)_id$)/.test(
        name
      )
    )
      expireCookie(name)
  }
}

export function saveConsent(choices: { analytics: boolean; marketing: boolean }) {
  const restricted = browserPrivacySignal()
  const consent: Consent = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: choices.analytics && !restricted,
    marketing: choices.analytics && choices.marketing && !restricted,
    updatedAt: Date.now(),
  }
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(consent))}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${process.env.NODE_ENV === 'production' || location.protocol === 'https:' ? '; Secure' : ''}`
  const persisted = parseConsent(document.cookie)
  if (!persisted || persisted.updatedAt !== consent.updatedAt ||
    persisted.analytics !== consent.analytics || persisted.marketing !== consent.marketing) {
    throw new Error('Consent was not persisted')
  }
  if (!consent.analytics) clearOptionalStorage()
  window.dispatchEvent(new Event(CONSENT_CHANGED))
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel(CONSENT_COOKIE)
    channel.postMessage('updated')
    channel.close()
  }
  return consent
}
