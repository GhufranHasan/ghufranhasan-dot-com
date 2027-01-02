import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, BadgeDollarSign } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import CookieBanner from '@/components/CookieBanner'
import { conversionOffers } from '@/data/offers'
import { pricing } from '@/data/conversion'
import { skoolServices } from '@/data/community'
import { cn } from '@/lib/utils'

export default function Packages({ detailed = false }: { detailed?: boolean }) {
  const Heading = detailed ? 'h1' : 'h2'
  const CardHeading = detailed ? 'h2' : 'h3'
  return (
    <section
      id="packages"
      aria-labelledby="package-heading"
      className={cn(
        'texture-band neon-magenta scroll-mt-20 border-b border-white/10 pb-12 md:pb-16',
        detailed ? 'pt-5 md:pt-8' : 'pt-12 md:pt-16'
      )}
    >
      <div className="container-custom">
        <div className={detailed ? 'flex flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-4 [&>nav]:mb-0 max-sm:[&_ol]:gap-x-1 max-sm:[&_li]:gap-1' : 'contents'}>
          {detailed && (
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                { label: CTA.pricing.shortLabel, href: CTA.pricing.href },
              ]}
            />
          )}
          <SectionBadge icon={BadgeDollarSign} className={detailed ? 'max-sm:gap-1.5 max-sm:px-2 max-sm:text-xs' : undefined}>
            Services and pricing
          </SectionBadge>
        </div>
        <Heading id="package-heading" className={cn('text-3xl font-bebas md:text-5xl', detailed ? 'mt-3 text-balance' : 'mt-4')}>
          {pricing.title}
        </Heading>
        <p className={cn('text-white/75', detailed ? 'mt-2 leading-6 sm:leading-7' : 'mt-4 leading-7')}>{pricing.sub}</p>
        {detailed && <CookieBanner contained compact />}
        <div className={cn('grid gap-x-5 lg:grid-cols-3', detailed ? 'mt-4 gap-y-4 sm:mt-5 lg:gap-y-0' : 'mt-8 gap-y-5')}>
          {conversionOffers.map((offer) => (
            <article
              key={offer.id}
              id={offer.id}
              className={cn(
                'flex scroll-mt-28 flex-col rounded-lg border',
                detailed ? 'p-4 sm:p-6 lg:row-span-6 lg:grid lg:grid-rows-subgrid' : 'p-6',
                offer.id === 'sprint' ? 'border-orange-500/60 bg-orange-500/10' : 'border-white/15 bg-purple-950/60'
              )}
            >
              <p className={cn('text-sm font-semibold text-orange-300', !detailed && 'lg:min-h-10')}>{offer.title}</p>
              <CardHeading className={cn('font-bebas leading-tight', detailed ? 'mt-2 text-xl text-balance sm:text-2xl' : 'mt-3 text-2xl lg:min-h-16')}>
                {offer.question}
              </CardHeading>
              <p className={cn('flex-1 text-white/85', detailed ? 'mt-2 leading-6 sm:mt-3 sm:leading-7' : 'mt-4 leading-7')}>
                {offer.description}
              </p>
              <p className={cn('border-t border-white/15 text-sm text-white/75', detailed ? 'mt-2 pt-2 leading-5 sm:mt-3 sm:pt-3 sm:leading-6' : 'mt-4 pt-4 leading-6 lg:min-h-24')}>
                {offer.delivery}
              </p>
              <p className={cn('text-2xl font-semibold', detailed ? 'mt-2 sm:mt-5' : 'mt-5')}>{offer.price}</p>
              <Link
                data-choice={offer.id}
                href={offer.href}
                className={cn(
                  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border px-3 py-3 text-center font-semibold',
                  detailed ? 'mt-3 sm:mt-5' : 'mt-5',
                  offer.id === 'review' ? 'border-orange-500 bg-orange-500 text-purple-950 hover:bg-white' : 'border-orange-400/60 text-white hover:bg-orange-500/10'
                )}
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
