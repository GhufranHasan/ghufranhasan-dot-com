import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadServerModule } from './helpers/server-module.mjs'

const consent = loadServerModule('src/lib/consent.ts')
const enquiries = loadServerModule('src/data/enquiries.ts', {
  mocks: { '@/config/cta': loadServerModule('src/config/cta.ts') },
})

test('privacy resolver is not cached and receipts never copy identifying headers', async () => {
  const saved = []
  const route = loadServerModule('src/app/api/privacy/consent/route.ts', {
    globals: { Response },
    mocks: {
      '@/lib/consent': consent,
      '@/lib/security/request': loadServerModule('src/lib/security/request.ts'),
      '@/lib/security/enquiry': loadServerModule('src/lib/security/enquiry.ts'),
      '@/lib/supabase/admin': { supabaseAdminRequest: async (table, opts) => {
        assert.equal(table, 'consent_receipts')
        saved.push(opts.body)
      } },
    },
  })
  const url = new URL('https://example.test/api/privacy/consent')
  const send = (extra = {}) => Object.assign(new Request(url, {
    headers: { 'sec-gpc': '1', origin: url.origin, cookie: cookie(true, true),
      'x-forwarded-for': '192.0.2.1', 'content-type': 'application/json' },
    method: 'POST',
    body: JSON.stringify({ source: 'signal', action: 'withdraw', version: consent.NOTICE_VERSION, signal: 'none', ...extra }),
  }), { nextUrl: url })
  const response = route.GET(send())
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.equal((await response.json()).signal, 'gpc')
  assert.equal((await route.POST(send({ email: 'example@example.test' }))).status, 400)
  assert.equal((await route.POST(send())).status, 204)
  assert.deepEqual(JSON.parse(JSON.stringify(saved)), [{
    notice_version: consent.NOTICE_VERSION, source: 'signal', action: 'withdraw',
    signal: 'gpc', analytics: false, attribution: false,
  }])
})
const activity = loadServerModule('src/lib/activity-tracker.ts', {
  mocks: {
    '@/lib/consent': consent,
    '@/data/enquiries': enquiries,
  },
  globals: { URLSearchParams },
})
const links = loadServerModule('src/lib/analyticsLinks.ts')
const tracking = loadServerModule('src/lib/tracking-events.ts', {
  mocks: {
    '@/lib/activity-tracker': activity,
    '@/lib/analyticsLinks': links,
  },
})
const engine = loadServerModule('src/lib/conversion-engine.ts', {
  mocks: {
    '@/config/cta': loadServerModule('src/config/cta.ts'),
    '@/data/enquiries': enquiries,
    '@/data/community': { SKOOL_SERVICES_URL: '/#skool-community' },
  },
})
const lead = loadServerModule('src/lib/lead-scoring.ts', {
  mocks: {
    '@/lib/consent': consent,
    '@/lib/activity-tracker': activity,
  },
})
const visitor = 'visitor_12345678-1234-4123-8123-123456789abc'
const cookie = (analytics = true, marketing = false, overrides = {}) =>
  `gh_consent=${encodeURIComponent(
    JSON.stringify({
      version: 1,
      necessary: true,
      analytics,
      marketing,
      updatedAt: Date.now(),
      ...overrides,
    })
  )}`
const profile = () => activity.emptySignal(visitor)

