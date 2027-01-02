import 'server-only'

import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { NextRequest } from 'next/server'
import { cleanEnvValue } from '@/lib/auditMail'
import { supabaseAdminRequest } from '@/lib/supabase/admin'
import { isSameOriginRequest, readJsonObject } from '@/lib/security/request'
import { isEnquiryRateLimited } from '@/lib/security/enquiry'
import { tokenPattern, validEmail } from './shared'

const welcomeEvent = 'conversion_notes.confirmed'

// Optional non-secret defaults for this workstation only. Never load keys from this file.
function localDeliverySettings(): { segment?: string; from?: string } {
  if (process.env.NODE_ENV !== 'development' || process.env.VERCEL) return {}
  try {
    const value = JSON.parse(readFileSync(join(process.cwd(), 'data', 'newsletter.local.json'), 'utf8'))
    return {
      segment: typeof value.segment === 'string' ? value.segment.trim() : undefined,
      from: typeof value.from === 'string' ? value.from.trim() : undefined,
    }
  } catch {
    return {}
  }
}

function configuration() {
  const origin = cleanEnvValue(process.env.NEWSLETTER_ORIGIN).replace(/\/$/, '') ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'https://ghufranhasan.com')
  const local = process.env.NODE_ENV === 'development' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
  const defaults = local ? localDeliverySettings() : {}
  const from = cleanEnvValue(process.env.NEWSLETTER_FROM) || defaults.from || cleanEnvValue(process.env.RESEND_FROM_EMAIL)
  const segment = cleanEnvValue(process.env.NEWSLETTER_SEGMENT_ID) || defaults.segment || ''
  const key = cleanEnvValue(process.env.RESEND_API_KEY)
  const secret = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY)
  if ((!local && !/^https:\/\/[a-z0-9.-]+$/i.test(origin)) || !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !secret || !key || !validEmail(from) || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(segment)) return null
  return { origin, from, key, segment, secret }
}

export function newsletterConfigured() {
  return Boolean(configuration())
}

type Config = NonNullable<ReturnType<typeof configuration>>

function rpc<T>(method: 'request' | 'claim' | 'finish', body: object) {
  return supabaseAdminRequest<T>('rpc/gh_reader_' + method, { method: 'POST', body })
}

async function resend(config: Config, path: string, body?: object, idempotencyKey?: string) {
  const response = await fetch('https://api.resend.com' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + config.key,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  })
  if (response.status === 404 && !body && /^\/contacts\/[^/]+$/.test(path)) return null
  if (!response.ok) {
    console.error('Conversion Notes: Resend request failed', response.status)
    throw new Error('Resend unavailable')
  }
  return response.json()
}

async function joinSegment(config: Config, email: string, digest: string) {
  const contact = await resend(config, '/contacts/' + encodeURIComponent(email))
  if (contact === null) {
    const created = await resend(config, '/contacts', { email, segments: [{ id: config.segment }] })
    if (!created?.id) throw new Error('Contact not confirmed')
  } else {
    if (contact.unsubscribed === true) return 'suppressed'
    if (!contact.id || contact.unsubscribed !== false) throw new Error('Unknown subscription state')
    const path = '/contacts/' + encodeURIComponent(contact.id) + '/segments'
    const segments = await resend(config, path + '?limit=100')
    if (!segments.data.some((item: { id: string }) => item.id === config.segment)) {
      await resend(config, path + '/' + config.segment, {})
    }
  }
  // Configure Skip Repeats on the Resend automation as well as retrying with a stable key.
  const sent = await resend(config, '/events/send', { event: welcomeEvent, email }, 'notes/' + digest)
  if (sent?.event !== welcomeEvent) throw new Error('Welcome trigger not accepted')
  return 'confirmed'
}

function result(status: number, state: string) {
  return Response.json({ state }, { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': '60' } : {}) } })
}

const digestOf = (token: string) => createHash('sha256').update(token).digest('hex')

async function confirm(config: Config, token: string) {
  const claim = { p_digest: digestOf(token), p_lease: randomUUID() }
  const email = await rpc<string | null>('claim', claim)
  if (!email) return result(410, 'expired')
  try {
    const outcome = await joinSegment(config, email, claim.p_digest)
    const finished = await rpc<boolean>('finish', {
      ...claim, p_done: true, p_suppressed: outcome === 'suppressed',
    })
    if (!finished) throw new Error('Confirmation not recorded')
    return result(200, outcome)
  } catch {
    await rpc('finish', { ...claim, p_done: false })
    return result(503, 'retry')
  }
}

async function subscribe(config: Config, email: string, source: string) {
  const token = randomBytes(32).toString('hex')
  const digest = digestOf(token)
  const status = await rpc<string>('request', {
    p_digest: digest, p_email: email,
    p_source: createHmac('sha256', config.secret).update('signup:' + source).digest('hex'),
  })
  if (status === 'limited') return result(429, 'limited')
  if (status === 'recent') return result(202, 'check_email')
  if (status !== 'send') return result(503, 'retry')
  try {
    const sent = await resend(config, '/emails', {
      from: 'Ghufran Hasan <' + config.from + '>',
      to: [email],
      subject: 'Confirm your subscription to Conversion Notes',
      text: [
        'Thanks for requesting Conversion Notes.',
        'Twice a month, I’ll share one practical fix for the path from LinkedIn to your website.',
        'Open this link and select “Confirm subscription” within one hour.',
        config.origin + '/newsletter/confirm#' + token,
        'If you didn’t request this, ignore the message. You won’t be subscribed.',
        'Ghufran Hasan',
      ].join('\n\n'),
    }, 'verify/' + digest)
    if (!sent?.id) throw new Error('Confirmation email not accepted')
  } catch {
    await rpc('finish', { p_digest: digest, p_lease: null, p_done: false })
    return result(503, 'retry')
  }
  return result(202, 'check_email')
}

export async function handleNewsletter(request: NextRequest) {
  if (!isSameOriginRequest(request)) return result(403, 'forbidden')
  const body = await readJsonObject(request, 2048)
  if (!body) return result(400, 'invalid')
  const source = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'shared'
  const action = body.action ?? 'subscribe'
  if (action !== 'subscribe' && action !== 'confirm') return result(400, 'invalid')
  const allowed = action === 'confirm' ? ['action', 'token'] : ['action', 'email', 'website']
  if (Object.entries(body).some(([key, value]) => !allowed.includes(key) || typeof value !== 'string'))
    return result(400, 'invalid')
  if (isEnquiryRateLimited('newsletter:' + action + ':' + source)) return result(429, 'limited')
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const token = typeof body.token === 'string' ? body.token : ''
  if (action === 'confirm' && !tokenPattern.test(token)) return result(400, 'expired')
  if (action === 'subscribe') {
    if (body.website) return result(202, 'check_email')
    if (!validEmail(email)) return result(422, 'invalid')
  }
  const config = configuration()
  if (!config) return result(503, 'unavailable')
  if ((request.headers.get('origin') || request.nextUrl.origin) !== config.origin) return result(403, 'forbidden')
  try {
    return action === 'confirm' ? await confirm(config, token) : await subscribe(config, email, source)
  } catch {
    console.error('Conversion Notes: subscription storage unavailable')
    return result(503, 'retry')
  }
}
