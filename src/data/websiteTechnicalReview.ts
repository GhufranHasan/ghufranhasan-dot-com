import snapshots from '@/data/websiteTechnicalReviews.json'

export type ReviewId = keyof typeof snapshots
export type TechnicalReview = {
  checkedAt: string
  sourceUrl: string
  scope: 'browser-homepage' | 'static-html' | 'browser-blocked'
  httpStatus: number | null
  browserStatus: number | null
  seoScore: number | null
  headerScore: number | null
  seoChecks: Record<string, boolean> | null
  securityChecks: Record<string, number> | null
  cookieStatus: 'requests-before-choice' | 'none-observed' | 'unverified'
  trackerHosts: string[]
  trackerAttemptCount: number
  rejectControlObserved: boolean
  privacyNoticeObserved: boolean
  cookieNames: string[]
  discovery: { robots: boolean | null; sitemap: boolean | null }
}
export const technicalReviews = snapshots as Record<ReviewId, TechnicalReview>
export const technicalCriteria = [
  {
    title: 'Technical SEO basics',
    description:
      'Ten public HTML and discovery checks, including metadata, canonical, heading structure, social tags, structured data and crawler files. Not a search-ranking prediction.',
  },
  {
    title: 'Security-header coverage',
    description:
      'A 10-point response-header checklist covering HTTPS, HSTS, CSP, framing, content sniffing, referrer and browser permissions. Not a backend security audit.',
  },
  {
    title: 'Cookies and consent behaviour',
    description:
      'Observe pre-choice tracking attempts, visible rejection controls and privacy information in an isolated browser. Unverified behaviour stays unscored, not assumed compliant.',
  },
]
export const seoCheckLabels: Record<string, string> = {
  httpsResponse: 'HTTPS page response',
  title: 'Page title',
  description: 'Meta description',
  canonical: 'Matching canonical URL',
  singleH1: 'One H1 in the inspected document',
  language: 'Document language',
  openGraphTitle: 'Open Graph title',
  openGraphImage: 'Open Graph image',
  structuredData: 'Parseable JSON-LD',
  discoveryFiles: 'Recognised robots.txt and sitemap.xml',
}
export const headerCheckLabels: Record<string, string> = {
  https: 'HTTPS response (2)',
  hsts: 'Positive HSTS max-age (2)',
  contentPolicy: 'CSP source directives (2)',
  framing: 'Restrictive framing policy (1)',
  noSniff: 'Content-type nosniff (1)',
  referrerPolicy: 'Referrer policy (1)',
  permissionsPolicy: 'Permissions policy (1)',
}
export const cookieStatusLabels: Record<TechnicalReview['cookieStatus'], string> = {
  'requests-before-choice': 'Requests before choice',
  'none-observed': 'None observed',
  unverified: 'Not verified',
}
export const technicalNotes: Record<ReviewId, string> = {
  'link-up':
    'Squarespace census and Whop conversion requests were attempted before a choice. The inspected page did not expose a matching reject control. Cookie purpose and downstream consent handling were not independently verified.',
  mentoria:
    'Clarity and Framer event requests were attempted before a choice. No visible reject control was found in this browser snapshot.',
  ghufran:
    'The live deployment attempted first-party site events and the Google tag before a choice. The newer consent-first implementation was tested locally, but is not credited to this public snapshot until deployment and recheck.',
  webrahim:
    'The test browser received a verification challenge. Its challenge headers and document are not graded as the actual homepage. This is not evidence that the site is insecure or unavailable to normal visitors.',
  literally:
    'Google, Meta, Hotjar, LinkedIn and other measurement requests were attempted before a choice. A privacy link was present. No matching reject control was observed in the inspected document.',
  nikolett:
    'CookieYes rejection was visible and clickable. Clarity and Google tag loaders were also attempted before that choice. The loaders were blocked by the reviewer, so their downstream consent-state processing is not certified here.',
  hristo:
    'No known tracker or write request was observed during this short, fresh-browser visit. That is a limited observation, not a guarantee that all pages or regional variants are tracking-free.',
  muneeba:
    'The test browser received a verification challenge. Homepage metadata, security-header coverage and cookie behaviour remain unverified rather than receiving failing grades.',
  nehal:
    'Google Sites impression/logging requests were attempted. Their exact purpose, storage and consent treatment were not determined; no legal or cookie-compliance conclusion is drawn.',
  armish:
    'A normal public HTML request returned the store, while the test browser received a verification challenge. SEO and header figures cover that static response only. Interactive cookie controls, checkout and storage behaviour were not tested.',
}
