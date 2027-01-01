import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { loadServerModule } from './helpers/server-module.mjs'

const form = loadServerModule('src/lib/freeReview.ts')
const { intakeIntent } = loadServerModule('src/data/enquiries.ts', {
  mocks: { '@/config/cta': loadServerModule('src/config/cta.ts') },
})
const security = loadServerModule('src/lib/security/request.ts', {
  env: { NODE_ENV: 'production' },
})
const input = {
  email: 'review@example.test',
  linkedinUrl: 'https://uk.linkedin.com/in/sample-name?tracking=remove#x',
  websiteUrl: '',
}
const body = { ...input, engagementIntent: 'Free Funnel Review' }
const key = crypto.randomUUID()
const origin = 'https://example.test'

test('default, explicit and ambiguous intent links never silently select a different service', () => {
  for (const mode of [undefined, 'free', 'review']) assert.equal(intakeIntent(mode), 'review')
  for (const mode of ['sprint', 'audit', 'dev']) assert.equal(intakeIntent(mode), mode)
  for (const mode of ['other', ['audit', 'audit'], ['audit', 'sprint']])
    assert.equal(intakeIntent(mode), 'unknown')
})

test('free review requires two fields, strips LinkedIn tracking, preserves submitted websites', () => {
  assert.deepEqual(Object.keys(form.validate(form.empty).fields), ['email', 'linkedinUrl'])
  const { data, fields } = form.validate({ ...input, email: ' review@example.test ' })
  assert.equal(Object.keys(fields).length, 0)
  assert.equal(data.websiteUrl, null)
  assert.equal(data.email, input.email)
  assert.equal(data.linkedinUrl, 'https://uk.linkedin.com/in/sample-name')
  const websiteUrl = 'https://example.test/a?q=a&b=c#plans'
  assert.equal(form.validate({ ...input, websiteUrl }).data.websiteUrl, websiteUrl)
})

test('invalid fields, misleading hosts, credentials and oversized values are rejected', () => {
  for (const [field, invalid] of Object.entries({
    email: [
      'name',
      'a@b',
      'a..b@test.org',
      'a,b@example.org',
      'a@example.org;other@test.org',
      'a'.repeat(254) + '@t.org',
    ],
    linkedinUrl: [
      'http://linkedin.com/in/test',
      'https://linkedin.com.example.org/in/name',
      'https://linkedin.com/company/test',
      'https://linkedin.com/in/a/b',
      'https://linkedin.com/in/a%2fb',
      'https://linkedin.com/in/',
      'https://linkedin.com/in/' + 'a'.repeat(512),
    ],
    websiteUrl: [
      'example.test',
      'javascript:void(0)',
      'ftp://example.org',
      'https://foo',
      'https://a:b@example.org',
      'https://example.org/' + 'a'.repeat(2048),
    ],
  }))
    for (const value of invalid)
      assert.ok(form.validate({ ...input, [field]: value }).fields[field], field)
})

function setup(save, send = async () => true) {
  const jobs = []
  const api = loadServerModule('src/app/api/reviews/free/route.ts', {
    mocks: {
      'next/server': { after: (job) => jobs.push(job) },
      '@/lib/freeReview': form,
      '@/lib/security/request': security,
      '@/lib/security/enquiry': loadServerModule('src/lib/security/enquiry.ts'),
      '@/lib/supabase/freeReviews': { saveFreeReview: save, deliverFreeReview: send },
    },
    globals: { Response },
  })
  const submit = (values = body, extra = {}) => {
    const req = new Request(origin + '/api/reviews/free', {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
        'x-real-ip': crypto.randomUUID(),
        ...extra,
      },
      body: typeof values === 'string' ? values : JSON.stringify(values),
    })
    Object.defineProperty(req, 'nextUrl', { value: new URL(req.url) })
    return api.POST(req)
  }
  return { jobs, submit }
}

