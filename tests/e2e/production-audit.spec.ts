import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function isolated(page: Page) {
  const attempts: string[] = []
  const receipts: unknown[] = []
  await page.route(/googletagmanager|google-analytics|doubleclick|\/api\/site-events/, route => {
    attempts.push(route.request().url())
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
  })
  await page.route('**/api/privacy/consent', route => {
    if (route.request().method() === 'GET') return route.continue()
    receipts.push(route.request().postDataJSON())
    return route.fulfill({ status: 503 })
  })
  return { attempts, receipts }
}

for (const scenario of ['header', 'browser', 'both', 'dnt', 'storage', 'offline', 'stale']) {
  test('returning grant blocked: ' + scenario, async ({ page, context, baseURL }) => {
    const { attempts, receipts } = await isolated(page)
    await context.addCookies([{ url: baseURL!, name: 'gh_consent',
      value: encodeURIComponent(JSON.stringify({ version: 1, necessary: true, analytics: true, marketing: true, updatedAt: Date.now() })) }])
    if (scenario === 'header' || scenario === 'both') await context.setExtraHTTPHeaders({ 'Sec-GPC': '1' })
    if (scenario === 'dnt') await context.setExtraHTTPHeaders({ DNT: '1' })
    if (scenario === 'offline' || scenario === 'stale') await page.route('**/api/privacy/consent', route =>
      scenario === 'offline' ? route.abort() : route.fulfill({ json: { signal: 'none', version: 'expired' } }))
    await page.addInitScript(s => {
      localStorage.setItem('gh_visitor_signal', 'old')
      sessionStorage.setItem('gh_site_session_id', 'old')
      if (s === 'browser' || s === 'both') Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })
      if (s === 'storage') Object.defineProperty(window, 'localStorage', { get() { throw new Error('Disabled') } })
    }, scenario)
    await page.goto('/free-audit')
    await page.getByRole('button', { name: 'Cookie settings' }).click()
    const panel = page.locator('#cookie-preferences')
    await expect(panel.getByRole('checkbox')).toHaveCount(2)
    for (const box of await panel.getByRole('checkbox').all()) {
      await expect(box).toBeDisabled()
      await expect(box).not.toBeChecked()
    }
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('gh_site_session_id'))).toBeNull()
    if (['header','browser','both','dnt'].includes(scenario)) {
      await expect.poll(() => receipts.length).toBe(1)
      expect(receipts[0]).toMatchObject({ action: 'withdraw', source: 'signal' })
      expect(decodeURIComponent((await context.cookies()).find(c => c.name === 'gh_consent')!.value)).toContain('"analytics":false')
    }
    await page.keyboard.press('Escape')
    await page.locator('input[type=email]').first().fill('test@example.test')
    expect(attempts).toEqual([])
  })
}

test('fresh header veto disables optional controls without a receipt', async ({ page, context }) => {
  const { attempts, receipts } = await isolated(page)
  await context.setExtraHTTPHeaders({ 'Sec-GPC': '1' })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Accept', exact: true })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Reject', exact: true })).toBeEnabled()
  expect(attempts).toEqual([])
  expect(receipts).toEqual([])
})

test('analytics-only consent starts denied and withdrawal survives receipt failure', async ({ page }) => {
  test.skip(!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, 'Requires isolated dummy tag')
  const { attempts, receipts } = await isolated(page)
  await page.goto('/free-audit')
  await page.getByRole('button', { name: 'Customize' }).click()
  expect(attempts).toEqual([])
  await page.getByRole('checkbox', { name: /^Analytics/ }).check()
  await page.getByRole('button', { name: 'Save choices' }).click()
  await expect.poll(() => attempts.some(url => url.includes('googletagmanager'))).toBe(true)
  const commands = () => page.evaluate(() => Array.from((window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer || [], item => Array.from(item)))
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
  expect((await commands()).slice(0, 2)).toEqual([['consent', 'default', denied], ['consent','update', { ...denied, analytics_storage: 'granted' }]])
  await page.getByRole('button', { name: 'Cookie settings' }).click()
  await page.getByRole('button', { name: 'Reject', exact: true }).click()
  await expect.poll(() => receipts.length).toBe(2)
  expect((await commands()).at(-1)).toEqual(['consent','update',denied])
  const count = attempts.length
  await page.reload()
  await page.getByRole('button', { name: 'Cookie settings' }).click()
  await expect(page.getByRole('checkbox', { name: /^Analytics/ })).not.toBeChecked()
  expect(attempts.length).toBe(count)
})

test('pilot uses distinct per-document nonces without replacing the enforced policy', async ({ page }) => {
  test.skip(process.env.CSP_NONCE_PILOT !== 'report-only', 'Pilot only')
  const violations: string[] = []
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/csp-reports', route => {
    violations.push(route.request().postDataJSON()['csp-report']['effective-directive'])
    return route.fulfill({ status: 204 })
  })
  const values = []
  for (let i=0; i<2; i++) {
    const response = await page.goto('/free-audit')
    const headers = response!.headers()
    const pilot = headers['content-security-policy-report-only']
    const nonce = pilot?.match(/'nonce-([^']+)'/)?.[1]
    expect(nonce).toBeTruthy()
    expect(pilot).not.toMatch(/unsafe-inline|unsafe-eval/)
    expect(headers['content-security-policy']).toBeTruthy()
    expect(headers['cache-control']).toContain('no-store')
    const nonces = await page.locator('script').evaluateAll(nodes => nodes.map(node => node.nonce))
    expect(nonces.length).toBeGreaterThan(2)
    expect([...new Set(nonces)]).toEqual([nonce])
    values.push(nonce)
  }
  expect(values[0]).not.toEqual(values[1])
  await page.goto('/free-audit?intent=audit')
  await expect(page.getByRole('button', { name: 'Customize' })).toBeVisible({ timeout: 25000 })
  expect(errors).toEqual([])
  expect(violations).toEqual([])
  expect((await page.goto('/pricing'))!.headers()['content-security-policy-report-only']).toBeUndefined()
})

test('proof requests one capture before selection and exposes accessible annotations', async ({ page }, info) => {
  const captures: string[] = []
  page.on('request', req => { if (req.url().includes('personal-rebuild-')) captures.push(req.url()) })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/proof')
  await page.locator('#website').scrollIntoViewIfNeeded()
  await page.locator('#website img').evaluate((img: HTMLImageElement) => img.decode())
  expect(captures).toHaveLength(1)
  expect(captures[0]).toContain('mobile.webp')
  await page.locator('#website').screenshot({ style: '.site-navigation {visibility: hidden !important}', path: info.outputPath('mobile.png') })
  await page.getByRole('button', { name: 'Before', exact: true }).click()
  await expect(page.getByText(/Request Free Audit · DM/)).toBeVisible()
  await page.getByRole('button', { name: 'Proposed', exact: true }).click()
  await page.getByRole('button', { name: /06.*Enquiry/ }).click()
  await expect(page.getByRole('heading', { name: 'Enquiry / Proposed' })).toBeVisible()
  for (const width of [320, 360, 390, 430, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  const scan = await new AxeBuilder({ page }).include('#website').include('#linkedin').analyze()
  expect(scan.violations.map(v => v.id)).toEqual([])
})
