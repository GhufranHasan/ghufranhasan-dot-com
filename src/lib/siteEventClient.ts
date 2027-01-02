'use client'

import { currentConsent } from '@/lib/consent'
import { ACTIVITY_EVENT, emptySignal, readSignal, saveSignal } from '@/lib/activity-tracker'
import { eventCategories, sanitizeTrackingEvent, type TrackingName } from '@/lib/tracking-events'

export type SiteEventPayload = {
  eventType: 'page_view' | 'section_view' | 'cta_click' | 'download' | 'form_submission' | 'system'
  eventName: string
  path?: string
  sectionId?: string
  resourceSlug?: string
  metadata?: Record<string, string | number | boolean | null | undefined>
}

let pending: AbortController | undefined
export function trackSiteEvent(payload: SiteEventPayload) {
  if (
    typeof window === 'undefined' ||
    !currentConsent()?.analytics ||
    window.location.pathname.startsWith('/dashboard')
  )
    return
  const legacyNames: Record<string, TrackingName> = {
    page_view: 'page_view',
    section_view: 'section_view',
    cta_click: 'cta_click',
    download: 'download',
    form_submission: 'generate_lead',
  }
  const eventName = Object.hasOwn(eventCategories, payload.eventName)
    ? (payload.eventName as TrackingName)
    : legacyNames[payload.eventType]
  if (!eventName) return
  let profile = readSignal()
  if (!profile && typeof crypto.randomUUID === 'function') {
    profile = emptySignal(`visitor_${crypto.randomUUID()}`)
    saveSignal(profile)
  }
  let sessionId = ''
  try {
    sessionId = sessionStorage.getItem('gh_site_session_id') || `session_${crypto.randomUUID()}`
    sessionStorage.setItem('gh_site_session_id', sessionId)
  } catch {
    /* Storage is optional. */
  }
  const rawHref = payload.metadata?.href
  let intent = payload.metadata?.intent
  if (!intent && typeof rawHref === 'string' && rawHref.startsWith('/free-audit')) {
    const value = new URL(rawHref, location.origin).searchParams.get('intent')
    intent = value && ['review', 'audit', 'sprint', 'dev'].includes(value) ? value : 'review'
  }
  const safe = sanitizeTrackingEvent({
    ...payload,
    metadata: { ...payload.metadata, intent },
    eventName,
    path: payload.path || window.location.pathname,
    visitorId: profile?.visitorId,
    sessionId,
  })
  if (!safe) return
  window.dispatchEvent(
    new CustomEvent(ACTIVITY_EVENT, {
      detail: {
        eventName,
        href: payload.metadata?.href || '',
      },
    })
  )
  window.dispatchEvent(new CustomEvent('gh:analytics-event', { detail: safe }))
  const attribution = currentConsent()?.marketing ? profile?.attribution : undefined
  if (!pending) {
    pending = new AbortController()
    window.addEventListener('gh:stop-analytics', () => {
      pending?.abort()
      pending = undefined
    }, { once: true })
  }
  void fetch('/api/site-events', {
    signal: pending.signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...safe, ...(attribution ? { attribution } : {}) }),
    keepalive: true,
    referrerPolicy: 'no-referrer',
    credentials: 'same-origin',
  }).catch(() => {
    // Analytics never interrupts an enquiry or navigation. No retry queue is retained.
  })
}
