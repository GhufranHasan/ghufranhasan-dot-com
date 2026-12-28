import { personId, siteUrl } from '@/lib/seo/metadata'

export const personSchema = {
  '@type': 'Person',
  '@id': personId,
  name: 'Ghufran Hasan',
  jobTitle: 'Software Engineer and LinkedIn Conversion Strategist',
  url: siteUrl,
  image: `${siteUrl}/images/ghufran-portrait.png`,
  address: { '@type': 'PostalAddress', addressLocality: 'Islamabad', addressCountry: 'PK' },
  sameAs: [
    'https://linkedin.com/in/ghufranhasan',
    'https://instagram.com/ghufranhasan_com',
    'https://facebook.com/GhufranHasanDotCom',
    'https://x.com/Ghufran_Hasan',
  ],
  knowsAbout: [
    'Next.js',
    'React',
    'PostgreSQL',
    'Supabase',
    'LinkedIn profile optimization',
    'LinkedIn funnel strategy',
    'B2B website conversion',
    'CTA path optimization',
  ],
}

export const websiteSchema = {
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: 'Ghufran Hasan',
  url: `${siteUrl}/`,
  publisher: { '@id': personId },
  inLanguage: 'en',
}
