export const contactEmail = 'ghufran@ghufranhasan.com'
export const projectBriefUrl = `mailto:${contactEmail}?subject=Next.js%20project%20brief`

export const enquiryOptions = [
  {
    value: 'review',
    label: 'Free Funnel Review',
    price: 'Free',
    heading: 'Request a free review',
    button: 'Request my review',
    description:
      'One point of friction and one practical fix by email. No website or call required.',
  },
  {
    value: 'audit',
    label: 'Conversion Audit',
    price: '$300',
    heading: 'Request a $300 conversion audit',
    button: 'Request My Conversion Audit',
    description:
      'A recorded diagnosis, suggested copy and CTA changes, and prioritised fixes. Delivery is usually 2-3 business days after scope and inputs are confirmed.',
  },
  {
    value: 'sprint',
    label: 'Conversion Sprint',
    price: 'Starts from $1,200',
    heading: 'Plan your conversion sprint',
    button: 'Request My Sprint Plan',
    description:
      'One main offer, one conversion page and enquiry tracking. Plan for about 10 business days after scope, access and materials are ready.',
  },
] as const

export type EnquiryIntent = (typeof enquiryOptions)[number]['value']
export function intakeIntent(value: unknown): EnquiryIntent | 'dev' | 'unknown' {
  if (value == null || value === '' || value === 'free' || value === 'review') return 'review'
  if (value === 'audit' || value === 'sprint' || value === 'dev') return value
  return 'unknown'
}
export function getEnquiryIntent(value: unknown): EnquiryIntent {
  return enquiryOptions.find((option) => option.value === value)?.value ?? 'review'
}
export const enquiryLinks: Record<EnquiryIntent, string> = {
  review: '/free-audit',
  audit: '/free-audit?intent=audit#request-audit',
  sprint: '/free-audit?intent=sprint',
}
