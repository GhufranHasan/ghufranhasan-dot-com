import { enquiryLinks } from '@/data/enquiries'

export const conversionOffers = [
  {
    id: 'review',
    href: enquiryLinks.review,
    title: 'Free Funnel Review',
    question: 'Where might a buyer hesitate?',
    price: 'Free',
    description:
      'I’ll check your LinkedIn profile and, if you have one, the page you send prospects to.',
    delivery: 'One observation and one fix by email. No call required.',
    cta: 'Get my free review',
    tab: 'Free review',
  },
  {
    id: 'audit',
    href: enquiryLinks.audit,
    title: 'Conversion Audit',
    question: 'What should my team fix first?',
    price: '$300',
    description:
      'Get a recorded walkthrough and a prioritised list of copy and CTA changes your team can make.',
    delivery:
      'Usually 2–3 business days after scope and inputs are confirmed. Page build excluded.',
    cta: 'Request the $300 audit',
    tab: '$300 audit',
  },
  {
    id: 'sprint',
    href: enquiryLinks.sprint,
    title: 'LinkedIn-to-Website Conversion Sprint',
    question: 'Can you build the page for me?',
    price: 'From $1,200',
    description:
      'I’ll write, design and build one page for one offer, then test the enquiry or join link and click tracking.',
    delivery: 'About 10 business days once scope, access and materials are ready.',
    cta: 'Plan my sprint',
    tab: 'Sprint from $1,200',
  },
] as const
