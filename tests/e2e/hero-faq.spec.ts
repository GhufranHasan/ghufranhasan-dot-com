import { expect, test } from '@playwright/test'
import { faqs, homepageFaqs } from '../../src/data/faqs'

const examples = [
  [
    'Graphic Designer',
    'I design brand identities for B2B software launches.',
    'Give your pitch deck, launch page and sales proposal one recognisable look.',
  ],
  [
    'Ghostwriter',
    'I ghostwrite LinkedIn posts from B2B founders’ voice notes.',
    'Would your team recognise your voice? Listen to the note, then read the post.',
  ],
  [
    'Content Writer',
    'I turn customer interviews into case studies for SaaS sales teams.',
    'Give your sales team a story to send when a buyer asks, “Will this work for us?”',
  ],
  [
    'Marketing Specialist',
    'LinkedIn ads for cybersecurity firms that want meetings with IT directors.',
    'See the ad and booking page that invite IT directors to a security assessment.',
  ],
  [
    'Web Developer',
    'I build Next.js websites for agencies that need better project briefs.',
    'Know the scope, budget and deadline before your first client call.',
  ],
  [
    'Mobile Developer',
    'I build mobile apps for field crews who work beyond network coverage.',
    'Log a repair without a signal. Sync the job when you’re back online.',
  ],
  [
    'Video Editor',
    'I edit B2B podcast interviews into short LinkedIn videos.',
    'Watch the raw interview, then see the 30-second cut that opens with your best line.',
  ],
  [
    'Copywriter',
    'I write landing pages for SaaS teams launching new features.',
    'See how a list of features becomes a reason to start a free trial.',
  ],
  [
    'Personal Branding Strategist',
    'I help independent consultants get known for one clear specialty.',
    'What should a client remember about you after one visit to your profile?',
  ],
  [
    'Content Creator',
    'I create video tutorials for software teams onboarding new users.',
    'Show a new user how to finish their first project in three short lessons.',
  ],
]

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) => route.fulfill({ json: {} }))
})

