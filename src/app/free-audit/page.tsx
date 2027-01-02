import Link from 'next/link'
import { headers } from 'next/headers'
import { CTA } from '@/config/cta'
import { redirect } from 'next/navigation'
import CookieBanner from '@/components/CookieBanner'
import FreeReviewForm from '@/components/audit/FreeReviewForm'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import AuditIntakeForm from '@/components/audit/AuditIntakeForm'
import { enquiryOptions, intakeIntent } from '@/data/enquiries'
import { intake } from '@/data/conversion'
import { conversionOffers } from '@/data/offers'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Free review, Starter Audit & Conversion Sprint',
  description:
    'Get one fix by email with a free review of your LinkedIn profile. Website optional. Or request a $300 Starter Audit or a Conversion Sprint from $1,200.',
  path: '/free-audit',
})

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }
export default async function FreeAuditPage({ searchParams }: Props) {
  const intent = intakeIntent((await searchParams).intent)
  if (intent === 'dev') redirect('/contact#development')
  const nonce = process.env.CSP_NONCE_PILOT === 'report-only' && process.env.VERCEL_ENV !== 'production'
    ? (await headers()).get('x-nonce') || undefined : undefined
  const offer = enquiryOptions.find((option) => option.value === intent)
  const services = enquiryOptions.map((option) => ({
    '@type': 'Service',
    '@id':
      option.value === 'review'
        ? `${siteUrl}/free-audit#service`
        : `${siteUrl}/#conversion-${option.value}`,
    name: option.label,
    serviceType: option.label,
    description: option.description,
    provider: { '@id': personId },
    offers: {
      '@type': 'Offer',
      ...(option.value === 'sprint'
        ? {
            priceSpecification: {
              '@type': 'PriceSpecification',
              minPrice: '1200',
              priceCurrency: 'USD',
            },
          }
        : { price: option.value === 'audit' ? '300' : '0', priceCurrency: 'USD' }),
    },
  }))
  return (
    <article className="pt-20">
      <JsonLd nonce={nonce} data={{ '@context': 'https://schema.org', '@graph': services }} />
      <section
        id="request-audit"
        className="texture-grid neon-deep scroll-mt-20 border-b border-white/10 pb-10 pt-4 md:pt-12"
      >
        <div className="container-custom max-w-5xl [&>nav[aria-label=Breadcrumb]]:mb-2">
          <Breadcrumbs
            nonce={nonce}
            items={[
              { label: 'Home', href: '/' },
              { label: 'Enquiry intake', href: '/free-audit' },
            ]}
          />
          <div
            className={
              intent === 'review'
                ? 'grid items-start gap-3 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12'
                : 'space-y-6'
            }
          >
            <header className="max-w-2xl">
              <h1
                id={intent === 'review' ? 'free-review-heading' : undefined}
                tabIndex={-1}
                className="scroll-mt-28 text-[1.625rem] min-[390px]:text-3xl font-bebas leading-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 md:text-5xl"
              >
                {offer?.heading ?? 'Choose your request'}
              </h1>
              <p className="mt-2 leading-6 text-white/80 md:mt-4 md:text-lg">
                {intent === 'review' ? intake.intro : (offer?.description ?? intake.unknown)}
              </p>
              {offer && intent !== 'review' && (
                <p className="mt-3 text-sm leading-6 text-white/75">
                  <strong className="text-orange-300">{offer.price}.</strong> {intake.paid}
                </p>
              )}
            </header>
            {intent === 'review' && <FreeReviewForm />}
            {(intent === 'audit' || intent === 'sprint') && (
              <AuditIntakeForm key={intent} intent={intent} />
            )}
          </div>
          <CookieBanner contained />
          <nav
            aria-label="Request type"
            className="mt-6 flex flex-wrap items-center gap-x-5 border-t border-white/15 pt-4 text-sm"
          >
            {offer && <span className="basis-full text-white/75">{intake.switch}</span>}
            {conversionOffers.map((option) => (
              <Link
                key={option.id}
                data-mode={option.id}
                href={option.href}
                aria-current={option.id === intent ? 'page' : undefined}
                className="inline-flex min-h-11 items-center text-orange-300 underline-offset-4 hover:underline aria-current:font-semibold aria-current:text-white aria-current:underline"
              >
                {option.tab}
              </Link>
            ))}
            <Link
              href="/contact#development"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              {CTA.development.label}
            </Link>
          </nav>
        </div>
      </section>
    </article>
  )
}
