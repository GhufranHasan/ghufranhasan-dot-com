import Link from 'next/link'
import { BadgeDollarSign } from 'lucide-react'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import Packages from '@/components/sections/Packages'
import OfferComparison from '@/components/sections/OfferComparison'
import SkoolCommunity from '@/components/sections/SkoolCommunity'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Funnel Audit & Landing Page Pricing',
  description:
    'Compare a free funnel review, a $300 recorded audit and a LinkedIn landing page sprint starting from $1,200. Custom development is quoted separately.',
  path: '/pricing',
})

export default function PricingPage() {
  return (
    <article className="pt-20">
      <ResourcePageHeader
        title="Clear starting prices, different scopes"
        description="Choose a free review for one visible obstacle, a $300 audit for deeper diagnosis, or a sprint from $1,200 to implement a focused LinkedIn landing page."
        badge="Pricing"
        icon={BadgeDollarSign}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Pricing', href: '/pricing' },
        ]}
        image="/images/resources/funnel-checklist-cover-header.webp"
        imageAlt="Conceptual 3D checklist illustrating scope and delivery planning."
      >
        <Link
          href="/nextjs-developer"
          className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
        >
          Building an app? Development has a separate project estimate.
        </Link>
      </ResourcePageHeader>
      <Packages detailed />
      <SkoolCommunity />
      <OfferComparison />
      <section className="texture-dots neon-purple py-14">
        <div className="container-custom max-w-4xl">
          <h2 className="text-3xl font-bebas text-white">Before you choose</h2>
          <dl className="mt-6 divide-y divide-white/12">
            <div className="py-5">
              <dt className="text-lg font-semibold text-white">
                Does the $300 audit include implementation?
              </dt>
              <dd className="mt-3 leading-7 text-white/70">
                No. It includes a recorded diagnosis, suggested copy and CTA changes, and
                prioritised fixes. The page build is a separate sprint from $1,200.
              </dd>
            </div>
            <div className="py-5">
              <dt className="text-lg font-semibold text-white">
                When does the sprint timeline start?
              </dt>
              <dd className="mt-3 leading-7 text-white/70">
                Plan for about 10 business days once scope, access and materials are ready. Extra
                pages, custom software and larger integrations require a separate estimate.
              </dd>
            </div>
            <div className="py-5">
              <dt className="text-lg font-semibold text-white">
                Does requesting an audit or sprint take payment?
              </dt>
              <dd className="mt-3 leading-7 text-white/70">
                No. The intake records your selected service and context. Scope, availability and
                payment arrangements are confirmed before paid work starts.
              </dd>
            </div>
          </dl>
          <Link
            href="/faq"
            className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
          >
            Read all service questions
          </Link>
        </div>
      </section>
    </article>
  )
}
