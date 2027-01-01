export const CTA = {
  freeReview: {
    label: 'Get my free review',
    shortLabel: 'Free review',
    heading: 'Request your free review',
    submitLabel: 'Request my free review',
    href: '/free-audit',
  },
  sampleReview: {
    label: 'See a sample review',
    shortLabel: 'Sample review',
    href: '/#audit-examples',
  },
  pricing: { label: 'View pricing', shortLabel: 'Pricing', href: '/pricing' },
  audit: { label: 'Starter Audit', href: '/free-audit?intent=audit#request-audit' },
  sprint: { label: 'Conversion Sprint', href: '/free-audit?intent=sprint' },
  development: { label: 'Custom Development', href: '/nextjs-developer' },
} as const
