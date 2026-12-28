export const businessTypes = [
  'Founder-led B2B agency',
  'B2B consultancy',
  'Independent consultant',
  'Business coach',
  'Executive coach',
  'Fractional leader',
  'Development agency',
  'Branding / design agency',
  'Content / ghostwriting agency',
  'Recruitment agency',
  'Paid media agency',
  'Other',
] as const

export const mainProblems = [
  'We need better traffic',
  'Our offer is unclear',
  'LinkedIn and website messages do not match',
  'Visitors reach the page but do not act',
  'Enquiries arrive but do not close',
  'We are not sure yet',
] as const

export const desiredOutcomes = [
  'More qualified enquiries',
  'More qualified applications',
  'Better CTA clicks',
  'Clearer offer understanding',
  'Better LinkedIn-to-website journey',
  'A focused conversion sprint plan',
] as const

export const improvementTimelines = [
  'Immediately',
  'Within 30 days',
  'Within 60-90 days',
  'Just exploring',
] as const

export const averageClientValues = [
  'Under $1,000',
  '$1,000-$3,000',
  '$3,000-$8,000',
  '$8,000+',
  'Not sure',
] as const

export const currentLeadSources = [
  'LinkedIn content',
  'Referrals',
  'Cold outreach',
  'Website / SEO',
  'Paid ads',
  'Mostly inconsistent',
] as const

export const trafficSnapshots = [
  'Under 500 LinkedIn profile views / month',
  '500-2,000 LinkedIn profile views / month',
  '2,000+ LinkedIn profile views / month',
  'Website traffic is the clearer signal',
  'I do not know yet',
] as const

export const desiredWebsiteActions = [
  'Request a free funnel review',
  'Book a clarity call',
  'Send an inquiry',
  'Request a proposal',
  'Join an email list',
  'Not sure yet',
] as const

export const implementationBudgets = [
  'Under $300',
  '$300-$1,000',
  '$1,200-$2,500',
  '$2,500+ for larger scope or add-ons',
  'I only want the free review for now',
] as const

export const engagementIntents = [
  'Diagnosis only',
  'Paid audit if the gap is serious',
  'Implementation sprint if there is a fit',
  'Not sure yet',
] as const

export function budgetsForIntent(intent: 'review' | 'audit' | 'sprint'): readonly string[] {
  if (intent === 'sprint') return implementationBudgets.slice(2, 4)
  if (intent === 'audit') return implementationBudgets.slice(1, 4)
  return implementationBudgets
}
