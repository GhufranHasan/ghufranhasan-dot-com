import 'server-only'
import { createHmac } from 'node:crypto'

const WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 3
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

export const isEnquiryRateLimited = (key: string) => {
  const now = Date.now()
  if (rateLimitStore.size > 500) {
    for (const [ip, entry] of rateLimitStore) if (entry.resetAt <= now) rateLimitStore.delete(ip)
  }
  const current = rateLimitStore.get(key)

  if (!current || current.resetAt <= now) {
    if (rateLimitStore.size >= 5000) return true
    rateLimitStore.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }

  current.count += 1
  rateLimitStore.set(key, current)
  return current.count > MAX_REQUESTS_PER_WINDOW
}

// Limit all intake workers together without persisting addresses or IPs.
export async function intakeRetryAfter(ip: string, email: string, id: string) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!secret) {
    if (process.env.VERCEL === '1') throw new Error('Intake unavailable')
    return 0
  }
  const digest = (kind: string, value: string) =>
    createHmac('sha256', secret).update('intake:v1:' + kind + ':' + value).digest('hex')
  const { supabaseAdminRequest } = await import('@/lib/supabase/admin')
  const seconds = await supabaseAdminRequest<number>('rpc/gh_intake_limit', {
    method: 'POST',
    body: { p_source: digest('ip', ip), p_recipient: digest('recipient', email.toLowerCase()), p_id: id },
  })
  if (!Number.isInteger(seconds) || seconds < 0) throw new Error('Intake unavailable')
  return seconds
}
