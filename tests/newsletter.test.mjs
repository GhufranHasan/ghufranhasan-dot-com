import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { loadServerModule } from './helpers/server-module.mjs'

const origin = 'https://example.test'
const segment = crypto.randomUUID()
const email = 'reader@example.test'
const config = {
  NEWSLETTER_ORIGIN: origin,
  NEWSLETTER_SEGMENT_ID: segment,
  RESEND_FROM_EMAIL: 'notes@example.test',
  RESEND_API_KEY: 'mock',
  SUPABASE_SERVICE_ROLE_KEY: 'mock',
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
}

function fixture({ env = config, rpc, mail } = {}) {
  const mocks = {
    '@/lib/security/request': loadServerModule('src/lib/security/request.ts'),
    '@/lib/security/enquiry': loadServerModule('src/lib/security/enquiry.ts'),
    '@/lib/auditMail': loadServerModule('src/lib/auditMail.ts'),
    '@/lib/supabase/admin': { supabaseAdminRequest: rpc },
    './shared': loadServerModule('src/lib/newsletter/shared.ts'),
  }
  const { handleNewsletter } = loadServerModule('src/lib/newsletter/server.ts', {
    mocks, env, globals: { Response, fetch: mail },
  })
  return async (body, source = origin) => {
    const req = new Request(origin + '/api/newsletter', {
      method: 'POST', body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', origin: source, host: 'example.test' },
    })
    req.nextUrl = new URL(req.url)
    const response = await handleNewsletter(req)
    assert.equal(response.headers.get('Cache-Control'), 'no-store')
    return [response.status, (await response.json()).state]
  }
}

test('newsletter: invalid input, origin and bot trap do not reach providers', async () => {
  const send = fixture()
  assert.deepEqual(await send({ email }, 'https://untrusted.example'), [403, 'forbidden'])
  assert.deepEqual(await send({ email: 'a..b@example.test' }), [422, 'invalid'])
  assert.deepEqual(await send({ email, website: 'trap' }), [202, 'check_email'])
  assert.deepEqual(await send({ action: 'confirm', token: 'bad' }), [400, 'expired'])
  assert.deepEqual(await send({ email: 'a'.repeat(2100) }), [400, 'invalid'])
  assert.deepEqual(await fixture({ env: {} })({ email }), [503, 'unavailable'])
})

