export const contactEmail = 'ghufran@ghufranhasan.com'
export const projectBriefUrl = `mailto:${contactEmail}?subject=Next.js%20project%20brief`

export const enquiryOptions = [
  {
    value: 'review',
    label: 'Free Funnel Review',
    price: 'Free',
    heading: 'Request a Free Funnel Review',
    button: 'Request My Free Review',
    description:
      'One visible obstacle in your LinkedIn journey and one practical next step. A call is optional after submission.',
  },
  {
    value: 'audit',
    label: 'Conversion Audit',
    price: '$300',
    heading: 'Request a $300 Conversion Audit',
    button: 'Request My Conversion Audit',
    description:
      'A recorded diagnosis, suggested copy and CTA changes, and prioritised fixes. Delivery is usually 2-3 business days after scope and inputs are confirmed.',
  },
  {
    value: 'sprint',
    label: 'Conversion Sprint',
    price: 'Starts from $1,200',
    heading: 'Plan Your Conversion Sprint',
    button: 'Request My Sprint Plan',
    description:
      'One main offer, one conversion page and enquiry tracking. Plan for about 10 business days after scope, access and materials are ready.',
  },
] as const

export type EnquiryIntent = (typeof enquiryOptions)[number]['value']
export function getEnquiryIntent(value: unknown): EnquiryIntent {
  return enquiryOptions.find((option) => option.value === value)?.value ?? 'review'
}
export const enquiryLinks: Record<EnquiryIntent, string> = {
  review: '/free-audit',
  audit: '/free-audit?intent=audit#request-audit',
  sprint: '/free-audit?intent=sprint',
}