test('consent is versioned, expires and rejects malformed or future choices', () => {
  assert.equal(consent.parseConsent(''), null)
  assert.equal(consent.parseConsent('gh_consent=%invalid'), null)
  for (const overrides of [
    { version: 0 },
    { necessary: false },
    { analytics: 'true' },
    { updatedAt: 0 },
    { updatedAt: Date.now() + 120_000 },
  ])
    assert.equal(consent.parseConsent(cookie(true, true, overrides)), null)
  assert.equal(consent.parseConsent(cookie(false, false)).necessary, true)
  assert.equal(consent.parseConsent(cookie()).analytics, true)
})
test('server permission requires consent and honours DNT/GPC independently of saved choices', () => {
  assert.equal(consent.requestConsent(new Headers()).analytics, false)
  assert.equal(consent.requestConsent(new Headers({ cookie: cookie() })).marketing, false)
  for (const signal of [{ dnt: '1' }, { 'sec-gpc': '1' }]) {
    const result = consent.requestConsent(new Headers({ cookie: cookie(true, true), ...signal }))
    assert.equal(result.analytics, false)
    assert.equal(result.marketing, false)
  }
})
test('production choice cookie is secure, SameSite Lax and contains no visitor identity', () => {
  let written = ''
  const document = {
    get cookie() {
      return written
    },
    set cookie(value) {
      written = value
    },
  }
  const api = loadServerModule('src/lib/consent.ts', {
    env: { NODE_ENV: 'production' },
    globals: {
      document,
      navigator: {},
      location: { protocol: 'http:' },
      window: { dispatchEvent() {} },
      Event,
    },
  })
  api.saveConsent({ analytics: true, marketing: false })
  assert.match(written, /; Secure/)
  assert.match(written, /SameSite=Lax/)
  assert.match(written, /Max-Age=15552000/)
  const value = api.parseConsent(written)
  assert.deepEqual(Object.keys(value).sort(), [
    'analytics',
    'marketing',
    'necessary',
    'updatedAt',
    'version',
  ])
})
test('profiles expire after 30 days and rehydrate only bounded, allowlisted data', () => {
  const initial = profile()
  initial.extraEmail = 'private@example.test'
  initial.intentScores.development = 900
  initial.visitedRoutes = [
    '/work',
    '/dashboard',
    '/private/john',
    '/pricing?email=private@example.test',
  ]
  const safe = activity.parseSignal(JSON.stringify(initial))
  assert.equal(safe.intentScores.development, 100)
  assert.deepEqual([...safe.visitedRoutes], ['/work', '/pricing'])
  assert.equal(JSON.stringify(safe).includes('private@example.test'), false)
  assert.equal(activity.parseSignal(JSON.stringify(initial), initial.expiresAt + 1), null)
  assert.equal(
    activity.parseSignal(JSON.stringify({ ...initial, expiresAt: initial.expiresAt + 1000 })),
    null
  )
})
test('attribution never stores arbitrary UTM values, full referrers or unknown landing paths', () => {
  const safe = activity.captureAttribution(
    '?utm_source=linkedin&utm_medium=social&utm_campaign=audit-2026&email=private@example.test',
    'https://www.linkedin.com/in/private?email=private@example.test',
    '/pricing'
  )
  assert.equal(safe.referrerHost, 'linkedin.com')
  assert.equal(safe.utm_campaign, 'audit-2026')
  assert.equal(JSON.stringify(safe).includes('private'), false)
  assert.equal(
    activity.sanitizeAttribution({
      utm_source: 'person@example.test',
      utm_campaign: 'John Smith',
      referrerHost: 'a@b.test',
      landingPath: '/private/name',
    }).utm_campaign,
    undefined
  )
})
test('repeat route weights are capped and unknown paths never earn interest', () => {
  const data = profile()
  for (let i = 0; i < 20; i++) activity.recordRoute(data, '/nextjs-developer')
  assert.equal(data.intentScores.development, 20)
  assert.equal(data.routeCounts['/nextjs-developer'], 5)
  activity.recordRoute(data, '/dashboard')
  assert.equal(data.visitedRoutes.includes('/dashboard'), false)
})
test('development recommendation needs corroborating intent, and mailing generic contact is not a dev signal', () => {
  const data = profile()
  activity.recordRoute(data, '/nextjs-developer')
  assert.equal(engine.recommendAction(data), null)
  activity.recordRoute(data, '/work')
  activity.recordRoute(data, '/pricing')
  assert.equal(engine.recommendAction(data).href, enquiries.projectBriefUrl)
  const before = data.intentScores.development
  activity.recordActivity(data, 'cta_click', 'mailto:ghufran@ghufranhasan.com')
  assert.equal(data.intentScores.development, before)
})
test('funnel rules distinguish paid diagnosis, sprint, guide review and community exploration', () => {
  const checklist = profile()
  activity.recordActivity(checklist, 'checklist_completed')
  assert.equal(engine.recommendAction(checklist).href, enquiries.enquiryLinks.audit)
  activity.recordActivity(checklist, 'checklist_completed')
  assert.equal(checklist.intentScores.audit_300, 6)
  const sprint = profile()
  activity.recordRoute(sprint, '/linkedin-website-funnel')
  activity.recordRoute(sprint, '/pricing')
  assert.equal(engine.recommendAction(sprint).intent, 'sprint')
  const curious = profile()
  activity.recordRoute(curious, '/website-conversion-strategy')
  assert.equal(engine.recommendAction(curious).intent, 'review')
  const community = profile()
  activity.recordRoute(community, '/linkedin-website-examples')
  assert.equal(engine.recommendAction(community).secondaryHref, '/#skool-community')
  assert.equal(engine.recommendAction(community).secondaryLabel, 'Explore Skool growth services')
})
test('a started or completed enquiry suppresses prompts; explicit intent is strict and manual choices can win', () => {
  const data = profile()
  activity.recordActivity(data, 'checklist_completed')
  activity.recordActivity(data, 'cta_click', '/free-audit')
  assert.equal(engine.suggestedIntent(data), 'review')
  activity.recordActivity(data, 'form_start')
  assert.equal(engine.recommendAction(data), null)
  for (const value of ['dev', 'audit', 'sprint', 'review'])
    assert.equal(engine.explicitIntent(value), value)
  for (const value of ['<script>', ['audit'], undefined])
    assert.equal(engine.explicitIntent(value), null)
})
test('analytics payloads drop free text, contact fields and URL queries; qualified_lead is not client-forgeable', () => {
  const safe = tracking.sanitizeTrackingEvent({
    eventName: 'cta_click',
    path: '/pricing?email=private@example.test',
    visitorId: visitor,
    metadata: {
      name: 'Private Name',
      email: 'private@example.test',
      whatTried: 'sensitive',
      href: 'mailto:owner@example.test?body=private',
      intent: 'audit',
    },
  })
  assert.equal(safe.metadata.href, 'mailto:')
  assert.equal(safe.path, '/pricing')
  assert.equal(JSON.stringify(safe).includes('private'), false)
  assert.equal(
    tracking.sanitizeTrackingEvent({ eventName: 'qualified_lead', path: '/pricing' }),
    null
  )
  assert.equal(
    tracking.sanitizeTrackingEvent({ eventName: 'service_view', path: '/dashboard' }),
    null
  )
})
test('explicit enquiry context requires analytics permission; attribution separately requires marketing', () => {
  const raw = {
    intentScores: { development: 200 },
    attribution: { utm_source: 'linkedin', email: 'private@example.test' },
    email: 'private@example.test',
  }
  assert.equal(lead.buildLeadContext(raw, new Headers()), null)
  const analytics = lead.buildLeadContext(raw, new Headers({ cookie: cookie() }))
  assert.equal(analytics.attribution, undefined)
  assert.equal(analytics.intentScores.development, 100)
  assert.equal(analytics.qualification, 'not_verified')
  const marketing = lead.buildLeadContext(raw, new Headers({ cookie: cookie(true, true) }))
  assert.equal(marketing.attribution.utm_source, 'linkedin')
  assert.equal(JSON.stringify(marketing).includes('private'), false)
})
test('event endpoint refuses unconsented requests before any database operation and sanitizes accepted events', async () => {
  let writes = 0
  let saved
  const security = loadServerModule('src/lib/security/request.ts')
  class NextResponse extends Response {
    static json(value, init) {
      return new Response(JSON.stringify(value), init)
    }
  }
  const api = loadServerModule('src/app/api/site-events/route.ts', {
    mocks: {
      'next/server': { NextResponse },
      '@/lib/consent': consent,
      '@/lib/tracking-events': tracking,
      '@/lib/activity-tracker': activity,
      '@/lib/security/request': security,
      '@/lib/supabase/siteEvents': {
        createSiteEvent: async (value) => {
          writes++
          saved = value
        },
      },
    },
  })
  const request = (header = '') => {
    const url = 'http://localhost:3000/api/site-events'
    const value = new Request(url, {
      method: 'POST',
      headers: {
        Cookie: header,
        Origin: 'http://localhost:3000',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        eventName: 'service_view',
        path: '/pricing?email=private@example.test',
        metadata: { email: 'private@example.test' },
      }),
    })
    Object.defineProperty(value, 'nextUrl', { value: new URL(url) })
    return value
  }
  assert.equal((await api.POST(request())).status, 204)
  assert.equal(writes, 0)
  assert.equal((await api.POST(request(cookie()))).status, 201)
  assert.equal(writes, 1)
  assert.equal(JSON.stringify(saved).includes('private'), false)
})
