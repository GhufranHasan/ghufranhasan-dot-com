import { expect, test } from '@playwright/test'
import { DEFAULT_SOCIAL_SETTINGS } from '../../src/data/socialLinks'

test('private social settings API denies unauthenticated and forged sessions', async ({ request, baseURL }) => {
  for (const cookie of ['', 'gh_dashboard_session=forged', '__Host-gh_dashboard_session=forged']) {
    const response = await request.get('/api/dashboard/settings/social', { headers: { Cookie: cookie } })
    expect(response.status()).toBe(401)
    expect(response.headers()['cache-control']).toMatch(/no-store/)
    const body = await response.text()
    expect(body).not.toContain('visibility')
    const update = await request.patch('/api/dashboard/settings/social', {
      headers: { Cookie: cookie, Origin: baseURL!, 'Content-Type': 'application/json' },
      data: { settings: DEFAULT_SOCIAL_SETTINGS, version: 1 },
    })
    expect(update.status()).toBe(401)
  }
})

test('foreign-origin settings changes are rejected before touching preferences', async ({ request }) => {
  const response = await request.patch('/api/dashboard/settings/social', {
    headers: { Origin: 'https://untrusted.example', 'Content-Type': 'application/json' },
    data: { settings: DEFAULT_SOCIAL_SETTINGS, version: 1 },
  })
  expect(response.status()).toBe(403)
})

test('settings deep links still require owner sign-in and never return controls to visitors', async ({ request }) => {
  const response = await request.get('/dashboard?view=settings&period=90')
  expect(response.status()).toBe(200)
  expect(response.headers()['cache-control']).toMatch(/no-store/)
  expect(response.headers()['x-robots-tag']).toContain('noindex')
  const html = await response.text()
  expect(html).toContain('Dashboard Access')
  expect(html).not.toContain('data-settings-dirty')
  expect(html).not.toContain('data-dashboard-view')
  expect(html).not.toContain('SUPABASE_SERVICE_ROLE_KEY')
})
