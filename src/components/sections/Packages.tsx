import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, BadgeDollarSign } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import CookieBanner from '@/components/CookieBanner'
import { conversionOffers } from '@/data/offers'
import { pricing } from '@/data/conversion'
import { skoolServices } from '@/data/community'

export default function Packages({ detailed = false }: { detailed?: boolean }) {
  const Heading = detailed ? 'h1' : 'h2'
  const CardHeading = detailed ? 'h2' : 'h3'
  return (
    <section
      id="packages"
      aria-labelledby="package-heading"
      className="texture-band neon-magenta scroll-mt-20 border-b border-white/10 py-12 md:py-16"
    >
      <div className="container-custom">
        {detailed && (
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: CTA.pricing.shortLabel, href: CTA.pricing.href },
            ]}
          />
        )}
        <SectionBadge icon={BadgeDollarSign}>Services and pricing</SectionBadge>
        <Heading id="package-heading" className="mt-4 text-3xl font-bebas md:text-5xl">
          {pricing.title}
        </Heading>
        <p className="mt-4 leading-7 text-white/75">{pricing.sub}</p>
        {detailed && <CookieBanner contained />}
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {conversionOffers.map((offer) => (
            <article
              key={offer.id}
              id={offer.id}
              className={`flex scroll-mt-28 flex-col rounded-lg border p-6 ${offer.id === 'sprint' ? 'border-orange-500/60 bg-orange-500/10' : 'border-white/15 bg-purple-950/60'}`}
            >
              <p className="text-sm font-semibold text-orange-300 lg:min-h-10">{offer.title}</p>
              <CardHeading className="mt-3 font-bebas text-2xl leading-tight lg:min-h-16">
                {offer.question}
              </CardHeading>
              <p className="mt-4 flex-1 leading-7 text-white/85">{offer.description}</p>
              <p className="mt-4 border-t border-white/15 pt-4 text-sm leading-6 text-white/75 lg:min-h-24">
                {offer.delivery}
              </p>
              <p className="mt-5 text-2xl font-semibold">{offer.price}</p>
              <Link
                data-choice={offer.id}
                href={offer.href}
                className={`mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border px-3 py-3 text-center font-semibold ${offer.id === 'review' ? 'border-orange-500 bg-orange-500 text-purple-950 hover:bg-white' : 'border-orange-400/60 text-white hover:bg-orange-500/10'}`}
              >
                {offer.cta} <ArrowRight size={17} aria-hidden="true" className="shrink-0" />
              </Link>
            </article>
          ))}
        </div>
        <details id="addons" className="mt-7 scroll-mt-28 border-y border-white/15 py-2">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-orange-300">
            {pricing.extra}
          </summary>
          <p className="mt-2 max-w-3xl leading-7 text-white/80">{pricing.extraBody}</p>
          <dl className="my-5 grid gap-5 sm:grid-cols-2">
            {Object.values(skoolServices).map(({ label, description }) => (
              <div key={label}>
                <dt className="font-medium">{label}</dt>
                <dd className="mt-1 text-sm leading-6 text-white/75">{description}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm leading-6 text-white/75">
            Custom pricing for audit forms, lead magnets, email capture, confirmation pages and
            follow-up flows.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6 text-orange-300">
            <Link
              href="#skool-community"
              className="inline-flex min-h-11 items-center hover:underline"
            >
              Explore Skool growth services
            </Link>
            <Link
              href="/contact#add-ons"
              className="inline-flex min-h-11 items-center hover:underline"
            >
              Discuss add-ons
            </Link>
          </div>
        </details>
        <Link
          href={detailed ? CTA.development.href : CTA.pricing.href}
          className="mt-4 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
        >
          {detailed
            ? 'Building an app? Development has a separate project estimate.'
            : CTA.pricing.label}
          <ArrowRight size={17} aria-hidden="true" className="shrink-0" />
        </Link>
      </div>
    </section>
  )
}