test('guards deny foreign origins, invalid keys, oversized or malformed bodies, traps, paid fields and rate excess', async () => {
  let writes = 0
  const { submit, jobs } = setup(async () => {
    writes++
  })
  assert.equal((await submit(body, { Origin: 'https://other.test' })).status, 403)
  assert.equal((await submit(body, { 'Idempotency-Key': 'bad' })).status, 400)
  assert.equal((await submit(body, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await submit(body, { 'Content-Length': '20000' })).status, 413)
  for (const values of [
    null,
    [],
    '{',
    { ...body, name: 'blocked' },
    { ...body, budget: 'x' },
    { ...body, engagementIntent: 'Conversion Audit' },
    { ...body, company: 'trap' },
    { ...body, websiteUrl: 1 },
    { ...body, email: 'z'.repeat(17000) },
  ])
    assert.equal((await submit(values)).status, 400)
  for (const field of ['email', 'websiteUrl', 'linkedinUrl'])
    assert.equal(
      (await submit({ ...body, [field]: 'invalid' }, { 'x-real-ip': 'same' })).status,
      422
    )
  assert.equal((await submit(body, { 'x-real-ip': 'same' })).status, 429)
  assert.equal(writes, 0)
  assert.equal(jobs.length, 0)
})

test('Supabase writes use the right server headers and never attempt anonymous access', async () => {
  const requests = []
  const legacy = (role) => 'test.' + Buffer.from(JSON.stringify({ role })).toString('base64url') + '.test'
  const write = (key) => {
    const admin = loadServerModule('src/lib/supabase/admin.ts', {
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://test-only.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: key,
      },
      globals: {
        fetch: async (_, options) => {
          requests.push(options.headers)
          return Response.json([])
        },
      },
    })
    return admin.supabaseAdminRequest('audit_requests', { method: 'POST', body: {} })
  }
  await write('sb_secret_test-only')
  assert.equal(requests[0].apikey, 'sb_secret_test-only')
  assert.equal(requests[0].Authorization, undefined)
  const server = legacy('service_role')
  await write(server)
  assert.equal(requests[1].apikey, server)
  assert.equal(requests[1].Authorization, 'Bearer ' + server)
  for (const invalid of ['sb_publishable_test', legacy('anon'), legacy('authenticated'), 'x.y.z', ' ']) {
    await assert.rejects(write(invalid), /Invalid Supabase admin configuration/)
  }
  assert.equal(requests.length, 2)
})

test('storage failures never signal success or start mail', async () => {
  const { jobs, submit } = setup(async () => {
    throw Error('unavailable')
  })
  const response = await submit()
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { status: 'error' })
  assert.equal(jobs.length, 0)
})

test('only an authenticated same-origin dashboard request can retry saved email', async () => {
  let owner = false
  let reads = 0
  const api = loadServerModule('src/app/api/dashboard/audit-requests/[id]/route.ts', {
    globals: { Response },
    mocks: {
      'next/server': { NextResponse: Response },
      '@/lib/security/request': security,
      '@/lib/dashboard/auth': { isDashboardAuthenticated: async () => owner },
      '@/lib/supabase/auditRequests': { auditRequestStatuses: ['new'] },
      '@/lib/supabase/freeReviews': {
        pendingReview: async (id) => {
          reads++
          return { id }
        },
        deliverFreeReview: async (row) => row.id === key,
      },
    },
  })
  function retry(source = origin) {
    const req = new Request(origin + '/api/dashboard/audit-requests/' + key, {
      method: 'PATCH',
      headers: { Origin: source, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'retry-review-email' }),
    })
    Object.defineProperty(req, 'nextUrl', { value: new URL(req.url) })
    return api.PATCH(req, { params: Promise.resolve({ id: key }) })
  }
  assert.equal((await retry()).status, 401)
  owner = true
  assert.equal((await retry('https://other.test')).status, 403)
  assert.equal(reads, 0)
  assert.equal((await retry()).status, 200)
  assert.equal(reads, 1)
})

test('blocked cookies do not silently enable optional consent', () => {
  const api = loadServerModule('src/lib/consent.ts', {
    globals: {
      document: {
        get cookie() {
          return ''
        },
        set cookie(_value) {
          /* blocked */
        },
      },
      location: { protocol: 'https:' },
      navigator: {},
    },
  })
  assert.throws(() => api.saveConsent({ analytics: true, marketing: true }), /not persisted/)
  assert.equal(api.currentConsent(), null)
})

test('transport requires an explicit saved receipt, never a queued or preview response', async () => {
  for (const [status, result, expected] of [
    [200, 'saved', 'saved'],
    [200, 'preview', 'error'],
    [202, 'saved', 'error'],
    [503, 'saved', 'error'],
  ]) {
    const { sendReview } = loadServerModule('src/lib/freeReview.ts', {
      globals: {
        fetch: async (path, init) => {
          assert.equal(path, '/api/reviews/free')
          assert.equal(init.headers['Idempotency-Key'], key)
          assert.equal(init.mode, 'same-origin')
          return Response.json({ status: result }, { status })
        },
      },
    })
    assert.equal((await sendReview(body, key, new AbortController().signal)).status, expected)
  }
})

