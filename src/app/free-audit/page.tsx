import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import AuditIntakeForm from '@/components/audit/AuditIntakeForm'
import { enquiryOptions, getEnquiryIntent } from '@/data/enquiries'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'
import { explicitIntent } from '@/lib/conversion-engine'

export const metadata = createPageMetadata({
  title: 'Funnel Review, Audit & Sprint Intake',
  description:
    'Request a free LinkedIn funnel review, a $300 recorded audit or a conversion sprint from $1,200. Choose your service and share your project context.',
  path: '/free-audit',
})

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }
export default async function FreeAuditPage({ searchParams }: Props) {
  const queryIntent = (await searchParams).intent
  const intent = getEnquiryIntent(queryIntent)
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
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': services }} />
      <section
        id="request-audit"
        className="texture-grid neon-deep scroll-mt-24 border-b border-white/10 py-10 md:py-14"
      >
        <div className="container-custom max-w-5xl">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Enquiry intake', href: '/free-audit' },
            ]}
          />
          <AuditIntakeForm key={explicitIntent(queryIntent) ?? intent} initialIntent={intent} requestedIntent={explicitIntent(queryIntent)} />
        </div>
      </section>
    </article>
  )
}
