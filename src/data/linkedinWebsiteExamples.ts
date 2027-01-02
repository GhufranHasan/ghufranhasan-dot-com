import { technicalCriteria, type ReviewId } from '@/data/websiteTechnicalReview'

export type WebsiteExample = {
  reviewId: ReviewId
  kind?: 'commerce-reference'
  name: string
  url: string
  positioning: string
  audience: string
  offer: string
  strongestAdvantage: string
  opportunity: string
  lesson: string
  scores: WebsiteScores | null
}

export type WebsiteScores = {
  positioningClarity: number
  audienceSpecificity: number
  heroStrength: number
  offerClarity: number
  ctaClarity: number
  pricingClarity: number
  proofSocialProof: number
  caseStudiesProofDepth: number
  faqObjectionHandling: number
  funnelStructure: number
  visualDesignPremiumFeel: number
  ownedAssetWebsiteAngle: number
  seoResourceStructure: number
  overall: number
}

export const rankingUpdatedDate = 'January 2, 2027'
export const rankingUpdatedIsoDate = '2027-01-02'
export const peerReviewDate = 'December 28, 2026'
export const peerReviewIsoDate = '2026-12-28'
// Page 45 of the January retest: the original scores in rubric order.
export const previousGhufranScores = [9.5, 9.7, 8.4, 9.2, 8.2, 9.5, 4.8, 6.5, 9, 7, 8.1, 9.4, 9.3, 10, 8, 10]
// The updated edition compares two reports dated January 2, not the December baseline.
export const beforeRetest = {
  scores: [9.2, 8.4, 9.1, 9.6, 9.4, 9.5, 4.5, 8, 9.4, 9.3, 9, 9.6, 9.3, 10, 8, 10],
  heuristics: [10, 10, 10, 7.5, 10, 10, 5, 7.5, 10, 10],
}
export const technicalSnapshotDate = '2026-12-27'
export const conversionBaselineDate = 'July 14, 2026'

