import 'server-only'
import { cleanEnvValue, escapeHtml, sendEmail } from '@/lib/auditMail'
import { enquiryOptions } from '@/data/enquiries'
import type { AuditRequestRecord } from '@/lib/supabase/auditRequests'
import { supabaseAdminRequest } from '@/lib/supabase/admin'

export async function deliverQualifiedRequest(row: AuditRequestRecord, leadContext: unknown = null) {
  const requestedOffer = enquiryOptions.find(option => option.storageLabel === row.engagement_intent) ?? enquiryOptions[0]
  const fromEmail = cleanEnvValue(process.env.RESEND_FROM_EMAIL)
  if (!row.name || !fromEmail) return false
  const { email, name } = row
  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeLinkedinUrl = escapeHtml(row.linkedin_url)
  const safeWebsiteUrl = escapeHtml(row.website_url || '')
  const websiteHtml = safeWebsiteUrl
    ? `<a href="${safeWebsiteUrl}">${safeWebsiteUrl}</a>`
    : 'Not provided (profile-only request)'
  const details = [
    ['Core service', row.agency_service], ['Business type', row.business_type],
    ['Average client value', row.average_client_value], ['Current lead source', row.current_lead_source],
    ['Traffic/profile-view signal', row.traffic_snapshot], ['Desired website action', row.desired_website_action],
    ['Main problem', row.main_problem], ['Desired outcome', row.desired_outcome],
    ['Timeline', row.timeline], ['Implementation budget', row.implementation_budget],
    ['Intent', row.engagement_intent], ['Already tried', row.what_tried], ['Request ID', row.id],
  ].map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value || '')}</p>`).join('')
  const notificationEmail =
    cleanEnvValue(process.env.AUDIT_NOTIFICATION_EMAIL) || 'ghufran@ghufranhasan.com'

  const [notificationSent, confirmationSent] = await Promise.all([
    row.review_owner_pending && sendEmail({
      from: fromEmail,
      to: notificationEmail,
      subject: `New ${requestedOffer.label} request from ${name}`,
      html: `
        <h1>New ${requestedOffer.label} request</h1>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
        <p><strong>LinkedIn:</strong> <a href="${safeLinkedinUrl}">${safeLinkedinUrl}</a></p>
        <p><strong>Website:</strong> ${websiteHtml}</p>
        ${details}
        ${leadContext ? `<h2>Optional consented browser context</h2><p>Self-reported interest only; not verified lead qualification.</p><pre>${escapeHtml(JSON.stringify(leadContext, null, 2))}</pre>` : ''}
      `,
    }, `intake-owner/${row.id}`),
    row.review_confirmation_pending && sendEmail({
      from: fromEmail,
      to: email,
      subject: `Your ${requestedOffer.label} request has been received`,
      html: `
        <h1>Your ${requestedOffer.label} request is in, ${safeName}.</h1>
        <p>Thank you for sharing your LinkedIn profile and business context.</p>
        <p>${requestedOffer.value === 'review' ? 'I will review the context you supplied and recommend a practical next step.' : 'I will confirm scope, availability and payment arrangements with you before paid work begins.'}</p>
        <p>No generic advice. No pressure. Just clear conversion feedback.</p>
        <p><a href="https://calendly.com/ghufranhasan/1-1-consultation-call">Book an optional free clarity call</a> if you would like to discuss your request.</p>
        <p>Ghufran Hasan<br><a href="https://ghufranhasan.com">ghufranhasan.com</a></p>
      `,
    }, `intake-confirmation/${row.id}`),
  ])

  if (!notificationSent && !confirmationSent) return !row.review_owner_pending && !row.review_confirmation_pending
  const [updated] = await supabaseAdminRequest<AuditRequestRecord[]>('audit_requests', {
    method: 'PATCH', query: `id=eq.${row.id}&select=review_owner_pending,review_confirmation_pending`,
    prefer: 'return=representation',
    body: {
      ...(notificationSent ? { review_owner_pending: false } : {}),
      ...(confirmationSent ? { review_confirmation_pending: false } : {}),
    },
  })
  return updated?.review_owner_pending === false && updated.review_confirmation_pending === false
}
