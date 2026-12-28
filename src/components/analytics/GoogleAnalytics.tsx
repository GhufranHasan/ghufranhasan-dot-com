'use client'

import { useEffect } from 'react'
import { useActivity } from '@/components/ActivityTrackerProvider'
import { currentConsent } from '@/lib/consent'
import { signalPath } from '@/lib/activity-tracker'

const measurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID ||
  process.env.NEXT_PUBLIC_GTAG_ID
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }

export default function GoogleAnalytics() {
  const { consent } = useActivity()
  const enabled = !!consent?.analytics
  useEffect(() => {
    if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return
    const globals = window as unknown as Record<string, unknown>
    globals[`ga-disable-${measurementId}`] = !enabled
    if (!enabled) return
    const target = window as AnalyticsWindow
    target.dataLayer ||= []
    target.gtag = function () {
      if (currentConsent()?.analytics && !location.pathname.startsWith('/dashboard'))
        // Preserve the command format documented by Google's gtag API.
        // eslint-disable-next-line prefer-rest-params
        target.dataLayer!.push(arguments)
    }
    const gtag = target.gtag
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
    gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ads_data_redaction: true,
      url_passthrough: false,
    })
    gtag('js', new Date())
    gtag('config', measurementId, {
      send_page_view: false,
      cookie_expires: 30 * 86400,
      cookie_update: false,
      ignore_referrer: true,
      page_referrer: '',
      page_location: `${location.origin}${signalPath(location.pathname) || '/'}`,
    })
    if (!document.getElementById('gh-google-tag')) {
      const script = document.createElement('script')
      script.id = 'gh-google-tag'
      script.async = true
      script.referrerPolicy = 'no-referrer'
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
      document.head.appendChild(script)
    }
    const sendEvent = (event: Event) => {
      if (!currentConsent()?.analytics) return
      const detail = (event as CustomEvent<{ eventName: string; path: string; metadata: object }>)
        .detail
      const path = signalPath(detail.path)
      if (!path) return
      const parameters = {
        ...detail.metadata,
        page_location: `${location.origin}${path}`,
        page_referrer: '',
        send_to: measurementId,
      }
      if (detail.eventName === 'service_view') gtag('event', 'page_view', parameters)
      gtag('event', detail.eventName, parameters)
    }
    window.addEventListener('gh:analytics-event', sendEvent)
    return () => {
      globals[`ga-disable-${measurementId}`] = true
      window.removeEventListener('gh:analytics-event', sendEvent)
    }
  }, [enabled])
  return null
}
