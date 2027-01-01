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
test('19 examples have dated metadata, rankings and a separate archive', async ({
  page,
  request,
}) => {
  await page.goto('/linkedin-website-examples')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('19 website examples')
  await expect(page.locator('[data-technical-review]')).toHaveCount(10)
  await expect(page.locator('#comparison table').first().locator('tbody tr')).toHaveCount(19)
  await expect(page.locator('#compare tbody tr')).toHaveCount(16)
  await expect(page.locator('main')).toContainText('December 28, 2026')
  await expect(page.locator('main')).toContainText('January 1, 2027')
  await expect(page.locator('main')).toContainText('Ranking updated January 2, 2027')
  await expect(page.locator('#review-hi-five-gems')).toContainText('January 2, 2027')
  await expect(page.locator('#review-hi-five-gems')).toContainText('51–55')
  await expect(page.locator('#review-hi-five-gems')).toContainText('Mobile check')
  await expect(page.locator('#retest caption')).toContainText('December 28, 2026 to January 1, 2027')
  await expect(page.locator('#review-ghufran')).toContainText('January 1, 2027')
  await expect(page.locator('#review-jannat')).toContainText('January 1, 2027')
  await expect(page.locator('#review-jannat')).toContainText('46–50')
  await expect(page.locator('#review-jannat')).toContainText('Mobile check')
  await expect(page.locator('#review-zeesy')).toContainText('December 28, 2026')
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
  expect(article.dateModified).toBe('2027-01-02')
  expect(article.headline).toContain('19 website examples')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const modified = await page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    const entry = [...doc.getElementsByTagName('url')].find((node) => node.getElementsByTagName('loc')[0]?.textContent === 'https://ghufranhasan.com/linkedin-website-examples')
    return entry?.getElementsByTagName('lastmod')[0]?.textContent
  }, sitemap)
  expect(modified).toBe('2027-01-02')
})
test('rankings, side-by-side scores and original evidence stay connected', async ({ page }) => {
  await page.goto('/linkedin-website-examples')
  await page.getByRole('complementary', { name: 'Cookie consent' }).getByRole('button', { name: 'Reject', exact: true }).click()
  const rows = page.getByRole('table', { name: 'Website rankings' }).locator('tbody tr')
  await expect(rows.first()).toContainText('Ghufran Hasan')
  await expect(rows.first()).toContainText('8.89')
  await expect(rows.nth(3)).toContainText('Jannat Digital')
  await expect(rows.nth(3)).toContainText('8.33')
  await expect(rows.nth(10)).toContainText('Hi Five Gems')
  await expect(rows.nth(10)).toContainText('7.72')
  await page.getByRole('button', { name: 'Buyer experience', exact: true }).click()
  await expect(rows.nth(2)).toContainText('Ghufran Hasan')
  await expect(rows.nth(2)).toContainText('8.79')
  await expect(rows.nth(13)).toContainText('Hi Five Gems')
  await expect(rows.nth(13)).toContainText('7.91')
  await page.getByRole('button', { name: 'Like for like' }).click()
  await expect(rows.first()).toContainText('Zeesy')
  await expect(rows.nth(1)).toContainText('8.82')
  await expect(rows.nth(11)).toContainText('Hi Five Gems')
  await expect(rows.last()).toContainText('Unscored')
  await expect(page.locator('#compare [role=status]')).toContainText('15 shared criteria')
  await expect(page.locator('#compare [role=status]')).toContainText('Ghufran Hasan leads on 12 and Hi Five Gems leads on 2')
  await expect(page.locator('#compare tbody tr').nth(13).locator('td').last()).toHaveText('0.00')
  await expect(page.locator('#compare tbody tr').last().locator('td').last()).toHaveText('–')
  await expect(page.locator('#compare tfoot tr').last()).toContainText('+1.10')
  await page.getByLabel('Second website').selectOption('jannat')
  await expect(page.locator('#compare')).not.toContainText('leads by 1.10 points')
  await expect(page.locator('#compare [role=status]')).toContainText('Jannat Digital leads on 5')
  await expect(page.locator('#compare tbody tr').nth(14)).toContainText('+6.00')
  await expect(page.locator('#compare tbody tr').last().locator('td').last()).toHaveText('–')
  await expect(page.locator('#compare tfoot tr').nth(1)).toContainText('+0.02')
  await page.getByLabel('Second website').selectOption('convertrium')
  await expect(page.locator('#compare tfoot')).toContainText('8.75')
  await expect(page.locator('#compare')).not.toContainText('7.30 raw points')
  await page.getByLabel('Second website').selectOption('armish')
  await expect(page.locator('#compare tfoot')).toContainText('7.81')
  await page.getByLabel('First website').selectOption('hba')
  await expect(page.locator('#compare [role=status]')).toContainText('11 shared criteria')
  await page.getByRole('link', { name: 'Armish Modest evidence' }).click()
  await expect(page.locator('#review-armish')).toBeVisible()
  await expect(page.locator('#review-armish li')).toHaveCount(20)
})
test('technical disclosures work by keyboard and do not invent unavailable scores', async ({
  page,
}) => {
  await page.goto('/linkedin-website-examples')
  const cookie = page.getByRole('complementary', { name: 'Cookie consent' })
  await cookie.getByRole('button', { name: 'Reject', exact: true }).click()
  await page.getByText(/Earlier study · July/).click()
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
  await expect(page.locator('#comparison table').first().locator('tbody tr').last()).toContainText('Provisional')
})
for (const width of [360, 390, 412, 820, 1440]) {
  test(`comparison and expanded evidence remain usable at ${width}px`, async ({ page }, info) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/linkedin-website-examples')
    await page
      .getByRole('complementary', { name: 'Cookie consent' })
      .getByRole('button', { name: 'Reject', exact: true })
      .click()
    await page.locator('#retest summary').click()
    const history = page.locator('#retest tbody tr')
    await expect(history).toHaveCount(17)
    await expect(history.nth(9)).toContainText('+2.30')
    await expect(history.nth(1)).toContainText('-1.30')
    await expect(history.last()).toContainText('+0.35')
    const rankings = page.getByRole('table', { name: 'Website rankings' })
    await rankings.scrollIntoViewIfNeeded()
    expect(await page.locator('main table').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1))).toBeTruthy()
    const tableBox = (await rankings.boundingBox())!
    for (const cell of await page.locator('main table tbody tr').first().locator(':scope > td, :scope > th').all()) {
      const bounds = (await cell.boundingBox())!
      expect(bounds.x).toBeGreaterThanOrEqual(tableBox.x - 1)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(tableBox.x + tableBox.width + 1)
    }
    await page.screenshot({ path: info.outputPath(`comparison-table-${width}.png`) })
    const review = page.locator('#review-hi-five-gems')
    await rankings.locator('a[href="#review-hi-five-gems"]').click()
    await expect(review).toBeVisible()
    await expect(review).toContainText('All 12 cards')
    await expect(review.locator('li')).toHaveCount(20)
    await review.scrollIntoViewIfNeeded()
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
