'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import {
  cookieText,
  privacyState,
  rememberSignal,
  resolvePrivacyPolicy,
  clearOptionalStorage,
  CONSENT_CHANGED,
  CONSENT_COOKIE,
  currentConsent,
  parseConsent,
  type Consent,
} from '@/lib/consent'
import {
  ACTIVITY_EVENT,
  SIGNAL_CHANGED,
  SIGNAL_KEY,
  captureAttribution,
  emptySignal,
  parseSignal,
  readSignal,
  recordActivity,
  recordRoute,
  routeWeights,
  saveSignal,
  signalPath,
  type VisitorSignal,
} from '@/lib/activity-tracker'
import { trackSiteEvent } from '@/lib/siteEventClient'

const context = createContext<{
  ready: boolean
  consent: Consent | null
  restricted: boolean
  unavailable: boolean
  profile: VisitorSignal | null
  preferencesOpen: boolean
  openPreferences: () => void
  closePreferences: () => void
}>({
  ready: false,
  consent: null,
  restricted: false,
  unavailable: false,
  profile: null,
  preferencesOpen: false,
  openPreferences: () => {},
  closePreferences: () => {},
})
export const useActivity = () => useContext(context)
const serverSnapshot = () => ''
function consentSnapshot() {
  return `${privacyState()}|${cookieText().split(';').find((entry) => entry.trim().startsWith(`${CONSENT_COOKIE}=`)) || ''}`
}
function subscribeConsent(notify: () => void) {
  window.addEventListener(CONSENT_CHANGED, notify)
  window.addEventListener('focus', notify)
  window.addEventListener('pageshow', notify)
  document.addEventListener('visibilitychange', notify)
  let channel: BroadcastChannel | undefined
  try {
    channel = new BroadcastChannel(CONSENT_COOKIE)
    channel.onmessage = notify
  } catch { /* Storage-restricted browsers still check on focus. */ }
  return () => {
    window.removeEventListener(CONSENT_CHANGED, notify)
    window.removeEventListener('focus', notify)
    window.removeEventListener('pageshow', notify)
    document.removeEventListener('visibilitychange', notify)
    channel?.close()
  }
}
function signalSnapshot() {
  if (!currentConsent()?.analytics) return ''
  try {
    return localStorage.getItem(SIGNAL_KEY) || ''
  } catch {
    return ''
  }
}
function subscribeSignal(notify: () => void) {
  window.addEventListener(SIGNAL_CHANGED, notify)
  window.addEventListener('storage', notify)
  window.addEventListener(CONSENT_CHANGED, notify)
  return () => {
    window.removeEventListener(SIGNAL_CHANGED, notify)
    window.removeEventListener('storage', notify)
    window.removeEventListener(CONSENT_CHANGED, notify)
  }
}

export default function ActivityTrackerProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const snapshot = useSyncExternalStore(subscribeConsent, consentSnapshot, serverSnapshot)
  const ready = snapshot !== '' && !snapshot.startsWith('pending|')
  const raw = useSyncExternalStore(subscribeSignal, signalSnapshot, serverSnapshot)
  const restricted = !snapshot.startsWith('none|')
  const consent = useMemo(() => {
    const value = parseConsent(snapshot.slice(snapshot.indexOf('|') + 1))
    return value && restricted ? { ...value, analytics: false, marketing: false } : value
  }, [snapshot, restricted])
  const profile = useMemo(() => (consent?.analytics ? parseSignal(raw) : null), [consent, raw])
  const analytics = !!consent?.analytics
  const marketing = !!consent?.marketing
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const lastRoute = useRef('')

  useEffect(() => {
    const controller = new AbortController()
    void resolvePrivacyPolicy(controller.signal)
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (restricted) rememberSignal()
  }, [restricted, snapshot])

  useEffect(() => {
    if (!ready) return
    if (!analytics) {
      clearOptionalStorage()
      lastRoute.current = ''
      window.dispatchEvent(new Event(SIGNAL_CHANGED))
      return
    }
    const signal =
      readSignal() ||
      (typeof globalThis.crypto?.randomUUID === 'function' ? emptySignal(`visitor_${crypto.randomUUID()}`) : null)
    if (!signal) return
    if (!marketing) delete signal.attribution
    else if (!signal.attribution)
      signal.attribution = captureAttribution(location.search, document.referrer, pathname)
    saveSignal(signal)
  }, [analytics, marketing, pathname, ready])

  useEffect(() => {
    if (!analytics || !signalPath(pathname) || lastRoute.current === pathname) return
    lastRoute.current = pathname
    const signal =
      readSignal() ||
      (typeof globalThis.crypto?.randomUUID === 'function' ? emptySignal(`visitor_${crypto.randomUUID()}`) : null)
    if (!signal) return
    saveSignal(recordRoute(signal, pathname))
    trackSiteEvent({
      eventType: 'page_view',
      eventName: Object.keys(routeWeights[pathname]).length ? 'service_view' : 'page_view',
    })
  }, [analytics, pathname])

  useEffect(() => {
    if (!analytics) return
    const activity = (event: Event) => {
      const detail = (event as CustomEvent<{ eventName: string; href: string }>).detail
      if (
        !['cta_click', 'checklist_completed', 'form_start', 'generate_lead'].includes(
          detail.eventName
        )
      )
        return
      const signal = readSignal()
      if (signal) saveSignal(recordActivity(signal, detail.eventName, detail.href))
    }
    let maxDepth = 0
    let frame = 0
    const scroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const available = document.documentElement.scrollHeight - innerHeight
        const depth = Math.min(100, Math.floor((available > 0 ? scrollY / available : 1) * 4) * 25)
        if (depth <= maxDepth) return
        maxDepth = depth
        const signal = readSignal()
        if (signal) {
          signal.engagementMetrics.scrollDepthMax = Math.max(
            depth,
            signal.engagementMetrics.scrollDepthMax
          )
          saveSignal(signal)
        }
      })
    }
    const started = new WeakSet<HTMLFormElement>()
    const formStart = (event: Event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const form = target.closest<HTMLFormElement>('form[data-form-kind]')
      if (!form || started.has(form)) return
      started.add(form)
      trackSiteEvent({
        eventType: 'system',
        eventName: 'form_start',
        metadata: { form: form.dataset.formKind },
      })
    }
    window.addEventListener(ACTIVITY_EVENT, activity)
    window.addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('focusin', formStart)
    document.addEventListener('input', formStart)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener(ACTIVITY_EVENT, activity)
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('focusin', formStart)
      document.removeEventListener('input', formStart)
    }
  }, [analytics, pathname])

  return (
    <context.Provider
      value={{
        ready,
        unavailable: snapshot.startsWith('unavailable|'),
        consent,
        restricted,
        profile,
        preferencesOpen,
        openPreferences: () => setPreferencesOpen(true),
        closePreferences: () => setPreferencesOpen(false),
      }}
    >
      {children}
    </context.Provider>
  )
}
