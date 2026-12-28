import assert from 'node:assert/strict'
import fs from 'node:fs'
import { after, beforeEach, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { NextRequest } from 'next/server.js'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadServerModule } from './helpers/server-module.mjs'

const catalog = loadServerModule('src/data/socialLinks.ts')
const navigation = loadServerModule('src/lib/dashboard/navigation.ts', { globals: { URLSearchParams } })
const db = await PGlite.create()
await db.exec('create role anon; create role authenticated; create role service_role bypassrls; create table public.audit_requests(id integer); insert into public.audit_requests values (42);')
const migration = fs.readFileSync(new URL('../supabase/migrations/20261226000000_add_site_social_settings.sql', import.meta.url), 'utf8')
await db.exec(migration)
after(async () => db.close())
beforeEach(async () => {
  await db.exec('reset role; delete from public.site_social_settings;')
  await db.exec(migration)
})

const freshSettings = () => structuredClone(catalog.DEFAULT_SOCIAL_SETTINGS)

async function databaseRequest(table, options = {}) {
  assert.equal(table, 'site_social_settings')
  if (options.method === 'PATCH') {
    const query = new URLSearchParams(options.query)
    return (await db.query('update public.site_social_settings set show_social_links=$1, show_more_links=$2, visibility=$3, version=$4, updated_at=$5 where id=$6 and version=$7 returning *', [options.body.show_social_links, options.body.show_more_links, options.body.visibility, options.body.version, options.body.updated_at, query.get('id').slice(3), Number(query.get('version').slice(3))])).rows
  }
  return (await db.query('select * from public.site_social_settings where id=$1', ['global'])).rows
}

function model(request = databaseRequest) {
  return loadServerModule('src/lib/supabase/socialSettings.ts', {
    globals: { URLSearchParams, Error },
    mocks: { '@/data/socialLinks': catalog, '@/lib/supabase/admin': { supabaseAdminRequest: request } },
  })
}

function route({ authenticated = true, store = model(), cacheFails = false } = {}) {
  const invalidations = []
  const api = loadServerModule('src/app/api/dashboard/settings/social/route.ts', {
    mocks: {
      '@/data/socialLinks': catalog,
      '@/lib/dashboard/auth': { isDashboardAuthenticated: async () => authenticated },
      '@/lib/supabase/socialSettings': store,
      '@/lib/security/request': loadServerModule('src/lib/security/request.ts'),
      'next/cache': {
        revalidateTag: (...args) => { if (cacheFails) throw new Error('Cache unavailable'); invalidations.push(['tag', ...args]) },
        revalidatePath: (...args) => invalidations.push(['path', ...args]),
      },
    },
  })
  return { api, invalidations }
}

const patchRequest = (body, origin = 'https://example.com') => new NextRequest('https://example.com/api/dashboard/settings/social', {
  method: 'PATCH', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body),
})

test('social settings migration is repeatable, preserves records and does not reset saved choices', async () => {
  const settings = freshSettings()
  settings.visibility.facebook = false
  await model().updateSocialSettings(settings, 1)
  await db.exec(migration)
  assert.equal((await db.query('select id from public.audit_requests')).rows[0].id, 42)
  const rows = (await db.query('select * from public.site_social_settings')).rows
  assert.equal(rows.length, 1)
  assert.equal(rows[0].visibility.facebook, false)
  assert.equal(rows[0].version, 2)
})

