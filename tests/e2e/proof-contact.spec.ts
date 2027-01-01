import { expect, test } from '@playwright/test'
import { contactEmail, projectBriefUrl } from '../../src/data/enquiries'
import { linkedinViews, websiteViews } from '../../src/data/personalRebuild'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', route => route.fulfill({ json: {} }))
})

test('Proof stays in the main navigation and the homepage previews link to the original galleries', async ({ page }) => {
  await page.goto('/')
  const nav = page.locator('.site-navigation')
  const proof = page.locator('#proof')
  await expect(proof).toHaveCount(1)
  await expect(proof).toContainText('not a client result')
  await expect(proof.locator('img')).toHaveCount(2)
  for (const [index, view] of [linkedinViews[0], websiteViews[1]].entries()) {
    const preview = proof.locator('figure').nth(index)
    await expect(preview.getByRole('link')).toHaveAttribute('href', index ? '/proof#website' : '/proof#linkedin')
    await expect(preview.getByRole('img')).toHaveAttribute('src', view.src)
  }
  for (const width of [360, 820, 881, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const menu = nav.locator('button[aria-controls=mobile-navigation]')
    if (width < 881) await menu.click()
    else await expect(menu).toBeHidden()
    await nav.locator('summary:visible').filter({ hasText: 'Work' }).click()
    const link = nav.getByRole('link', { name: 'Proof', exact: true })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', '/proof')
    await expect(link.locator('img, svg')).toHaveCount(0)
    await expect(link).toBeInViewport({ ratio: 1 })
    await page.keyboard.press('Escape')
    if (width < 881) await page.keyboard.press('Escape')
    expect(await nav.locator('.nav-shell').evaluate(n => n.scrollWidth <= n.clientWidth)).toBe(true)
    await proof.scrollIntoViewIfNeeded()
    const [left, right] = await proof.locator('img').evaluateAll(async images =>
      Promise.all(images.map(async img => {
        if (!(img instanceof HTMLImageElement)) throw new Error('Expected a proof screenshot')
        await img.decode()
        const { x, y, right, bottom } = img.getBoundingClientRect()
        return { x, y, right, bottom }
      }))
    )
    if (width >= 768) {
      expect(Math.abs(left.y - right.y)).toBeLessThan(2)
      expect(left.right).toBeLessThan(right.x)
    } else expect(left.bottom).toBeLessThan(right.y)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await proof.getByRole('link', { name: 'See the full rebuild' }).click()
  await expect(page).toHaveURL('/proof', { timeout: 30000 })
  await nav.locator('summary:visible').filter({ hasText: 'Work' }).click()
  await expect(nav.getByRole('link', { name: 'Proof', exact: true })).toHaveAttribute('aria-current', 'page')
  for (const target of ['website', 'linkedin']) await expect(page.locator('#' + target)).toHaveCount(1)
})

test('Contact keeps direct mail, project, Skool and review paths separate at every size', async ({ page }) => {
  await page.goto('/contact')
  const main = page.getByRole('main')
  await expect(main.locator('form')).toHaveCount(0)
  const brief = main.getByRole('link', { name: 'Send a project brief' })
  const review = main.getByRole('link', { name: 'Get my free review' })
  await expect(brief).toHaveAttribute('href', projectBriefUrl)
  await expect(review).toHaveAttribute('href', '/free-audit')
  await expect(main.getByRole('link', { name: contactEmail })).toHaveAttribute('href', 'mailto:' + contactEmail)
  await expect(main.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', /linkedin\.com\/in\/ghufranhasan/)
  await expect(main.locator('#development a').first()).toHaveAttribute('href', '/nextjs-developer#mvp-brief')
  await expect(main.locator('#development a').last()).toHaveAttribute('href', projectBriefUrl)
  await expect(main.locator('#add-ons a')).toHaveAttribute('href', 'mailto:' + contactEmail + '?subject=Conversion%20add-ons')
  for (const width of [360, 390, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(brief).toBeInViewport({ ratio: 1 })
    await expect(review).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await review.click()
  await expect(page).toHaveURL('/free-audit', { timeout: 30000 })
})

test('copy email is keyboard accessible and offers a fallback without changing the real clipboard', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(value: string) {
        if (document.body.dataset.copied) throw new Error('Permission denied')
        document.body.dataset.copied = value
      },
    } })
  })
  await page.goto('/contact')
  const copy = page.getByRole('button', { name: 'Copy email address' })
  await copy.press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-copied', contactEmail)
  await expect(page.locator('main [role=status]')).toHaveText('Email copied')
  await copy.press('Space')
  await expect(page.locator('main [role=status]')).toHaveText('Select the address to copy it')
})