test('newsletter: double opt-in, suppression, retries and privileges with PostgreSQL', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  await db.exec(`
    create role service_role; create role anon; create role authenticated;
    create table public.newsletter_subscribers(
      email text unique not null, source text, status text default 'active', updated_at timestamptz
    );
    insert into public.newsletter_subscribers(email,source,status) values
      ('blocked@example.test','legacy','unsubscribed'),('bounce@example.test','legacy','bounced'),
      ('legacy@example.test','legacy','active');
  `)
  await db.exec(readFileSync('supabase/migrations/20261230000000_conversion_notes.sql', 'utf8'))
  const query = async (sql, params = []) => (await db.query(sql, params)).rows
  const rpc = async (path, { body }) => {
    const name = path.split('/')[1]
    const values = Object.keys(body).map((key, i) => key + ' => $' + (i + 1))
    return (await query('select public.' + name + '(' + values.join(',') + ') as result', Object.values(body)))[0].result
  }

  await t.test('only service role can call RPCs and untrusted roles cannot read pending rows', async () => {
    for (const role of ['anon', 'authenticated', 'service_role']) {
      const rows = await query("select has_function_privilege($1,oid,'EXECUTE') as allowed from pg_proc where proname like 'gh_reader_%'", [role])
      assert.equal(rows.length, 3)
      assert.ok(rows.every(row => row.allowed === (role === 'service_role')))
      assert.equal((await query("select has_schema_privilege($1,'gh_reader','USAGE') as access", [role]))[0].access, false)
    }
  })

  const calls = []
  let fail = ''
  const send = () => fixture({ rpc, mail: async (url, options) => {
    const path = new URL(url).pathname
    const body = options.body && JSON.parse(options.body)
    calls.push({ path, body, key: options.headers['Idempotency-Key'] })
    if (path === fail) return Response.json({}, { status: 503 })
    if (path.endsWith('/blocked%40provider.test')) return Response.json({ id: 'blocked', unsubscribed: true })
    if (path.endsWith('/legacy%40example.test')) return Response.json({ id: 'legacy', unsubscribed: false })
    if (path === '/contacts/legacy/segments') return Response.json({ data: [] })
    if (options.method === 'GET') return Response.json({}, { status: 404 })
    if (path === '/events/send') return Response.json({ event: body.event })
    return Response.json({ id: 'accepted' })
  } })
  const confirm = token => send()({ action: 'confirm', token })
  const latest = () => calls.filter(call => call.path === '/emails').at(-1).body.text.match(/confirm#([a-f0-9]{64})/)[1]

  await t.test('a pending request is not an active subscription; repeated signups and links are safe', async () => {
    assert.deepEqual(await send()({ email: ' READER@example.test ' }), [202, 'check_email'])
    assert.deepEqual(await send()({ email }), [202, 'check_email'])
    assert.equal(calls.length, 1)
    assert.equal(calls[0].body.to[0], email)
    assert.ok(calls[0].body.text.includes(origin + '/newsletter/confirm#'))
    const token = latest()
    const [pending] = await query('select digest,source_hash from gh_reader.pending')
    assert.notEqual(pending.digest, token)
    assert.equal(pending.source_hash.length, 64)
    assert.equal((await query('select * from public.newsletter_subscribers where email=$1', [email])).length, 0)
    const results = await Promise.all([confirm(token), confirm(token)])
    assert.deepEqual(results.map(r => r[0]).sort(), [200, 410])
    assert.equal(calls.filter(c => c.path === '/events/send').length, 1)
    assert.equal(calls.find(c => c.path === '/contacts').body.segments[0].id, segment)
    assert.equal(calls.at(-1).body.event, 'conversion_notes.confirmed')
    assert.equal((await query('select * from public.newsletter_subscribers where conversion_notes_confirmed_at is not null')).length, 1)
    assert.deepEqual(await confirm(token), [410, 'expired'])
    await send()({ email })
    assert.equal(calls.at(-1).path, '/events/send')
  })

  await t.test('local and provider opt-outs are never reactivated', async () => {
    const count = calls.length
    for (const address of ['blocked@example.test', 'bounce@example.test']) await send()({ email: address })
    assert.equal(count, calls.length)
    await send()({ email: 'blocked@provider.test' })
    assert.deepEqual(await confirm(latest()), [200, 'suppressed'])
    assert.equal(calls.length, count + 2)
    assert.equal((await query('select * from public.newsletter_subscribers')).length, 4)
  })

  await t.test('a failed verification can be resent, a failed welcome can be retried without losing legacy data', async () => {
    const address = { email: 'legacy@example.test' }
    fail = '/emails'
    assert.deepEqual(await send()(address), [503, 'retry'])
    fail = '/events/send'
    await send()(address)
    const token = latest()
    assert.deepEqual(await confirm(token), [503, 'retry'])
    const key = calls.at(-1).key
    fail = ''
    assert.deepEqual(await confirm(token), [200, 'confirmed'])
    assert.equal(calls.at(-1).key, key)
    assert.ok(calls.some(c => c.path === '/contacts/legacy/segments/' + segment))
    const [row] = await query('select * from public.newsletter_subscribers where email=$1', [address.email])
    assert.equal(row.source, 'legacy')
    assert.ok(row.conversion_notes_confirmed_at)
  })

  await t.test('different links for the same inbox cannot hold concurrent leases; old links expire', async () => {
    const request = id => rpc('rpc/gh_reader_request', { body: { p_email: 'second@example.test', p_source: 'test', p_digest: id } })
    const claim = id => rpc('rpc/gh_reader_claim', { body: { p_digest: id, p_lease: crypto.randomUUID() } })
    assert.equal(await request('first'), 'send')
    await db.exec("update gh_reader.pending set created_at=now()-interval '5 minutes'")
    assert.equal(await request('second'), 'send')
    assert.equal(await claim('first'), 'second@example.test')
    assert.equal(await claim('second'), null)
    await db.exec("update gh_reader.pending set created_at=now()-interval '61 minutes',leased_until=null")
    assert.equal(await claim('second'), null)
  })
})
