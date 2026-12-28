import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) =>
    route.fulfill({ status: 201, contentType: 'application/json', body: '{"accepted":true}' })
  )
  await page.route(/https:\/\/.*(googletagmanager|google-analytics)\.com\//, (route) =>
    route.abort()
  )
})
test('ten examples and sixteen criteria have current metadata and an explicitly dated conversion baseline', async ({
  page,
  request,
}) => {
  await page.goto('/linkedin-website-examples')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('10 website examples')
  await expect(page.locator('[data-technical-review]')).toHaveCount(10)
  await expect(page.locator('main table tbody tr')).toHaveCount(10)
  await expect(page.locator('main')).toContainText('July 14, 2026')
  await expect(page.locator('main')).toContainText('December 27, 2026')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://ghufranhasan.com/linkedin-website-examples'
  )
  const article = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) =>
      nodes
        .map((node) => JSON.parse(node.textContent || '{}'))
        .find((data) => data['@type'] === 'Article')
    )
  expect(article.dateModified).toBe('2026-12-27')
  expect(article.headline).toContain('10 website examples')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const modified = await page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    const entry = [...doc.getElementsByTagName('url')].find((node) => node.getElementsByTagName('loc')[0]?.textContent === 'https://ghufranhasan.com/linkedin-website-examples')
    return entry?.getElementsByTagName('lastmod')[0]?.textContent
  }, sitemap)
  expect(modified).toBe('2026-12-27')
})
test('technical disclosures work by keyboard and do not invent unavailable scores', async ({
  page,
}) => {
  await page.goto('/linkedin-website-examples')
  const cookie = page.getByRole('complementary', { name: 'Cookie consent' })
  await cookie.getByRole('button', { name: 'Essential Only', exact: true }).click()
  for (const id of ['armish', 'ghufran', 'webrahim', 'nikolett']) {
    const details = page.locator(`[data-technical-review="${id}"]`)
    const summary = details.locator('summary')
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(details).toHaveAttribute('open', '')
    if (id === 'armish') {
      await expect(details).toContainText('5/10')
      await expect(details).toContainText(
        'Interactive cookie controls, checkout and storage behaviour were not tested'
      )
    }
    if (id === 'webrahim') await expect(details).toContainText('Not verified')
    if (id === 'ghufran') await expect(details).toContainText('tested locally')
    if (id === 'nikolett') await expect(details).toContainText('Observed and clickable')
  }
  await expect(page.locator('#review-armish [role="meter"]')).toHaveCount(0)
  await expect(page.locator('main table tbody tr').last()).toContainText('Not ranked')
})
for (const width of [360, 390, 412, 820, 1440]) {
  test(`comparison and expanded evidence remain usable at ${width}px`, async ({ page }, info) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/linkedin-website-examples')
    await page
      .getByRole('complementary', { name: 'Cookie consent' })
      .getByRole('button', { name: 'Essential Only', exact: true })
      .click()
    await page.locator('main table').scrollIntoViewIfNeeded()
    expect(await page.locator('main table').evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBeTruthy()
    const tableBox = (await page.locator('main table').boundingBox())!
    for (const cell of await page.locator('main table tbody tr').first().locator(':scope > td, :scope > th').all()) {
      const bounds = (await cell.boundingBox())!
      expect(bounds.x).toBeGreaterThanOrEqual(tableBox.x - 1)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(tableBox.x + tableBox.width + 1)
    }
    await page.screenshot({ path: info.outputPath(`comparison-table-${width}.png`) })
    const armish = page.locator('[data-technical-review="armish"]')
    await armish.locator('summary').click()
    await armish.scrollIntoViewIfNeeded()
    await expect(armish).toHaveAttribute('open', '')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    )
    await page.screenshot({ path: info.outputPath(`technical-evidence-${width}.png`) })
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(
      result.violations.map((item) => ({
        id: item.id,
        targets: item.nodes.map((node) => node.target),
      }))
    ).toEqual([])
  })
}
