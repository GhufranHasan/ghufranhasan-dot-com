import CookieBanner from '@/components/CookieBanner'
import Hero from '@/components/sections/Hero'
import CredibilityRibbon from '@/components/sections/CredibilityRibbon'
import PainAgitation from '@/components/sections/PainAgitation'
import Services from '@/components/sections/Services'
import FitCheck from '@/components/sections/FitCheck'
import AuditExamples from '@/components/sections/AuditExamples'
import CaseStudies from '@/components/sections/CaseStudies'
import Packages from '@/components/sections/Packages'
import SkoolCommunity from '@/components/sections/SkoolCommunity'
import JsonLd from '@/components/JsonLd'
import { personSchema, websiteSchema } from '@/lib/seo/entities'
import FAQ from '@/components/sections/FAQ'
import Contact from '@/components/sections/Contact'
import { getFaqPlainAnswer, homepageFaqs } from '@/data/faqs'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'LinkedIn-to-Website Conversion for Agencies',
  description:
    'I help B2B agency founders turn LinkedIn visits into website enquiries. See a sample review, inspect my work, compare prices or request a free funnel review.',
  path: '/',
})

const jsonLd = [
  {
    '@context': 'https://schema.org',
    ...personSchema,
  },
  { '@context': 'https://schema.org', ...websiteSchema },
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${siteUrl}/#conversion-service`,
    name: 'Ghufran Hasan - LinkedIn-to-Website Funnel Optimization',
    url: 'https://ghufranhasan.com',
    description:
      'LinkedIn-to-website conversion strategy and website implementation for LinkedIn-active service businesses.',
    areaServed: 'Worldwide',
    provider: { '@id': personId },
    serviceType: [
      'LinkedIn funnel audit',
      'LinkedIn profile optimization',
      'conversion website strategy',
      'LinkedIn-to-website funnel build',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      '@id': `${siteUrl}/#conversion-offers`,
      name: 'LinkedIn-to-Website Conversion Services',
      itemListElement: [
        {
          '@type': 'Offer',
          '@id': `${siteUrl}/#conversion-audit-offer`,
          name: 'Conversion Audit',
          price: '300',
          priceCurrency: 'USD',
          url: `${siteUrl}/pricing#audit`,
          itemOffered: {
            '@type': 'Service',
            '@id': `${siteUrl}/#conversion-audit`,
            name: 'Conversion Audit',
            serviceType: 'LinkedIn-to-website conversion audit',
            provider: { '@id': personId },
          },
        },
        {
          '@type': 'Offer',
          '@id': `${siteUrl}/#conversion-sprint-offer`,
          name: 'LinkedIn-to-Website Conversion Sprint',
          priceSpecification: {
            '@type': 'PriceSpecification',
            minPrice: '1200',
            priceCurrency: 'USD',
          },
          url: `${siteUrl}/linkedin-website-funnel`,
          itemOffered: {
            '@type': 'Service',
            '@id': `${siteUrl}/#conversion-sprint`,
            name: 'LinkedIn-to-Website Conversion Sprint',
            serviceType: 'LinkedIn-to-website conversion sprint',
            provider: { '@id': personId },
          },
        },
      ],
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homepageFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: getFaqPlainAnswer(faq),
      },
    })),
  },
]

export default function Home() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': jsonLd }} />
      <Hero />
      <CookieBanner />
      <PainAgitation />
      <CredibilityRibbon />
      <AuditExamples />
      <CaseStudies />
      <Services />
      <Packages />
      <SkoolCommunity />
      <FitCheck />
      <FAQ />
      <Contact />
    </>
  )
}
