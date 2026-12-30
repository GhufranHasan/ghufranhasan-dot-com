export const hero = {
  audience: 'For founders and community builders',
  headline: 'Turn LinkedIn visits into conversions.',
  summary:
    'I build bridge websites that turn LinkedIn attention into qualified enquiries, free Skool sign-ups or paid memberships.',
  review: 'Get one reason visitors hesitate and one practical fix by email.',
  primary: 'Get my free review',
  secondary: 'See a sample review',
  note: 'No call required. No website yet? I can review your profile alone.',
}

export const pricing = {
  title: 'What do you need help with?',
  sub: 'Choose one observation, a plan for your team, or a page I build for you.',
  extra: 'Skool growth, lead magnets and optional add-ons',
  extraBody:
    'If your goal is to grow your Skool community, I can focus the review, audit or sprint on your membership offer. Onboarding and retention work is scoped separately.',
}

export const sample = {
  label: 'Illustrative example · Fictional agency',
  title: 'Where the message changes',
  disclosure:
    'This is a copy exercise. Neither version was run with live traffic. The buttons are example text.',
  cta: 'Review my LinkedIn journey',
}

export const reviewExamples = [
  {
    field: 'Cybersecurity',
    profile: 'We book sales meetings for cybersecurity firms.',
    before: 'We help ambitious businesses grow.',
    beforeAction: 'Explore our services',
    after: 'Get sales meetings for your cybersecurity firm.',
    afterAction: 'See a sample outreach plan',
    finding: 'The original page drops both the buyer and the service. The rewrite names them and lets a sales lead inspect the outreach before booking a call.',
    method: 'Compare outreach plan views and qualified sales enquiries per LinkedIn visit.',
  },
  {
    field: 'Brand design',
    profile: 'We design pitch decks for founders raising a seed round.',
    before: 'Bold design for a world in motion.',
    beforeAction: 'Browse our portfolio',
    after: 'Give investors a clear story in your first five slides.',
    afterAction: 'Compare two versions of a pitch deck',
    finding: 'A portfolio makes the founder search for a relevant project. One deck, shown before and after, lets them judge the storytelling as well as the design.',
    method: 'Compare deck views and enquiries from founders preparing a seed round per LinkedIn visit.',
  },
  {
    field: 'Ghostwriting',
    profile: 'We turn founders’ voice notes into LinkedIn posts.',
    before: 'Build a powerful online presence.',
    beforeAction: 'Book a call',
    after: 'Your voice note, written as a post that still sounds like you.',
    afterAction: 'Hear the note and read the post',
    finding: 'A founder wants to know if the writing will sound like them. Pairing the original recording with the finished post answers that question before the call.',
    method: 'Track how many LinkedIn visitors play the recording, read the post and request a writing sample.',
  },
  {
    field: 'Video editing',
    profile: 'We edit long podcasts into short LinkedIn videos.',
    before: 'We bring your vision to life.',
    beforeAction: 'Watch our showreel',
    after: 'Turn one podcast into a week of LinkedIn clips.',
    afterAction: 'Watch three clips from one episode',
    finding: 'A showreel mixes unrelated projects. Three clips from the same episode show a podcast host exactly what they could publish next week.',
    method: 'Compare clip plays and project briefs from podcast hosts per LinkedIn visit.',
  },
  {
    field: 'SaaS copywriting',
    profile: 'We write onboarding emails for SaaS teams.',
    before: 'Words that make an impact.',
    beforeAction: 'Get in touch',
    after: 'Help trial users finish their first project with three emails.',
    afterAction: 'Read the welcome sequence',
    finding: 'A product lead needs to see how the emails guide a new user. The sample sequence connects each message to the next action inside the product.',
    method: 'Compare sample reads and onboarding enquiries from SaaS teams per LinkedIn visit.',
  },
  {
    field: 'Skool communities',
    profile: 'A free Skool group for consultants building their first offer.',
    before: 'Join a network of like-minded people.',
    beforeAction: 'Become a member',
    after: 'Draft your first consulting offer in a free Skool workshop.',
    afterAction: 'Preview the first exercise',
    finding: 'The invitation gives no reason to return after joining. A specific first exercise shows new members what to do and what they can share for feedback.',
    method: 'Track exercise previews, confirmed joins and first-week participation from the same LinkedIn audience.',
  },
] as const

export const personal = {
  label: 'Personal project · My own website',
  title: 'Could a visitor reach the review?',
  before:
    'In a fresh browser at 360 × 800, the privacy panel covered the centres of both hero links. At 390 × 844 it covered the sample link. Both were clear at 430 × 932.',
  after:
    'Place the privacy choices below the hero in the document. Keep both links and all three choices available before anyone makes a selection.',
  method:
    'The 28 December 2026 review checked which element received a tap at the centre of each link. The comparison is a layout test on my own page and a local implementation. It measures access to the links only.',
  disclosure:
    'Personal implementation work. No client project, A/B test or measured change in enquiries.',
  cta: 'Get my free review',
  detail: 'Inspect the personal rebuild',
  research: 'Independent public-page research',
  researchBody:
    'The comparison uses public observations and my own editorial scoring. It includes my site and has no private conversion data.',
  researchCTA: 'Read the comparison and its limits',
  permission: 'New client stories will be published only with evidence and permission.',
  dev: 'Have a software project instead?',
  devCTA: 'Send a Next.js brief',
}

export const intake = {
  intro: 'I’ll email you one point of friction and one practical fix. No call required.',
  email: 'Email address',
  linkedinUrl: 'LinkedIn profile URL',
  websiteUrl: 'Website URL (optional)',
  hint: 'No website yet? Leave this blank for a profile-only review.',
  submit: 'Request my review',
  busy: 'Sending your request…',
  notice:
    'I’ll use these details to review your request and reply by email. No newsletter sign-up.',
  saved: 'Request received. I’ll reply by email.',
  fail: 'I couldn’t confirm your request. Your details are still here. Please try again.',
  invalid: 'Please check the highlighted fields.',
  privacy: 'Privacy notice',
  paid: 'This is an enquiry. No payment is taken. I’ll confirm scope and availability first.',
  switch: 'Need a different service?',
  unknown: 'This link does not identify one service. Choose the request you intended.',
}

export const privacy = {
  title: 'Your privacy choices',
  body: 'Optional analytics and marketing stay off until you choose.',
  reject: 'Reject',
  accept: 'Accept',
  edit: 'Customize',
  save: 'Save choices',
  necessary: 'Essential features stay on, including forms and saving your preferences.',
  analytics: 'Analytics',
  analyticsHelp: 'Visit measurement and next-step suggestions.',
  marketing: 'Marketing',
  marketingHelp: 'Limited campaign and referrer data. Requires analytics.',
  settings: 'Cookie settings',
  error: 'Your choices could not be saved. Please try again.',
}
