import { after, type NextRequest } from 'next/server'
import { validate } from '@/lib/freeReview'
import {
  getClientIp,
  isPayloadTooLarge,
  isSameOriginRequest,
  readJsonObject,
} from '@/lib/security/request'
import { isEnquiryRateLimited } from '@/lib/security/enquiry'
import { deliverFreeReview, saveFreeReview } from '@/lib/supabase/freeReviews'

const allowed = new Set(['engagementIntent', 'email', 'linkedinUrl', 'websiteUrl'])
const keyFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const reject = (status: number) => Response.json({ status: 'error' }, { status })

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return reject(403)
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  )
    return reject(415)
  if (isPayloadTooLarge(request, 16_384)) return reject(413)
  if (isEnquiryRateLimited(getClientIp(request))) return reject(429)

  const key = request.headers.get('idempotency-key')?.toLowerCase() ?? ''
  if (!keyFormat.test(key)) return reject(400)
  const body = await readJsonObject(request, 16_384)
  if (
    !body ||
    body.company ||
    body.engagementIntent !== 'Free Funnel Review' ||
    Object.keys(body).some((k) => !allowed.has(k)) ||
    typeof body.email !== 'string' ||
    typeof body.linkedinUrl !== 'string' ||
    (body.websiteUrl != null && typeof body.websiteUrl !== 'string')
  )
    return reject(400)

  const { fields, data } = validate({
    email: body.email,
    linkedinUrl: body.linkedinUrl,
    websiteUrl: body.websiteUrl ?? '',
  })
  if (Object.keys(fields).length) return Response.json({ status: 'error', fields }, { status: 422 })
  try {
    const receipt = await saveFreeReview(data, key)
    if (!receipt) return reject(409)
    if (receipt.inserted) {
      after(async () => {
        try {
          if (await deliverFreeReview(receipt.row)) return
        } catch {
          // Never log provider responses or submitted details.
        }
        console.error('Free review mail pending. Check dashboard applications.')
      })
    }
    return Response.json({ status: 'saved' })
  } catch {
    console.error('Unable to confirm free review storage.')
    return reject(503)
  }
}