test('role examples stay still until played, pause, and respect a live change to reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const figure = page.locator('#visitor-path [aria-roledescription=carousel]')
  const current = figure.locator('[aria-live] > [aria-hidden=false]')
  await figure.scrollIntoViewIfNeeded()
  const initial = await current.textContent()
  await expect(figure.getByRole('button', { name: 'Play examples' })).toBeVisible()
  await page.waitForTimeout(10_200)
  await expect(current).toHaveText(initial!)
  await figure.getByRole('button', { name: 'Play examples' }).click()
  await expect(current).not.toHaveText(initial!, { timeout: 16_000 })
  await figure.getByRole('button', { name: 'Pause examples' }).click()
  await expect(figure.getByRole('button', { name: 'Play examples' })).toBeVisible()
  const paused = await current.textContent()
  await page.waitForTimeout(10_200)
  await expect(current).toHaveText(paused!)
  await figure.getByRole('button', { name: 'Play examples' }).click()
  await expect(current).not.toHaveText(paused!, { timeout: 16_000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(figure.getByRole('button', { name: 'Pause examples' })).toHaveCount(0)
})

test('About keeps its full title and uncropped portrait; desktop navigation switches cleanly at 881px', async ({ page }) => {
  test.setTimeout(150_000)
  await page.goto('/about')
  const nav = page.locator('.site-navigation')
  const toggle = nav.locator('button[aria-controls=mobile-navigation]')
  const hero = page.locator('main header')
  await expect(hero.locator('h1')).toHaveText('Ghufran Hasan - Software Engineer, Full Stack Web Developer, and Personal Branding Strategist')
  await expect(hero.locator('.hero-premium-bg > .hero-vignette')).toHaveCount(1)
  await expect(hero.locator('#lead-path li')).toHaveCount(3)
  await expect(page.locator('main')).not.toContainText(/my (own )?(Skool )?community|community access/i)
  const image = hero.getByRole('img', { name: 'Ghufran Hasan' })
  await expect(image).toHaveCSS('object-fit', 'contain')
  await expect(image).toHaveCSS('border-bottom-width', '0px')
  await expect(image).toHaveCSS('mask-image', /linear-gradient/)
  for (const width of [360, 820, 881, 1024, 1366, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await image.evaluate(async (el: HTMLImageElement) => {
      await el.decode()
      return Math.abs(el.width / el.height - el.naturalWidth / el.naturalHeight)
    })).toBeLessThan(0.01)
    if (width >= 1024) {
      const portrait = (await image.boundingBox())!
      const title = (await hero.locator('h1').boundingBox())!
      expect(portrait.y).toBeLessThan(title.y + title.height)
      expect(portrait.x + portrait.width).toBeLessThan(title.x)
    }
    if (width < 881) {
      await expect(toggle).toBeVisible()
      if (width === 360) await toggle.click()
      await expect(nav.locator('#mobile-navigation')).toBeVisible()
      continue
    }
    await expect(toggle).toBeHidden()
    await expect(nav.locator('#mobile-navigation')).toHaveCount(0)
    await expect(nav.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page')
    const bar = nav.locator('.nav-shell')
    expect(await bar.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    for (const group of await nav.locator('details').all()) {
      const trigger = group.locator('summary')
      await trigger.press('Enter')
      await expect(group.getByRole('link').first()).toBeInViewport({ ratio: 1 })
      await page.keyboard.press('Tab')
      await expect(group.getByRole('link').first()).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
      await expect(group.getByRole('link').first()).toBeHidden()
    }
  }
})

for (const width of [360, 390, 820, 1024, 1440]) {
  test(`bridge and FAQ cards fit at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 640 ? 844 : 960 })
    await page.goto('/')
    const figure = page.locator('#visitor-path [aria-roledescription=carousel]')
    const control = figure.getByRole('combobox', { name: 'Choose a profession' })
    await expect(control.locator('option')).toHaveCount(examples.length)
    await expect(page.locator('#home [aria-roledescription=carousel]')).toHaveCount(0)
    const sections = await page.locator('main > section[id]').evaluateAll((nodes) => nodes.slice(0, 4).map((node) => node.id))
    expect(sections).toEqual(['home', 'visitor-path', 'audit-examples', 'about'])
    const journey = ['LinkedIn Profile', 'Bridge Website', 'Skool Community']
    await expect(page.locator('#lead-path h3')).toHaveText(journey)
    await expect(page.locator('#about')).toContainText(
      "I'm the Software Engineer, Full Stack Next.js Web Developer, Personal Branding Strategist, Funnel Strategist."
    )
    for (const selector of ['#home', '#about', 'footer']) {
      await expect(page.locator(selector + ' > .hero-premium-bg > .hero-vignette')).toHaveCount(1)
    }
    const image = page.locator('#about img')
    await expect(image).toHaveCSS('border-radius', '0px')
    await expect(image).toHaveCSS('border-bottom-width', '0px')
    await image.scrollIntoViewIfNeeded()
    const pixels = await image.evaluate(async (node) => {
      if (!(node instanceof HTMLImageElement)) throw new Error('Missing About portrait')
      await node.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 100
      canvas.height = 80
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(node, 0, 0, 100, 80)
      return ctx.getImageData(0, 0, 100, 80).data.filter((v, i) => i % 4 === 3 && v > 128).length
    })
    expect(pixels).toBeGreaterThan(1500)
    await page.locator('#about').screenshot({ path: info.outputPath('about.png') })
    const height = (await figure.boundingBox())!.height
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.locator('#home').screenshot({ path: info.outputPath('hero.png') })
    const invitations = new Set<string>()
    for (const [i, [role, headline, hook]] of examples.entries()) {
      await control.selectOption({ label: role })
      await expect(control).toHaveValue(String(i))
      const current = figure.locator('[aria-live] > [aria-hidden=false]')
      await expect(current).toHaveAccessibleName(role + ', ' + (i + 1) + ' of 10')
      await expect(current.locator('p')).toHaveText([
        journey[0], headline, journey[1], hook, journey[2], /\S+/,
      ])
      invitations.add(await current.locator('p').last().innerText())
      expect((await figure.boundingBox())!.height).toBe(height)
      expect(await current.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
      if (role === 'Personal Branding Strategist') {
        await figure.screenshot({ path: info.outputPath('branding.png') })
      }
    }
    expect(invitations.size).toBe(examples.length)
    await page.locator('#process').evaluate((node) => node.scrollIntoView())
    await page.screenshot({ path: info.outputPath('process.png') })
    await page.locator('#about a[href="#funnels"]').click()
    const funnels = page.locator('#strategy #funnels')
    await expect(funnels).toBeInViewport()
    await expect(funnels.locator('figcaption')).toHaveText(['Project enquiries', 'Skool memberships'])
    await expect(funnels.getByRole('listitem')).toHaveCount(8)
    await expect(page.locator('a[href="#strategy"][aria-current="step"]')).toBeVisible()
    await funnels.screenshot({ path: info.outputPath('funnels.png') })
    const section = page.locator('#faqs')
    await section.evaluate((node) => node.scrollIntoView())
    await page.screenshot({ path: info.outputPath('faq.png') })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await section.locator('button').evaluateAll((nodes) => nodes.every((node) =>
      node.scrollWidth <= node.clientWidth && node.clientHeight >= 44
    ))).toBe(true)
  })
}

for (const [path, items] of [['/', homepageFaqs], ['/faq', faqs]] as const) {
  test(`FAQ keyboard filters and answer cards on ${path}`, async ({ page }) => {
    await page.goto(path)
    const section = page.locator('#faqs')
    const tabs = section.getByRole('tab')
    const questions = section.getByRole('button')
    await expect(questions).toHaveCount(items.length)
    await tabs.first().focus()
    for (const category of ['General', 'Services', 'Process']) {
      await page.keyboard.press('ArrowRight')
      const active = section.getByRole('tab', { name: category, selected: true })
      await expect(active).toBeFocused()
      await expect(questions).toHaveCount(items.filter((item) => item.category === category).length)
      const last = questions.last()
      await last.press('Space')
      await expect(last).toHaveAttribute('aria-expanded', 'true')
      const answer = page.locator('#' + await last.getAttribute('aria-controls'))
      await expect(answer).toBeVisible()
      await last.press('Enter')
      await expect(answer).toBeHidden()
      await active.focus()
    }
    await page.keyboard.press('Home')
    await expect(tabs.first()).toBeFocused()
    await expect(questions).toHaveCount(items.length)
  })
}

for (const [path, width] of [['/', 390], ['/process', 1440]] as const) {
  test(`scrolling and keyboard navigation update sprint phases on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(path)
    const rail = page.getByRole('navigation', { name: 'Sprint phases' })
    await expect(page.locator('#strategy #funnels figure')).toHaveCount(2)
    const links = rail.getByRole('link')
    await expect(links).toHaveCount(4)
    const ids = ['diagnosis', 'strategy', 'implementation', 'launch']
    for (const i of [0, 1, 2, 3, 2, 1, 0]) {
      const row = page.locator('#' + ids[i])
      await row.evaluate((el) => el.scrollIntoView())
      await expect(links.nth(i)).toHaveAttribute('aria-current', 'step')
      await expect(rail).toBeInViewport({ ratio: 1 })
      expect((await row.boundingBox())!.y).toBeGreaterThanOrEqual(await rail.evaluate((el) => el.getBoundingClientRect().bottom))
      await expect(rail.locator('svg')).toHaveCount(i)
    }
    await links.last().press('Enter')
    await expect(links.last()).toHaveAttribute('aria-current', 'step')
    await expect(page).toHaveURL(/#launch$/)
    await links.nth(1).click()
    await expect(links.nth(1)).toHaveAttribute('aria-current', 'step')
    await expect(page).toHaveURL(/#strategy$/)
  })
}