export const archivedExamples: WebsiteExample[] = [
  {
    name: 'Link Up by Jasmin',
    reviewId: 'link-up',
    url: 'https://www.linkupbyjasmin.com/',
    positioning: 'Premium LinkedIn coaching community for founders, creators, and professionals',
    audience: 'Founders, creators, and professionals serious about LinkedIn growth',
    offer: 'Premium annual community membership with calls, feedback, experts, and content library',
    strongestAdvantage:
      'The strongest overall trust system: community proof, weekly support, expert access, content depth, and clear annual pricing.',
    opportunity:
      'The annual commitment naturally requires a higher level of buyer readiness before someone joins.',
    lesson:
      'A premium offer becomes easier to understand when proof, support, pricing, and expectations are explicit.',
    scores: {
      positioningClarity: 9.5,
      audienceSpecificity: 9.2,
      heroStrength: 9.5,
      offerClarity: 9.4,
      ctaClarity: 9.6,
      pricingClarity: 9.3,
      proofSocialProof: 9.8,
      caseStudiesProofDepth: 9.6,
      faqObjectionHandling: 9.6,
      funnelStructure: 9.6,
      visualDesignPremiumFeel: 9.4,
      ownedAssetWebsiteAngle: 8.1,
      seoResourceStructure: 8.4,
      overall: 9.6,
    },
  },
  {
    name: 'Mentoria Digitals',
    reviewId: 'mentoria',
    url: 'https://www.mentoriadigitals.com/',
    positioning: 'Premium B2B LinkedIn acquisition system',
    audience: 'B2B founders and executives',
    offer: 'Authority-led LinkedIn growth and client acquisition systems',
    strongestAdvantage:
      'The strongest B2B revenue positioning, supported by clear acquisition language and strong outcome proof.',
    opportunity:
      'Pricing clarity is still less visible than the strength of the positioning and proof.',
    lesson:
      'Specific business-result proof makes a strategic offer feel more credible and premium.',
    scores: {
      positioningClarity: 9.7,
      audienceSpecificity: 9.6,
      heroStrength: 9.6,
      offerClarity: 9.3,
      ctaClarity: 9.2,
      pricingClarity: 6.8,
      proofSocialProof: 9.7,
      caseStudiesProofDepth: 9.4,
      faqObjectionHandling: 8.7,
      funnelStructure: 9.6,
      visualDesignPremiumFeel: 9.2,
      ownedAssetWebsiteAngle: 8.2,
      seoResourceStructure: 8.2,
      overall: 9.4,
    },
  },
  {
    name: 'Ghufran Hasan',
    reviewId: 'ghufran',
    url: 'https://ghufranhasan.com',
    positioning: 'LinkedIn-to-website conversion for LinkedIn-active service businesses',
    audience:
      'Founder-led B2B agencies, consultants, and coaches with an active offer and LinkedIn traffic',
    offer:
      'Free Funnel Review, $300 Conversion Audit, LinkedIn-to-Website Conversion Sprint starting from $1,200, and custom add-ons',
    strongestAdvantage:
      'The clearest bridge between LinkedIn attention, website messaging, booking flow, and an owned conversion path.',
    opportunity:
      'Proof density is still the biggest bottleneck: testimonials, visual audit samples, and before-after examples should grow next.',
    lesson:
      'A specific LinkedIn-to-website conversion path can differentiate a service from generic personal-brand or web design positioning.',
    scores: {
      positioningClarity: 9.6,
      audienceSpecificity: 9.5,
      heroStrength: 9.4,
      offerClarity: 9.4,
      ctaClarity: 9.4,
      pricingClarity: 9.2,
      proofSocialProof: 8.5,
      caseStudiesProofDepth: 8.4,
      faqObjectionHandling: 9.0,
      funnelStructure: 9.5,
      visualDesignPremiumFeel: 9.2,
      ownedAssetWebsiteAngle: 9.5,
      seoResourceStructure: 8.8,
      overall: 9.25,
    },
  },
  {
    name: 'Webrahim',
    reviewId: 'webrahim',
    url: 'https://webrahim.com/',
    positioning: 'High-converting landing page and website build',
    audience: 'Service businesses and founders who need a focused conversion page',
    offer: 'Design, copy, and development in a focused 10-day sprint',
    strongestAdvantage:
      'A direct, easy-to-understand promise with very strong offer clarity and timeline framing.',
    opportunity:
      'The positioning is less specific to LinkedIn-led buyer journeys than Ghufran Hasan.',
    lesson:
      'A narrow deliverable and clear timeline reduce uncertainty around buying a website service.',
    scores: {
      positioningClarity: 9.2,
      audienceSpecificity: 8.4,
      heroStrength: 9.3,
      offerClarity: 9.5,
      ctaClarity: 9.2,
      pricingClarity: 8.5,
      proofSocialProof: 8.7,
      caseStudiesProofDepth: 8.8,
      faqObjectionHandling: 7.3,
      funnelStructure: 9.2,
      visualDesignPremiumFeel: 9.0,
      ownedAssetWebsiteAngle: 8.3,
      seoResourceStructure: 7.8,
      overall: 9.05,
    },
  },
  {
    name: 'Literally Academy',
    reviewId: 'literally',
    url: 'https://www.literallyacademy.com/',
    positioning: '7-day LinkedIn personal brand training',
    audience:
      'Coaches, consultants, founders, freelancers, executives, marketers, authors, and speakers',
    offer: 'Free 7-day LinkedIn training and education-led conversion path',
    strongestAdvantage:
      'A strong lead magnet and education angle that makes the first action easy to take.',
    opportunity:
      'The broader audience makes it less specialized than the strongest niche-specific offers.',
    lesson: 'A clear free training path can lower commitment while still building authority.',
    scores: {
      positioningClarity: 8.7,
      audienceSpecificity: 8.0,
      heroStrength: 8.8,
      offerClarity: 8.7,
      ctaClarity: 8.7,
      pricingClarity: 8.8,
      proofSocialProof: 8.7,
      caseStudiesProofDepth: 8.5,
      faqObjectionHandling: 7.8,
      funnelStructure: 8.6,
      visualDesignPremiumFeel: 8.5,
      ownedAssetWebsiteAngle: 7.7,
      seoResourceStructure: 7.5,
      overall: 8.95,
    },
  },
  {
    name: 'Nikolett Jaksa',
    reviewId: 'nikolett',
    url: 'https://www.nikolettjaksa.com/',
    positioning: 'LinkedIn personal brand growth',
    audience: 'Personal brands, creators, and professionals',
    offer: 'LinkedIn personal brand coaching, growth, and visibility support',
    strongestAdvantage:
      'A memorable transformation promise around being seen, trusted, and paid in 90 days.',
    opportunity:
      'Pricing clarity and owned-asset framing are weaker than the strongest ranked examples.',
    lesson: 'An emotionally clear promise can make a personal-brand offer easier to remember.',
    scores: {
      positioningClarity: 9.1,
      audienceSpecificity: 8.3,
      heroStrength: 9.2,
      offerClarity: 8.4,
      ctaClarity: 8.6,
      pricingClarity: 6.5,
      proofSocialProof: 9.0,
      caseStudiesProofDepth: 8.7,
      faqObjectionHandling: 8.2,
      funnelStructure: 8.3,
      visualDesignPremiumFeel: 9.1,
      ownedAssetWebsiteAngle: 7.3,
      seoResourceStructure: 7.8,
      overall: 8.85,
    },
  },
  {
    name: 'Hristo Butchvarov',
    reviewId: 'hristo',
    url: 'https://hristobutchvarov.vercel.app/',
    positioning: 'Premium LinkedIn visuals and profile design',
    audience: 'B2B founders, consultants, and coaches',
    offer: 'LinkedIn banners, featured sections, rebrands, and visual content packages',
    strongestAdvantage:
      'Clear productized design packages make scope and pricing easy to understand.',
    opportunity:
      'The offer focuses more on visual brand execution than the full conversion journey.',
    lesson:
      'Productized services feel easier to buy when deliverables and entry pricing are specific.',
    scores: {
      positioningClarity: 8.9,
      audienceSpecificity: 9.0,
      heroStrength: 8.9,
      offerClarity: 9.1,
      ctaClarity: 8.9,
      pricingClarity: 9.4,
      proofSocialProof: 9.2,
      caseStudiesProofDepth: 9.1,
      faqObjectionHandling: 8.6,
      funnelStructure: 8.4,
      visualDesignPremiumFeel: 9.3,
      ownedAssetWebsiteAngle: 7.5,
      seoResourceStructure: 7.5,
      overall: 8.8,
    },
  },
  {
    name: 'Lead With Muneeba',
    reviewId: 'muneeba',
    url: 'https://leadwithmuneeba.com/',
    positioning: 'LinkedIn design and profile optimization',
    audience: 'LinkedIn creators and personal brands',
    offer: 'LinkedIn designs, content writing, and profile optimization',
    strongestAdvantage:
      'Strong visual portfolio depth and testimonial volume make the work easy to inspect.',
    opportunity: 'The buyer journey can connect visual work more directly to business outcomes.',
    lesson: 'For visual services, examples often communicate quality faster than descriptive copy.',
    scores: {
      positioningClarity: 8.2,
      audienceSpecificity: 8.1,
      heroStrength: 8.2,
      offerClarity: 8.2,
      ctaClarity: 7.9,
      pricingClarity: 6.7,
      proofSocialProof: 9.1,
      caseStudiesProofDepth: 8.8,
      faqObjectionHandling: 7.2,
      funnelStructure: 7.8,
      visualDesignPremiumFeel: 8.9,
      ownedAssetWebsiteAngle: 7.4,
      seoResourceStructure: 7.5,
      overall: 8.35,
    },
  },
  {
    name: 'Nehal Anees',
    reviewId: 'nehal',
    url: 'https://sites.google.com/view/nehal-anees/home?authuser=0',
    positioning: 'SEO expert, WordPress developer, and mentor',
    audience: 'Students, bloggers, housewives, and website owners',
    offer: 'SEO, WordPress, blogging, content, and mentoring',
    strongestAdvantage: 'Large achievement numbers communicate experience and reach quickly.',
    opportunity:
      'The website experience is less premium and less conversion-focused than the strongest examples.',
    lesson:
      'Concrete achievement metrics can build trust, but the conversion path still needs focus.',
    scores: {
      positioningClarity: 7.6,
      audienceSpecificity: 7.5,
      heroStrength: 7.3,
      offerClarity: 7.5,
      ctaClarity: 7.1,
      pricingClarity: 7.5,
      proofSocialProof: 8.8,
      caseStudiesProofDepth: 7.7,
      faqObjectionHandling: 6.7,
      funnelStructure: 6.9,
      visualDesignPremiumFeel: 6.8,
      ownedAssetWebsiteAngle: 7.3,
      seoResourceStructure: 7.2,
      overall: 7.65,
    },
  },
  {
    name: 'Armish Modest',
    reviewId: 'armish',
    kind: 'commerce-reference',
    url: 'https://armishmodest.com/',
    positioning: 'Everyday abayas and modest clothing',
    audience: 'Shoppers browsing abayas and modest everyday clothing',
    offer:
      'An online abaya catalogue with product browsing, a size guide, and delivery and exchange information',
    strongestAdvantage:
      'The retrieved store content connects products with practical size, delivery and exchange information.',
    opportunity:
      'Interactive browser checks were blocked by a verification challenge. Cookie controls and checkout need a normal-browser recheck; the static HTML alone cannot establish their behaviour.',
    lesson:
      'Reduce uncertainty before asking for action. A service website can explain scope, inputs and handover as clearly as a shop explains sizing and delivery.',
    scores: null,
  },
]

