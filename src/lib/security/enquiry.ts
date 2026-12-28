import 'server-only'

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
    rateLimitStore.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }

  current.count += 1
  rateLimitStore.set(key, current)
  return current.count > MAX_REQUESTS_PER_WINDOW
}
