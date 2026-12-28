import { NextRequest, NextResponse } from 'next/server'
import { createSiteEvent, type SiteEventType } from '@/lib/supabase/siteEvents'
import { requestConsent } from '@/lib/consent'
import { sanitizeTrackingEvent } from '@/lib/tracking-events'
import { sanitizeAttribution } from '@/lib/activity-tracker'
import {
  getClientIp,
  readJsonObject,
  hasJsonContentType,
  isPayloadTooLarge,
  isSameOriginRequest,
} from '@/lib/security/request'

const WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 80
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

const isRateLimited = (key: string) => {
  const now = Date.now()
  if (rateLimitStore.size > 5000) {
    for (const [ip, limit] of rateLimitStore) if (limit.resetAt <= now) rateLimitStore.delete(ip)
    if (rateLimitStore.size > 5000) return true
  }
  const current = rateLimitStore.get(key)

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }

  current.count += 1
  rateLimitStore.set(key, current)
  return current.count > MAX_REQUESTS_PER_WINDOW
}

export async function POST(request: NextRequest) {
  const consent = requestConsent(request.headers)
  if (!consent.analytics)
    return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ accepted: false }, { status: 202 })
  }

  if (!hasJsonContentType(request) || isPayloadTooLarge(request, 8_192)) {
    return NextResponse.json({ accepted: false }, { status: 202 })
  }

  const ip = getClientIp(request)

  if (isRateLimited(ip)) {
    return NextResponse.json({ accepted: false }, { status: 202 })
  }

  try {
    const body = await readJsonObject(request, 8_192)
    if (!body) return NextResponse.json({ accepted: false }, { status: 202 })
    const event = sanitizeTrackingEvent(body)
    if (!event) {
      return NextResponse.json({ accepted: false }, { status: 202 })
    }

    await createSiteEvent({
      ...event,
      eventType: event.eventType as SiteEventType,
      referrer: consent.marketing ? sanitizeAttribution(body.attribution).referrerHost : '',
      metadata: {
        ...event.metadata,
        ...(consent.marketing ? { attribution: sanitizeAttribution(body.attribution) } : {}),
      },
    })

    return NextResponse.json({ accepted: true }, { status: 201 })
  } catch (error) {
    console.error(
      'Site event tracking unavailable; no event data was logged.',
      error instanceof Error ? error.name : 'UnknownError'
    )

    return NextResponse.json({ accepted: false }, { status: 202 })
  }
}