test('Supabase insert ignores duplicate keys, verifies replay, and retries only the outstanding Resend message', async () => {
  let row
  let confirmations = 0
  const emails = []
  const mail = loadServerModule('src/lib/auditMail.ts', {
    env: { RESEND_API_KEY: 'unit-only' },
    globals: {
      fetch: async (path, init) => {
        assert.equal(path, 'https://api.resend.com/emails')
        const message = JSON.parse(init.body)
        emails.push({ message, key: init.headers['Idempotency-Key'] })
        return new Response('{}', {
          status: message.to === input.email && ++confirmations === 1 ? 503 : 200,
        })
      },
    },
  })
  const storage = loadServerModule('src/lib/supabase/freeReviews.ts', {
    env: {
      RESEND_FROM_EMAIL: 'sender@example.test',
      AUDIT_NOTIFICATION_EMAIL: 'owner@example.test',
    },
    mocks: {
      '@/lib/auditMail': mail,
      '@/lib/supabase/admin': {
        supabaseAdminRequest: async (table, opts) => {
          assert.equal(table, 'audit_requests')
          if (opts.method === 'POST') {
            assert.match(opts.prefer, /ignore-duplicates/)
            assert.match(opts.query, /on_conflict=id/)
            if (row) return []
            row = { ...opts.body }
          } else if (opts.method === 'PATCH') Object.assign(row, opts.body)
          return [{ ...row }]
        },
      },
    },
  })
  const { submit, jobs } = setup(storage.saveFreeReview, storage.deliverFreeReview)
  assert.deepEqual(await (await submit({ ...body, websiteUrl: undefined })).json(), {
    status: 'saved',
  })
  assert.equal(row.id, key)
  assert.equal(row.website_url, null)
  assert.equal(row.name, undefined)
  assert.equal(row.implementation_budget, undefined)
  assert.equal((await submit()).status, 200)
  assert.equal((await submit({ ...body, email: 'different@example.test' })).status, 409)
  assert.equal(jobs.length, 1)
  await jobs[0]()
  assert.equal(row.review_owner_pending, false)
  assert.equal(row.review_confirmation_pending, true)
  assert.equal(await storage.deliverFreeReview(await storage.pendingReview(key)), true)
  assert.equal(row.review_confirmation_pending, false)
  assert.equal(emails.length, 3)
  assert.match(emails[0].message.html, /profile only/)
  assert.match(emails[1].message.html, /No call required/)
  assert.equal(emails[1].key, emails[2].key)
  assert.notEqual(emails[0].key, emails[1].key)
})

test('migration preserves existing rows, RLS and legacy requirements; compact requests accept null or a URL', async () => {
  const db = new PGlite()
  const sql = (name) => readFileSync('supabase/migrations/' + name + '.sql', 'utf8')
  try {
    await db.exec('create role service_role;')
    await db.exec(
      sql('20260714010000_ensure_audit_requests_table').replace(
        'create extension if not exists pgcrypto;',
        ''
      )
    )
    await db.exec(sql('20260720000000_add_audit_diagnostic_fields'))
    await db.exec(
      "insert into audit_requests(name,email,linkedin_url,website_url,business_type,main_problem,desired_outcome,timeline) values ('legacy','legacy@example.test','test','','a','b','c','d')"
    )
    for (let i = 0; i < 2; i++) await db.exec(sql('20261228000000_free_review_intake'))
    const insert =
      'insert into audit_requests (id,email,linkedin_url,website_url,engagement_intent,review_owner_pending,review_confirmation_pending) values ($1,$2,$3,$4,$5,true,true) on conflict(id) do nothing returning *'
    const args = [key, input.email, input.linkedinUrl, null, body.engagementIntent]
    const saved = (await db.query(insert, args)).rows[0]
    assert.equal(saved.website_url, null)
    assert.equal(saved.name, null)
    assert.equal(saved.implementation_budget, null)
    assert.equal((await db.query(insert, args)).rows.length, 0)
    args[0] = crypto.randomUUID()
    args[3] = 'https://example.test/page'
    assert.equal((await db.query(insert, args)).rows[0].website_url, args[3])
    await assert.rejects(
      db.query(insert, [
        crypto.randomUUID(),
        input.email,
        input.linkedinUrl,
        null,
        'Conversion Audit',
      ]),
      /audit_request_intake_scope/
    )
    await assert.rejects(
      db.exec("insert into audit_requests(email,linkedin_url) values('test','test')"),
      /audit_request_intake_scope/
    )
    assert.equal(
      (await db.query("select count(*)::int as n from audit_requests where name='legacy'")).rows[0]
        .n,
      1
    )
    assert.equal(
      (await db.query("select relrowsecurity from pg_class where relname='audit_requests'")).rows[0]
        .relrowsecurity,
      true
    )
  } finally {
    await db.close()
  }
})
