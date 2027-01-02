import type { NextRequest } from 'next/server'
import { getClientIp, readJsonObject } from '@/lib/security/request'
import { isEnquiryRateLimited } from '@/lib/security/enquiry'

export async function POST(request: NextRequest) {
  if (process.env.VERCEL_ENV === 'production' || process.env.CSP_NONCE_PILOT !== 'report-only')
    return new Response(null, { status: 404 })
  if (request.headers.get('sec-fetch-site') !== 'same-origin' ||
      isEnquiryRateLimited('csp:' + getClientIp(request))) return new Response(null, { status: 204 })
  const payload = await readJsonObject(request, 8192, 'application/csp-report')
  const report = payload?.['csp-report'] as Record<string, unknown> | undefined
  const directive = report?.['effective-directive']
  // Never log the report: document URLs, samples and referrers may be sensitive.
  if (typeof directive === 'string' && /^(?:style|script|font|img|connect|frame)-src(?:-attr|-elem)?$/.test(directive))
    console.warn('Review CSP pilot:', directive)
  return new Response(null, { status: 204 })
}
