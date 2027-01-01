import { CTA } from '@/config/cta'
import { enquiryLinks } from '@/data/enquiries'

export const conversionOffers = [
  {
    id: 'review',
    href: enquiryLinks.review,
    title: CTA.freeReview.shortLabel,
    question: 'Where might a buyer hesitate?',
    price: 'Free',
    description:
      'I’ll check your LinkedIn profile and, if you have one, the page you send prospects to.',
    delivery: 'One observation and one fix by email. No call required.',
    cta: CTA.freeReview.label,
    tab: CTA.freeReview.shortLabel,
  },
  {
    id: 'audit',
    href: enquiryLinks.audit,
    title: CTA.audit.label,
    question: 'What should my team fix first?',
    price: '$300',
    description:
      'Get a recorded walkthrough and a prioritised list of copy and CTA changes your team can make.',
    delivery:
      'Usually 2–3 business days after scope and inputs are confirmed. Page build excluded.',
    cta: 'Request the $300 audit',
    tab: 'Starter Audit · $300',
  },
  {
    id: 'sprint',
    href: enquiryLinks.sprint,
    title: CTA.sprint.label,
    question: 'Can you build the page for me?',
    price: 'From $1,200',
    description:
      'I’ll write, design and build one page for one offer, then test the enquiry or join link and click tracking.',
    delivery: 'About 10 business days once scope, access and materials are ready.',
    cta: 'Plan my sprint',
    tab: 'Conversion Sprint from $1,200',
  },
] as const