test('only the server role can read and update social settings; no ordinary user can modify visibility', async () => {
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`)
    await assert.rejects(db.query('select * from public.site_social_settings'), /permission denied/)
    await assert.rejects(db.query('update public.site_social_settings set show_social_links=false'), /permission denied/)
    await assert.rejects(db.query('delete from public.site_social_settings'), /permission denied/)
    await db.exec('reset role')
  }
  await db.exec('set role service_role')
  assert.equal((await db.query('select * from public.site_social_settings')).rows.length, 1)
  await db.exec('update public.site_social_settings set show_social_links=false')
  await assert.rejects(db.query('delete from public.site_social_settings'), /permission denied/)
  await db.exec('reset role')
})

test('database constraints reject non-boolean, missing, and unknown social visibility keys', async () => {
  const valid = freshSettings().visibility
  for (const visibility of [{}, [], null, { ...valid, linkedin: 'yes' }, { ...valid, github: true }]) {
    await assert.rejects(db.query('update public.site_social_settings set visibility=$1', [JSON.stringify(visibility)]), /check constraint|not-null constraint/)
  }
  await assert.rejects(db.query('insert into public.site_social_settings(id) values ($1)', ['another-site']), /check constraint/)
})

test('visibility is strict, keeps only enabled destinations, and never includes GitHub', () => {
  assert.equal(catalog.isSocialSettings(freshSettings()), true)
  assert.equal(catalog.socialLinks.some((link) => link.id === 'github'), false)
  const settings = freshSettings()
  settings.visibility.facebook = false
  assert.deepEqual(Array.from(catalog.getVisibleSocialLinks(settings, 'primary'), (link) => link.id), ['linkedin', 'instagram'])
  settings.showMoreLinks = false
  assert.equal(catalog.getVisibleSocialLinks(settings, 'more').length, 0)
  settings.showSocialLinks = false
  assert.equal(catalog.getVisibleSocialLinks(settings, 'primary').length, 0)
  assert.equal(catalog.isSocialSettings({ ...freshSettings(), secret: 'not-accepted' }), false)
  assert.equal(catalog.isSocialSettings({ ...freshSettings(), visibility: { ...freshSettings().visibility, x: 'false' } }), false)
})

test('concurrent saves use compare-and-swap so one tab cannot overwrite another', async () => {
  const a = freshSettings()
  const b = freshSettings()
  a.visibility.instagram = false
  b.visibility.linkedin = false
  const results = await Promise.all([model().updateSocialSettings(a, 1), model().updateSocialSettings(b, 1)])
  assert.equal(results.filter(Boolean).length, 1)
  assert.equal((await model().getSocialSettings()).version, 2)
})

test('admin settings reads bypass cache, public reads have a bounded shared tag cache', async () => {
  const calls = []
  const store = model(async (table, options) => { calls.push(options); return databaseRequest(table, options) })
  await store.getSocialSettings()
  await store.getPublicSocialSettings()
  assert.equal(calls[0].cache, undefined)
  assert.equal(calls[1].cache.revalidate, 300)
  assert.equal(calls[1].cache.tags[0], 'site-social-settings')
})

test('cold public cache failures hide links while a missing pre-migration table preserves the existing defaults', async () => {
  const unavailable = model(async () => { throw new Error('Connection failed') })
  assert.equal((await unavailable.getSocialSettingsState()).available, false)
  assert.equal((await unavailable.getPublicSocialSettings()).showSocialLinks, false)
  const missing = model(async () => { throw new Error('Supabase request failed (404): PGRST205') })
  assert.equal((await missing.getPublicSocialSettings()).showSocialLinks, true)
})

test('settings API denies missing sessions and cross-origin saves without reading or changing settings', async () => {
  let touched = false
  const store = { getSocialSettings: async () => { touched = true }, updateSocialSettings: async () => { touched = true } }
  const { api } = route({ authenticated: false, store })
  assert.equal((await api.GET()).status, 401)
  assert.equal((await api.PATCH(patchRequest({ settings: freshSettings(), version: 1 }))).status, 401)
  assert.equal((await api.PATCH(patchRequest({ settings: freshSettings(), version: 1 }, 'https://untrusted.example'))).status, 403)
  assert.equal(touched, false)
})

test('settings API rejects malformed, oversized, unknown and invalid settings before any update', async () => {
  let touched = false
  const { api } = route({ store: { updateSocialSettings: async () => { touched = true } } })
  for (const body of ['{', '[]', 'null', {}, { settings: freshSettings(), version: 0 }, { settings: freshSettings(), version: 1.5 }, { settings: freshSettings(), version: 1, unknown: true }, { settings: { ...freshSettings(), visibility: {} }, version: 1 }, { settings: freshSettings(), version: 1, padding: 'x'.repeat(5000) }]) {
    assert.equal((await api.PATCH(patchRequest(body))).status, 400)
  }
  assert.equal(touched, false)
})

test('successful saves persist preferences and immediately invalidate public settings and layout caches', async () => {
  const { api, invalidations } = route()
  const settings = freshSettings()
  settings.visibility.medium = false
  const response = await api.PATCH(patchRequest({ settings, version: 1 }))
  assert.equal(response.status, 200)
  assert.match(response.headers.get('cache-control'), /no-store/)
  const saved = await response.json()
  assert.equal(saved.settings.visibility.medium, false)
  assert.equal(saved.version, 2)
  assert.equal(saved.published, true)
  assert.equal((await model().getSocialSettings()).settings.visibility.medium, false)
  assert.deepEqual(JSON.parse(JSON.stringify(invalidations)), [['tag', 'site-social-settings', { expire: 0 }], ['path', '/', 'layout']])
  assert.equal((await api.PATCH(patchRequest({ settings, version: 1 }))).status, 409)
  assert.equal(invalidations.length, 2)
})

test('database and publication failures report their real state without exposing backend error details', async () => {
  const broken = route({ store: { getSocialSettings: async () => { throw new Error('PRIVATE_ERROR') }, updateSocialSettings: async () => { throw new Error('PRIVATE_ERROR') } } })
  for (const response of [await broken.api.GET(), await broken.api.PATCH(patchRequest({ settings: freshSettings(), version: 1 }))]) {
    assert.equal(response.status, 503)
    assert.equal((await response.text()).includes('PRIVATE_ERROR'), false)
  }
  const { api } = route({ cacheFails: true })
  const response = await api.PATCH(patchRequest({ settings: freshSettings(), version: 1 }))
  assert.equal(response.status, 200)
  assert.equal((await response.json()).published, false)
})

test('public server markup omits disabled primary links and the empty All Links trigger', () => {
  const SocialLinks = loadServerModule('src/components/layout/SocialLinks.tsx', { mocks: {
    '@/data/socialLinks': catalog,
    '@/components/ui/SocialIcon': () => null,
    '@/components/layout/SocialLinksModal': ({ links }) => React.createElement('button', { type: 'button' }, 'All Links', ...links.map((link) => React.createElement('span', { key: link.id }, link.label))),
  } }).default
  const settings = freshSettings()
  settings.visibility.instagram = false
  settings.showMoreLinks = false
  const html = renderToStaticMarkup(React.createElement(SocialLinks, { settings }))
  assert.equal(html.includes('instagram.com'), false)
  assert.equal(html.includes('All Links'), false)
  assert.equal(html.includes('linkedin.com'), true)
  settings.showSocialLinks = false
  assert.equal(renderToStaticMarkup(React.createElement(SocialLinks, { settings })), '')
})

test('admin view links preserve the selected period and unknown views cannot open arbitrary routes', () => {
  assert.equal(navigation.normalizeDashboardView('settings'), 'settings')
  assert.equal(navigation.normalizeDashboardView('../api/dashboard'), 'overview')
  assert.equal(navigation.normalizeDashboardView(null), 'overview')
  assert.equal(navigation.dashboardHref('settings', 90), '/dashboard?view=settings&period=90')
})

test('Supabase caching is opt-in for GET only; security requests remain no-store', async () => {
  const calls = []
  const admin = loadServerModule('src/lib/supabase/admin.ts', {
    env: { NEXT_PUBLIC_SUPABASE_URL: 'https://test-only.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test-only-key' },
    globals: { fetch: async (url, options) => { calls.push(options); return new Response('[]', { status: 200 }) } },
  })
  await admin.supabaseAdminRequest('dashboard_sessions')
  await admin.supabaseAdminRequest('site_social_settings', { cache: { revalidate: 300, tags: ['site-social-settings'] } })
  assert.equal(calls[0].cache, 'no-store')
  assert.equal(calls[0].next, undefined)
  assert.equal(calls[1].cache, 'force-cache')
  await assert.rejects(admin.supabaseAdminRequest('dashboard_sessions', { method: 'POST', cache: { revalidate: 300, tags: ['unsafe'] } }), /Only read requests/)
})
