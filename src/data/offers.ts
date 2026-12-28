import { SKOOL_COMMUNITY_URL, skoolAccess } from '@/data/community'
import { enquiryLinks } from '@/data/enquiries'

type Offer = {
  id: 'review' | 'audit' | 'sprint' | 'addons'
  title: string
  price: string
  style: string
  description: string
  cta: string
  href: string
  points: string[]
  community: { label: string; description: string }
  communityHref?: string
  featured?: boolean
}

export const conversionOffers: Offer[] = [
  {
    id: 'review',
    title: 'Free Funnel Review',
    price: 'Free',
    style: 'Qualification first',
    description:
      'A short application to identify one visible obstacle between LinkedIn attention and an enquiry.',
    cta: 'Request Free Review',
    href: enquiryLinks.review,
    points: ['Short application', 'One visible leak', 'One practical next step'],
    community: skoolAccess.review,
    communityHref: SKOOL_COMMUNITY_URL,
  },
  {
    id: 'audit',
    title: 'Conversion Audit',
    price: '$300',
    style: 'Recorded diagnosis',
    description:
      'A deeper review of your profile promise, website message, CTA flow and trust gaps, with fixes in priority order.',
    cta: 'Start With Paid Audit',
    href: enquiryLinks.audit,
    points: [
      'Recorded diagnosis in 2-3 business days',
      'Copy and CTA recommendations',
      'Implementation direction, not a page build',
    ],
    community: skoolAccess.audit,
  },
  {
    id: 'sprint',
    title: 'LinkedIn-to-Website Conversion Sprint',
    price: 'Starts from $1,200',
    style: 'Focused implementation',
    description:
      'About 10 business days for one primary offer, one conversion page and a clearer enquiry path, after scope and inputs are ready.',
    cta: 'Plan My Sprint',
    href: enquiryLinks.sprint,
    points: [
      'Conversion copy, design and page build',
      'Enquiry flow and CTA tracking',
      'Launch walkthrough',
    ],
    community: skoolAccess.sprint,
    featured: true,
  },
  {
    id: 'addons',
    title: 'Optional Add-ons',
    price: 'Custom',
    style: 'Additional scope',
    description:
      'Lead magnet setup, audit form, email capture, confirmation page and follow-up flow when the core path needs more support.',
    cta: 'Discuss Add-ons',
    href: '/contact#add-ons',
    points: [
      'Checklist or assessment',
      'Email capture and follow-up',
      'Skool bridge or onboarding flow',
    ],
    community: skoolAccess.addons,
  },
]
