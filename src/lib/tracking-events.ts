import { signalPath } from '@/lib/activity-tracker'
import { analyticsHref } from '@/lib/analyticsLinks'

export const eventCategories = {
  page_view: 'page_view',
  service_view: 'page_view',
  section_view: 'section_view',
  cta_click: 'cta_click',
  download: 'download',
  form_start: 'system',
  checklist_completed: 'system',
  generate_lead: 'form_submission',
} as const
export type TrackingName = keyof typeof eventCategories
export function sanitizeTrackingEvent(body: Record<string, unknown>) {
  const name = body.eventName as TrackingName
  const path = signalPath(body.path)
  if (!Object.hasOwn(eventCategories, name) || !path) return null
  const source =
    body.metadata && typeof body.metadata === 'object'
      ? (body.metadata as Record<string, unknown>)
      : {}
  const metadata: Record<string, string | number | boolean> = {}
  if (['audit_request', 'mvp_brief', 'newsletter'].includes(String(source.form)))
    metadata.form = String(source.form)
  if (['review', 'audit', 'sprint', 'dev'].includes(String(source.intent)))
    metadata.intent = String(source.intent)
  if (['print_requested', 'checklist', 'service', 'community'].includes(String(source.action)))
    metadata.action = String(source.action)
  for (const key of ['depth', 'sectionIndex'])
    if (typeof source[key] === 'number' && Number.isFinite(source[key]))
      metadata[key] = Math.min(100, Math.max(0, Math.floor(source[key])))
  if (typeof source.href === 'string') {
    const href = analyticsHref(source.href)
    if (href === 'mailto:' || (href && signalPath(href))) metadata.href = href
  }
  const id = (value: unknown) =>
    typeof value === 'string' && /^[a-z0-9_-]{1,90}$/i.test(value) ? value : ''
  const randomId = (value: unknown, prefix: string) =>
    typeof value === 'string' && new RegExp(`^${prefix}_[a-f0-9-]{36}$`).test(value) ? value : ''
  return {
    eventType: eventCategories[name],
    eventName: name,
    path,
    sectionId: id(body.sectionId),
    resourceSlug: id(body.resourceSlug),
    visitorId: randomId(body.visitorId, 'visitor'),
    sessionId: randomId(body.sessionId, 'session'),
    metadata,
  }
}
