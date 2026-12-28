import 'server-only'
import { requestConsent } from '@/lib/consent'
import { sanitizeAttribution, sanitizeScores } from '@/lib/activity-tracker'

// An integration point for explicit enquiries, never an automated qualification decision.
export function buildLeadContext(value: unknown, headers: Headers) {
  const consent = requestConsent(headers)
  if (!consent.analytics || !value || typeof value !== 'object' || Array.isArray(value)) return null
  const input = value as Record<string, unknown>
  return {
    source: 'consented_browser_signals',
    qualification: 'not_verified',
    intentScores: sanitizeScores(input.intentScores),
    ...(consent.marketing ? { attribution: sanitizeAttribution(input.attribution) } : {}),
  }
}
