import 'server-only'

import type { Review } from '@/lib/freeReview'
import { cleanEnvValue, escapeHtml, sendEmail } from '@/lib/auditMail'
import { supabaseAdminRequest } from '@/lib/supabase/admin'
import type { AuditRequestRecord } from '@/lib/supabase/auditRequests'

const columns =
  'id,email,linkedin_url,website_url,engagement_intent,review_owner_pending,review_confirmation_pending'

type StoredReview = Pick<
  AuditRequestRecord,
  | 'id'
  | 'email'
  | 'linkedin_url'
  | 'website_url'
  | 'engagement_intent'
  | 'review_owner_pending'
  | 'review_confirmation_pending'
>

export async function pendingReview(id: string) {
  const [row] = await supabaseAdminRequest<AuditRequestRecord[]>('audit_requests', {
    query: `select=*&id=eq.${id}&review_owner_pending=not.is.null`,
  })
  return row
}

// Reuse the existing primary key for atomic insert-or-ignore. A replay may
// confirm the exact same request, never replace a lead or restart delivery.
export async function saveFreeReview(input: Review, id: string) {
  const rows = await supabaseAdminRequest<StoredReview[]>('audit_requests', {
    method: 'POST',
    query: `select=${columns}&on_conflict=id`,
    prefer: 'resolution=ignore-duplicates,return=representation',
    body: {
      id,
      email: input.email,
      linkedin_url: input.linkedinUrl,
      website_url: input.websiteUrl,
      engagement_intent: input.engagementIntent,
      review_owner_pending: true,
      review_confirmation_pending: true,
    },
  })
  const inserted = rows.length === 1
  const row = inserted ? rows[0] : await pendingReview(id)
  if (
    !row ||
    row.id !== id ||
    typeof row.review_owner_pending !== 'boolean' ||
    typeof row.review_confirmation_pending !== 'boolean'
  )
    throw new Error('Unconfirmed save')
  if (
    ('name' in row && row.name != null) ||
    row.email !== input.email ||
    row.linkedin_url !== input.linkedinUrl ||
    row.website_url !== input.websiteUrl ||
    row.engagement_intent !== input.engagementIntent
  ) {
    return null
  }
  return { row, inserted }
}

// The two flags are committed with the lead. Only clear each after Resend
// accepts it; the owner can retry outstanding messages independently.
export async function deliverFreeReview(row: StoredReview) {
  const from = cleanEnvValue(process.env.RESEND_FROM_EMAIL)
  if (!from || row.engagement_intent !== 'Free Funnel Review') return false
  const owner = cleanEnvValue(process.env.AUDIT_NOTIFICATION_EMAIL) || 'ghufran@ghufranhasan.com'
  const profile = escapeHtml(row.linkedin_url)
  const website = row.website_url && escapeHtml(row.website_url)
  const [notified, confirmed] = await Promise.all([
    row.review_owner_pending &&
      sendEmail(
        {
          from,
          to: owner,
          subject: 'New Free Funnel Review request',
          html: `<h1>Free Funnel Review</h1>
        <p>Email: ${escapeHtml(row.email)}</p>
        <p>LinkedIn: <a href="${profile}">${profile}</a></p>
        <p>Website: ${website ? `<a href="${website}">${website}</a>` : 'Not provided (profile only)'}</p>
        <p>Request ID: ${escapeHtml(row.id)}</p>`,
        },
        `review-owner/${row.id}`
      ),
    row.review_confirmation_pending &&
      sendEmail(
        {
          from,
          to: row.email,
          subject: 'Your free review request has been received',
          html: `<h1>Request received.</h1>
        <p>I’ll review your LinkedIn profile${website ? ' and the page you shared' : ''} and email you one point of friction and one practical fix.</p>
        <p>No call required. You haven’t been added to a newsletter.</p>
        <p>Ghufran Hasan<br><a href="https://ghufranhasan.com">ghufranhasan.com</a></p>`,
        },
        `review-confirmation/${row.id}`
      ),
  ])
  if (notified || confirmed) {
    const [updated] = await supabaseAdminRequest<StoredReview[]>('audit_requests', {
      method: 'PATCH',
      query: `select=${columns}&id=eq.${row.id}`,
      prefer: 'return=representation',
      body: {
        ...(notified ? { review_owner_pending: false } : {}),
        ...(confirmed ? { review_confirmation_pending: false } : {}),
      },
    })
    return updated?.review_owner_pending === false && updated.review_confirmation_pending === false
  }
  return row.review_owner_pending === false && row.review_confirmation_pending === false
}
