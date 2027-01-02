import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadServerModule } from './helpers/server-module.mjs'

const enquiries = loadServerModule('src/data/enquiries.ts', {
  mocks: { '@/config/cta': loadServerModule('src/config/cta.ts') },
})
const options = loadServerModule('src/data/auditOptions.ts')
const security = loadServerModule('src/lib/security/request.ts', {
  env: { NODE_ENV: 'production' },
})
const metadata = loadServerModule('src/lib/seo/metadata.ts')

test('enquiry intent is allowlisted and paid routes explicitly select the service', () => {
  assert.equal(enquiries.getEnquiryIntent('audit'), 'audit')
  assert.equal(enquiries.getEnquiryIntent('sprint'), 'sprint')
  for (const input of [undefined, null, ['audit'], '<script>', 'https://attacker.example']) {
    assert.equal(enquiries.getEnquiryIntent(input), 'review')
  }
  assert.equal(enquiries.enquiryLinks.audit, '/free-audit?intent=audit#request-audit')
  assert.equal(enquiries.enquiryLinks.sprint, '/free-audit?intent=sprint')
  assert.ok(!options.budgetsForIntent('sprint').includes('Under $300'))
  assert.ok(!options.budgetsForIntent('audit').includes('I only want the free review for now'))
})

function routeWithStorage(save, env = {}, fetch) {
  return loadServerModule('src/app/api/audit-requests/route.ts', {
    env: { NODE_ENV: 'production', ...env },
    globals: { fetch },
    mocks: {
      'next/server': {
        NextResponse: { json: (data, init) => new Response(JSON.stringify(data), init) },
      },
      '@/data/auditOptions': options,
      '@/lib/security/enquiry': loadServerModule('src/lib/security/enquiry.ts'),
      '@/lib/auditMail': loadServerModule('src/lib/auditMail.ts', { env, globals: { fetch } }),
      '@/data/enquiries': enquiries,
      '@/lib/lead-scoring': { buildLeadContext: () => null },
      '@/lib/security/request': security,
      '@/lib/freeReview': loadServerModule('src/lib/freeReview.ts'),
      '@/lib/supabase/qualifiedMail': loadServerModule('src/lib/supabase/qualifiedMail.ts', {
        env, mocks: {
          '@/data/enquiries': enquiries,
          '@/lib/auditMail': loadServerModule('src/lib/auditMail.ts', { env, globals: { fetch } }),
          '@/lib/supabase/admin': { supabaseAdminRequest: async () => [] },
        },
      }),
      '@/lib/supabase/auditRequests': { createAuditRequest: async (input) => ({
        inserted: true, row: { ...await save(input), ...input, linkedin_url: input.linkedinUrl,
          engagement_intent: input.engagementIntent, review_owner_pending: true, review_confirmation_pending: true },
      }) },
    },
  })
}

function application(overrides = {}) {
  return {
    name: 'Unit Test',
    email: 'test@example.test',
    linkedinUrl: 'https://linkedin.com/in/test',
    websiteUrl: '',
    agencyService: 'B2B consulting',
    businessType: options.businessTypes[0],
    averageClientValue: options.averageClientValues[0],
    currentLeadSource: options.currentLeadSources[0],
    trafficSnapshot: options.trafficSnapshots[0],
    desiredWebsiteAction: options.desiredWebsiteActions[0],
    mainProblem: options.mainProblems[0],
    desiredOutcome: options.desiredOutcomes[0],
    timeline: options.improvementTimelines[0],
    implementationBudget: options.implementationBudgets[0],
    engagementIntent: enquiries.enquiryOptions[0].storageLabel,
    whatTried: 'Reviewed the offer message.',
    ...overrides,
  }
}

