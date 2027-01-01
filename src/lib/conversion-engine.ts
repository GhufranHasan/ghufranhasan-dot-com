import { CTA } from '@/config/cta'
import type { VisitorSignal } from '@/lib/activity-tracker'
import { enquiryLinks, projectBriefUrl } from '@/data/enquiries'
import { SKOOL_SERVICES_URL } from '@/data/community'

export type RequestedIntent = 'review' | 'audit' | 'sprint' | 'dev'
export function explicitIntent(value: unknown): RequestedIntent | null {
  return value === 'review' || value === 'audit' || value === 'sprint' || value === 'dev'
    ? value
    : null
}
export type ConversionAction = {
  segment: 'development' | 'funnel' | 'curious' | 'community'
  intent: RequestedIntent | null
  title: string
  description: string
  label: string
  href: string
  secondaryLabel: string
  secondaryHref: string
}

export function recommendAction(signal: VisitorSignal | null): ConversionAction | null {
  if (!signal || signal.engagementMetrics.formStarted || signal.engagementMetrics.leadSubmitted)
    return null
  const { intentScores: scores, engagementMetrics: metrics, routeCounts: visits } = signal
  const devReady =
    (visits['/nextjs-developer'] || 0) >= 2 || (visits['/work'] || 0) >= 2 || metrics.pricingViewed
  if (devReady && scores.development >= 6 && scores.development >= scores.linkedin_funnel)
    return {
      segment: 'development',
      intent: 'dev',
      title: 'Have a product journey in mind?',
      description:
        'Share the first task your customer needs to complete. Software is quoted separately.',
      label: 'Send a Next.js Project Brief',
      href: projectBriefUrl,
      secondaryLabel: 'Explore development',
      secondaryHref: '/nextjs-developer',
    }
  if (scores.sprint_1200 >= 10 || (scores.sprint_1200 >= 5 && metrics.pricingViewed))
    return {
      segment: 'funnel',
      intent: 'sprint',
      title: 'Ready to scope the implementation?',
      description: 'One offer, one conversion page and a clearer enquiry path. Starts from $1,200.',
      label: 'Plan a Sprint ($1,200+)',
      href: enquiryLinks.sprint,
      secondaryLabel: 'Compare the scope',
      secondaryHref: '/pricing#sprint',
    }
  if (scores.audit_300 >= 6 || metrics.checklistCompleted)
    return {
      segment: 'funnel',
      intent: 'audit',
      title: 'Want a deeper diagnosis first?',
      description: 'The $300 Starter Audit prioritises the copy, CTA and trust gaps to address.',
      label: 'Request the $300 Audit',
      href: enquiryLinks.audit,
      secondaryLabel: 'See audit scope',
      secondaryHref: '/pricing#audit',
    }
  if (
    [
      '/linkedin-profile-optimization',
      '/website-conversion-strategy',
      '/cta-funnel-clarity',
      '/linkedin-lead-generation',
    ].some((path) => signal.visitedRoutes.includes(path))
  )
    return {
      segment: 'curious',
      intent: 'review',
      title: 'Find one practical next step',
      description:
        'A free review flags one visible obstacle, without committing you to a build.',
      label: CTA.freeReview.label,
      href: enquiryLinks.review,
      secondaryLabel: 'Try the checklist',
      secondaryHref: '/resources/linkedin-website-funnel-checklist',
    }
  if (scores.community >= 3)
    return {
      segment: 'community',
      intent: null,
      title: 'Keep exploring at your own pace',
      description:
        'Check your sign-up page or see how I help you attract and onboard members for your Skool community.',
      label: 'Open the Free Checklist',
      href: '/resources/linkedin-website-funnel-checklist',
      secondaryLabel: 'Explore Skool growth services',
      secondaryHref: SKOOL_SERVICES_URL,
    }
  return null
}
export function suggestedIntent(signal: VisitorSignal | null): RequestedIntent | null {
  return signal?.lastEnquiryIntent ?? recommendAction(signal)?.intent ?? null
}
