import { expect, test } from '@playwright/test'
import { reviewExamples } from '../../src/data/conversion'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/site-events', route => route.fulfill({ json: {} }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Next sample review' })).toBeVisible()
  // The server cannot know the browser's motion preference until hydration.
  await expect(page.getByRole('button', { name: 'Pause sample reviews' })).toHaveCount(0, { timeout: 45_000 })
})

test('sample reviews keep each field, comparison and measurement together', async ({ page }, info) => {
  test.setTimeout(150_000)
  await page.evaluate(() => document.fonts.ready)
  const section = page.locator('#audit-examples')
  const next = section.getByRole('button', { name: 'Next sample review' })
  const previous = section.getByRole('button', { name: 'Previous sample review' })
  const slide = section.locator('[aria-roledescription=slide][aria-hidden=false]')
  const cta = section.locator('[data-example-link]')
  await expect(cta).toHaveAttribute('href', '/free-audit')
  await expect(section).toContainText('Fictional agency')
  await expect(section).toContainText('Neither version was run with live traffic.')
  for (const width of [360, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
    const height = (await section.boundingBox())!.height
    for (const review of reviewExamples) {
      await expect(slide).toHaveAccessibleName(new RegExp(review.field))
      for (const text of [review.profile, review.before, review.beforeAction, review.after, review.afterAction, review.finding]) {
        await expect(slide).toContainText(text)
      }
      expect((await section.boundingBox())!.height).toBe(height)
      expect(await section.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      if (review.field === 'Skool communities') {
        await section.screenshot({ path: info.outputPath(`example-${width}.png`), style: 'header, nav.fixed, nextjs-portal {visibility:hidden!important}' })
      }
      await next.click()
    }
    await expect(slide).toHaveAccessibleName(/Cybersecurity/)
  }
  await previous.click()
  await expect(slide).toHaveAccessibleName(/Skool communities/)
  await previous.press('ArrowRight')
  await expect(slide).toHaveAccessibleName(/Cybersecurity/)
  const all = section.getByRole('tab', { name: 'All' })
  await all.press('ArrowLeft')
  await expect(section.getByRole('tab', { name: 'Process', selected: true })).toBeFocused()
  await expect(slide).toHaveAccessibleName(/Cybersecurity/)
  const measure = section.getByRole('button', { name: 'What would I measure?' })
  await measure.click()
  const answer = section.getByRole('region', { name: 'What would I measure?' })
  await expect(answer).toContainText(reviewExamples[0].method)
  await next.click()
  await expect(answer).toContainText(reviewExamples[1].method)
})

test('sample reviews rotate in view, pause for reading and respect reduced motion', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 390, height: 844 })
  const section = page.locator('#audit-examples')
  await page.mouse.move(1, 1)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await section.getByRole('button', { name: 'Play sample reviews' }).click()
  await page.mouse.move(1, 1)
  await expect(section.getByRole('button', { name: 'Pause sample reviews' })).toBeVisible()
  await section.evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  const slide = section.locator('[aria-roledescription=slide][aria-hidden=false]')
  await expect(slide).toHaveAccessibleName(/Brand design/, { timeout: 30_000 })
  await section.getByRole('button', { name: 'What would I measure?' }).press('Enter')
  await expect(section.getByRole('region', { name: 'What would I measure?' })).toContainText(reviewExamples[1].method)
  await expect(section.getByRole('button', { name: 'Play sample reviews' })).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(section.getByRole('button', { name: 'Play sample reviews' })).toHaveCount(0)
})