function request(body) {
  const url = 'http://localhost:3000/api/audit-requests'
  const value = new Request(url, {
    method: 'POST',
    headers: { Origin: 'http://localhost:3000', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  Object.defineProperty(value, 'nextUrl', { value: new URL(url) })
  return value
}

test('profile-only requests save an empty website string without changing the existing database schema', async () => {
  let saved
  const route = routeWithStorage(async (input) => {
    saved = input
    return { id: 'test-only' }
  })
  assert.equal((await route.POST(request(application()))).status, 201)
  assert.equal(saved.websiteUrl, '')
  assert.equal(saved.engagementIntent, 'Free Funnel Review')
})

test('nonempty invalid websites and conflicting paid budgets are rejected before storage', async () => {
  let writes = 0
  const route = routeWithStorage(async () => {
    writes++
    return { id: 'unexpected' }
  })
  assert.equal(
    (await route.POST(request(application({ websiteUrl: 'javascript:alert(1)' })))).status,
    400
  )
  assert.equal(
    (await route.POST(request(application({ engagementIntent: 'Conversion Audit' })))).status,
    400
  )
  assert.equal(
    (await route.POST(request(application({ engagementIntent: '<script>' })))).status,
    400
  )
  assert.equal(writes, 0)
})

test('paid intent reaches the stored record and transactional emails without claiming payment', async () => {
  const emails = []
  let saved
  const route = routeWithStorage(
    async (input) => {
      saved = input
      return { id: 'test-only' }
    },
    { RESEND_API_KEY: 'test-only', RESEND_FROM_EMAIL: 'sender@example.test' },
    async (_url, init) => {
      emails.push(JSON.parse(init.body))
      return new Response('{}', { status: 200 })
    }
  )
  const result = await route.POST(
    request(
      application({ engagementIntent: 'Conversion Audit', implementationBudget: '$300-$1,000' })
    )
  )
  assert.equal(result.status, 201)
  assert.equal(saved.engagementIntent, 'Conversion Audit')
  assert.equal(emails.length, 2)
  assert.match(emails[0].subject, /Starter Audit/)
  assert.match(emails[1].html, /before paid work begins/)
  assert.match(emails[0].html, /Not provided \(profile-only request\)/)
})

test('legacy intake clients remain accepted, and database failures never become successful receipts', async () => {
  const oldRoute = routeWithStorage(async () => ({ id: 'legacy-test-only' }))
  assert.equal(
    (await oldRoute.POST(request(application({ engagementIntent: options.engagementIntents[0] }))))
      .status,
    201
  )
  const failedRoute = routeWithStorage(async () => {
    throw new Error('Database unavailable')
  })
  assert.equal((await failedRoute.POST(request(application()))).status, 500)
})

test('qualified applications reject oversized and unrecognised values without storage', async () => {
  let writes = 0
  for (const invalid of [{ name: 'a'.repeat(101) }, { name: 'a\nb' }, { company: 'autofilled' },
    { linkedinUrl: 'https://www.linkedin.com/company/example' }, { extra: 'value' }, { signals: [] }]) {
    const route = routeWithStorage(async () => { writes++ })
    assert.equal((await route.POST(request(application(invalid)))).status, 400)
  }
  assert.equal(writes, 0)
})

test('paid idempotency returns the same receipt and retries only outstanding mail', async () => {
  const id = crypto.randomUUID()
  const messages = []
  let stored
  const admin = { supabaseAdminRequest: async (table, options) => {
    assert.equal(table, 'audit_requests')
    if (options.method === 'POST') {
      assert.match(options.prefer, /ignore-duplicates/)
      if (stored) return []
      stored = { ...options.body }
    } else if (options.method === 'PATCH') Object.assign(stored, options.body)
    return [{ ...stored }]
  } }
  const { createAuditRequest } = loadServerModule('src/lib/supabase/auditRequests.ts', {
    mocks: { '@/lib/supabase/admin': admin, '@/lib/storage/localStore': { canUseLocalStorage: () => false } },
  })
  const { deliverQualifiedRequest } = loadServerModule('src/lib/supabase/qualifiedMail.ts', {
    env: { RESEND_FROM_EMAIL: 'sender@example.test' },
    mocks: {
      '@/lib/supabase/admin': admin, '@/data/enquiries': enquiries,
      '@/lib/auditMail': { cleanEnvValue: v => v || '', escapeHtml: v => v, sendEmail: async (_message, key) => {
        messages.push(key)
        return messages.length !== 2
      } },
    },
  })
  const input = application({ engagementIntent: 'Conversion Audit', implementationBudget: '$300-$1,000' })
  const first = await createAuditRequest(input, id)
  assert.ok(first.inserted)
  assert.equal(await deliverQualifiedRequest(first.row), false)
  const second = await createAuditRequest(input, id)
  assert.equal(second.inserted, false)
  assert.equal(second.row.review_owner_pending, false)
  assert.equal(await createAuditRequest({ ...input, name: 'Changed' }, id), null)
  assert.equal(await deliverQualifiedRequest(second.row), true)
  assert.deepEqual(messages, ['intake-owner/' + id, 'intake-confirmation/' + id, 'intake-confirmation/' + id])
})

test('JSON-LD escapes markup while preserving the original data and stable entity IDs', () => {
  const { default: JsonLd } = loadServerModule('src/components/JsonLd.tsx')
  const payload = { '@id': 'https://ghufranhasan.com/#person', text: '</script><img src=x>' }
  const html = JsonLd({ data: payload }).props.dangerouslySetInnerHTML.__html
  assert.equal(html.includes('<'), false)
  assert.equal(JSON.parse(html).text, payload.text)
  const { personSchema, websiteSchema } = loadServerModule('src/lib/seo/entities.ts', {
    mocks: { '@/lib/seo/metadata': metadata },
  })
  assert.equal(websiteSchema.publisher['@id'], personSchema['@id'])
  assert.equal(personSchema.address.addressCountry, 'PK')
})

test('MVP brief stays a mailto flow and encodes free text as body, not recipients or headers', () => {
  const brief = loadServerModule('src/data/mvpBrief.ts', {
    mocks: { '@/data/enquiries': enquiries },
  })
  const answers = [
    'Agency clients',
    'Approve a draft',
    'Comments and status',
    'One approval journey',
    'Billing & reports',
  ]
  const url = new URL(brief.createBriefEmail(answers))
  assert.equal(url.protocol, 'mailto:')
  assert.equal(url.pathname, 'ghufran@ghufranhasan.com')
  assert.equal(url.searchParams.get('subject'), 'Next.js project brief')
  assert.equal(url.searchParams.get('body'), brief.formatMvpBrief(answers))
  assert.throws(() => brief.createBriefEmail([' ']), /five prompts/)
})

test('analytics link metadata drops enquiry text and URL query parameters', () => {
  const { analyticsHref } = loadServerModule('src/lib/analyticsLinks.ts')
  assert.equal(analyticsHref('mailto:private@example.test?body=confidential'), 'mailto:')
  assert.equal(analyticsHref('/free-audit?email=private@example.test&intent=audit'), '/free-audit')
  assert.equal(analyticsHref('javascript:alert(1)'), null)
})

test('crawler policy and meaningful guide/research dates are preserved', () => {
  const robots = loadServerModule('src/app/robots.ts').default()
  assert.equal(robots.rules.userAgent, '*')
  assert.equal(JSON.stringify(robots.rules.disallow), JSON.stringify(['/api/', '/dashboard/']))
  const guides = loadServerModule('src/data/resourceGuides.ts', {
    mocks: { './faqs': loadServerModule('src/data/faqs.ts') },
  })
  const study = loadServerModule('src/data/linkedinWebsiteExamples.ts', { mocks: { '@/data/websiteTechnicalReview': { technicalCriteria: [] } } })
  const sitemap = loadServerModule('src/app/sitemap.ts', {
    mocks: {
      '@/data/resourceGuides': guides,
      '@/data/linkedinWebsiteExamples': study,
      '@/data/personalRebuild': loadServerModule('src/data/personalRebuild.ts'),
      '@/lib/seo/metadata': metadata,
    },
  }).default()
  const find = (path) => sitemap.find((entry) => new URL(entry.url).pathname === path)
  assert.equal(find('/linkedin-profile-optimization').lastModified, guides.resourceUpdatedDate)
  assert.equal(find('/linkedin-website-examples').lastModified, study.rankingUpdatedIsoDate)
  assert.ok(find('/nextjs-developer'))
  assert.ok(find('/about'))
  assert.equal(find('/case-studies'), undefined)
  assert.equal(find('/newsletter/confirm'), undefined)
  assert.equal(new Set(sitemap.map((entry) => entry.url)).size, sitemap.length)
})

test('legacy host redirects are exact and do not capture Vercel preview aliases', async () => {
  const redirects = await loadServerModule('next.config.ts').default.redirects()
  const legacy = redirects.find((rule) => rule.has?.[0].value.includes('vercel'))
  const host = new RegExp(`^${legacy.has[0].value}$`)
  assert.equal(host.test('ghufranhasan-dot-com.vercel.app'), true)
  assert.equal(host.test('ghufranhasan-dot-com-git-version-sixteen.example.vercel.app'), false)
  assert.equal(host.test('ghufranhasan.com'), false)
  assert.equal(legacy.permanent, true)
})
