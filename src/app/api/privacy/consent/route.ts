import type { NextRequest } from 'next/server'
import { NOTICE_VERSION, parseConsent, requestConsent, requestSignal } from '@/lib/consent'
import { getClientIp, isSameOriginRequest, readJsonObject } from '@/lib/security/request'
import { isEnquiryRateLimited } from '@/lib/security/enquiry'
import { supabaseAdminRequest } from '@/lib/supabase/admin'

const headers = { 'Cache-Control': 'private, no-store', Vary: 'Sec-GPC, DNT' }

export function GET(request: NextRequest) {
  return Response.json({ signal: requestSignal(request.headers), version: NOTICE_VERSION }, { headers })
}

export async function POST(request: NextRequest) {
  const reply = (status: number) => new Response(null, { status, headers })
  if (!isSameOriginRequest(request)) return reply(403)
  if (isEnquiryRateLimited('consent:' + getClientIp(request))) return reply(429)
  const body = await readJsonObject(request, 1024)
  if (!body || Object.keys(body).length !== 4 || body.version !== NOTICE_VERSION ||
      !['banner', 'preferences', 'signal'].includes(body.source as string) ||
      !['choose', 'withdraw'].includes(body.action as string) ||
      !['gpc', 'dnt', 'none', 'unavailable'].includes(body.signal as string) ||
      !parseConsent(request.headers.get('cookie') || '')) return reply(400)

  const signal = requestSignal(request.headers)
  const consent = requestConsent(request.headers)
  try {
    await supabaseAdminRequest('consent_receipts', {
      method: 'POST', prefer: 'return=representation', query: 'select=id',
      body: {
        notice_version: NOTICE_VERSION, source: body.source, action: body.action,
        signal: signal === 'none' ? body.signal : signal,
        analytics: consent.analytics && body.signal === 'none',
        attribution: consent.marketing && body.signal === 'none',
      },
    })
    return reply(204)
  } catch {
    console.warn('Privacy receipt unavailable')
    return reply(503)
  }
}