export const comparisonCriteria = [
  {
    title: 'Positioning clarity',
    description: 'Can a visitor understand the promise and category quickly?',
  },
  {
    title: 'Audience specificity',
    description: 'Is it clear who the offer is designed for?',
  },
  {
    title: 'Hero strength',
    description: 'Does the first screen communicate a compelling promise and next step?',
  },
  {
    title: 'Offer clarity',
    description: 'Can visitors understand what they can buy and what happens next?',
  },
  {
    title: 'CTA clarity',
    description: 'Is there one clear, relevant next action?',
  },
  {
    title: 'Pricing clarity',
    description: 'Can visitors understand the investment or buying path?',
  },
  {
    title: 'Proof / social proof',
    description: 'Does the page give visitors a reason to believe the promise?',
  },
  {
    title: 'Case studies / proof depth',
    description: 'Can visitors inspect examples, transformations, or detailed proof?',
  },
  {
    title: 'FAQ / objection handling',
    description: 'Does the page answer the questions that could stop a good-fit buyer?',
  },
  {
    title: 'Funnel structure',
    description: 'Does the page move visitors from attention to trust and action?',
  },
  {
    title: 'Visual design / premium feel',
    description: 'Does the interface feel polished, trustworthy, and easy to scan?',
  },
  {
    title: 'Owned asset / website angle',
    description: 'Does the website create a business path beyond dependence on social platforms?',
  },
  {
    title: 'SEO / resource structure',
    description: 'Does the site include useful resource paths and search-friendly structure?',
  },
  ...technicalCriteria,
]

