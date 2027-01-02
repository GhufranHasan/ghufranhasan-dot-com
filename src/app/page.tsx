import { CTA } from '@/config/cta'
import CookieBanner from '@/components/CookieBanner'
import HeroAudience from '@/components/sections/HeroAudience'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import Process from '@/components/sections/Process'
import Services from '@/components/sections/Services'
import CaseStudies from '@/components/sections/CaseStudies'
import AuditExamples from '@/components/sections/AuditExamples'
import Packages from '@/components/sections/Packages'
import SkoolCommunity from '@/components/sections/SkoolCommunity'
import JsonLd from '@/components/JsonLd'
import { personSchema, websiteSchema } from '@/lib/seo/entities'
import FAQ from '@/components/sections/FAQ'
import Contact from '@/components/sections/Contact'
import Newsletter from '@/components/sections/Newsletter'
import { getFaqPlainAnswer, homepageFaqs } from '@/data/faqs'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'LinkedIn Conversion Websites & Skool Member Growth',
  description:
    'Turn LinkedIn profile visits into qualified enquiries or Skool members with a focused bridge website. See a sample review and get one practical fix by email.',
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
      'Conversion websites connecting LinkedIn profiles to enquiries, free Skool communities and paid memberships.',
    areaServed: 'Worldwide',
    provider: { '@id': personId },
    serviceType: [
      'LinkedIn funnel audit',
      'LinkedIn profile optimization',
      'Inbound lead generation and lead magnet setup',
      'conversion website strategy',
      'Skool bridge page and member onboarding',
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
          name: CTA.audit.label,
          price: '300',
          priceCurrency: 'USD',
          url: `${siteUrl}/pricing#audit`,
          itemOffered: {
            '@type': 'Service',
            '@id': `${siteUrl}/#conversion-audit`,
            name: CTA.audit.label,
            serviceType: 'LinkedIn-to-website conversion audit',
            provider: { '@id': personId },
          },
        },
        {
          '@type': 'Offer',
          '@id': `${siteUrl}/#conversion-sprint-offer`,
          name: CTA.sprint.label,
          priceSpecification: {
            '@type': 'PriceSpecification',
            minPrice: '1200',
            priceCurrency: 'USD',
          },
          url: `${siteUrl}/linkedin-website-funnel`,
          itemOffered: {
            '@type': 'Service',
            '@id': `${siteUrl}/#conversion-sprint`,
            name: CTA.sprint.label,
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
      <CookieBanner compact />
      <HeroAudience />
      <AuditExamples />
      <About />
      <Process />
      <Services />
      <CaseStudies />
      <Packages />
      <SkoolCommunity />
      <FAQ />
      <Contact />
      <Newsletter />
    </>
  )
}
