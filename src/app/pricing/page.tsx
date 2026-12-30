import Link from 'next/link'
import Packages from '@/components/sections/Packages'
import OfferComparison from '@/components/sections/OfferComparison'
import SkoolCommunity from '@/components/sections/SkoolCommunity'
import ServiceQuestions from '@/components/sections/ServiceQuestions'
import { faqItem } from '@/data/faqs'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Funnel Audit & Landing Page Pricing',
  description:
    'Compare a free funnel review, a $300 recorded audit and a LinkedIn landing page sprint starting from $1,200. Custom development is quoted separately.',
  path: '/pricing',
})

const pricingQuestions = [
  faqItem('Services', 'Does the $300 audit include implementation?',
    'No. It includes a recorded diagnosis, suggested copy and CTA changes, and prioritised fixes. The page build is a separate sprint from $1,200.'),
  faqItem('Process', 'When does the sprint timeline start?',
    'Plan for about 10 business days once scope, access and materials are ready. Extra pages, custom software and larger integrations require a separate estimate.'),
  faqItem('General', 'Does requesting an audit or sprint take payment?',
    'No. The intake records your selected service and context. Scope, availability and payment arrangements are confirmed before paid work starts.'),
]

export default function PricingPage() {
  return (
    <article className="pt-20">
      <Packages detailed />
      <SkoolCommunity />
      <OfferComparison />
      <ServiceQuestions title="Before you choose" items={pricingQuestions}>
        <Link href="/faq" className="mt-5 inline-flex min-h-11 items-center text-orange-500 hover:underline">
          Read all service questions
        </Link>
      </ServiceQuestions>
    </article>
  )
}