export const scoreCriteria: Array<{
  key: Exclude<keyof WebsiteScores, 'overall'>
  label: string
}> = [
  { key: 'positioningClarity', label: 'Positioning clarity' },
  { key: 'audienceSpecificity', label: 'Audience specificity' },
  { key: 'heroStrength', label: 'Hero strength' },
  { key: 'offerClarity', label: 'Offer clarity' },
  { key: 'ctaClarity', label: 'CTA clarity' },
  { key: 'pricingClarity', label: 'Pricing clarity' },
  { key: 'proofSocialProof', label: 'Proof / social proof' },
  { key: 'caseStudiesProofDepth', label: 'Case studies / proof depth' },
  { key: 'faqObjectionHandling', label: 'FAQ / objection handling' },
  { key: 'funnelStructure', label: 'Funnel structure' },
  { key: 'visualDesignPremiumFeel', label: 'Visual design / premium feel' },
  { key: 'ownedAssetWebsiteAngle', label: 'Owned asset / website angle' },
  { key: 'seoResourceStructure', label: 'SEO / resource structure' },
]

export const practicalLessons = [
  'Lead with one memorable promise before explaining every service.',
  'Connect proof to a buyer outcome instead of displaying numbers without context.',
  "Make the primary CTA match the visitor's current level of commitment.",
  'Use a clear offer ladder when buyers may need to start small.',
  'Treat the website as the conversion layer after LinkedIn discovery.',
  'Build an owned lead path through forms, email capture, and booking options.',
  'Show the ranking update date when publishing comparison scores.',
]
