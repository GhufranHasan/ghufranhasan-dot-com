import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const targets = [
  ['link-up', 'https://www.linkupbyjasmin.com/'],
  ['mentoria', 'https://www.mentoriadigitals.com/'],
  ['ghufran', 'https://ghufranhasan.com/'],
  ['webrahim', 'https://webrahim.com/'],
  ['literally', 'https://www.literallyacademy.com/'],
  ['nikolett', 'https://www.nikolettjaksa.com/'],
  ['hristo', 'https://hristobutchvarov.vercel.app/'],
  ['muneeba', 'https://leadwithmuneeba.com/'],
  ['nehal', 'https://sites.google.com/view/nehal-anees/home?authuser=0'],
  ['armish', 'https://armishmodest.com/'],
]
const output = 'test-results/public-example-review'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const results = []
for (const [id, url] of targets) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const trackers = new Set()
  const writes = new Set()
  const tracker =
    /google-analytics\.com|googletagmanager\.com|connect\.facebook\.net|facebook\.com\/tr|px\.ads\.linkedin\.com|snap\.licdn\.com|clarity\.ms|hotjar\.|analytics\.tiktok\.com|plausible\.io|usefathom\.com|\/api\/site-events|\/g\/collect|framer\.com\/analytics/
  await context.route('**/*', async (route) => {
    const request = route.request()
    const parsed = new URL(request.url())
    const safe = `${parsed.origin}${parsed.pathname}`
    if (tracker.test(request.url())) {
      trackers.add(safe)
      return route.abort()
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) {
      writes.add(safe)
      return route.abort()
    }
    if (request.resourceType() === 'media') return route.abort()
    return route.continue()
  })
  const result = { id, requestedUrl: url, checkedAt: new Date().toISOString() }
  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45_000 })
    await page.waitForTimeout(4000)
    result.url = page.url()
    result.status = response?.status()
    const headers = (await response?.allHeaders()) || {}
    result.headers = Object.fromEntries(
      [
        'strict-transport-security',
        'content-security-policy',
        'x-content-type-options',
        'x-frame-options',
        'referrer-policy',
        'permissions-policy',
        'x-robots-tag',
      ].map((name) => [name, headers[name] || null])
    )
    result.dom = await page.evaluate(() => {
      const meta = (name) =>
        document.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.content || ''
      const links = [...document.querySelectorAll('a[href]')].map((link) => ({
        label: link.textContent?.trim().replace(/\s+/g, ' ').slice(0, 85),
        href: link.getAttribute('href'),
      }))
      return {
        title: document.title,
        description: meta('description'),
        canonical: document.querySelector('link[rel="canonical"]')?.href || '',
        robots: meta('robots'),
        ogTitle: meta('og:title'),
        ogImage: meta('og:image'),
        lang: document.documentElement.lang,
        h1: [...document.querySelectorAll('h1')]
          .map((node) => node.textContent?.trim().replace(/\s+/g, ' '))
          .slice(0, 20),
        jsonLdTypes: [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(
          (node) => {
            try {
              const data = JSON.parse(node.textContent)
              return (Array.isArray(data) ? data : data['@graph'] || [data]).map(
                (item) => item['@type']
              )
            } catch {
              return ['invalid-json']
            }
          }
        ),
        privacyLinks: links
          .filter((link) => /privacy|cookie|consent/i.test(`${link.label} ${link.href}`))
          .slice(0, 12),
        actions: links
          .filter((link) =>
            /book|start|audit|review|work|price|buy|join|shop|contact|portfolio|service/i.test(
              link.label || ''
            )
          )
          .slice(0, 25),
        bodyExcerpt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 4500),
        localStorageKeys: (() => {
          try {
            return Object.keys(localStorage).slice(0, 30)
          } catch {
            return []
          }
        })(),
      }
    })
    result.preConsent = {
      trackerAttempts: [...trackers],
      blockedWriteAttempts: [...writes],
      cookieNames: (await context.cookies()).map((cookie) => cookie.name),
    }
    const reject = page
      .getByRole('button', {
        name: /^(reject all|reject|essential only|necessary only|decline|deny all|only necessary|accept necessary|use necessary cookies)$/i,
      })
      .first()
    result.visibleReject = await reject.isVisible().catch(() => false)
    if (result.visibleReject) {
      trackers.clear()
      await reject.click({ timeout: 4000 })
      await page.waitForTimeout(1200)
      result.afterReject = {
        trackerAttempts: [...trackers],
        cookieNames: (await context.cookies()).map((cookie) => cookie.name),
      }
    }
    result.cookieControls = await page
      .getByRole('button', { name: /cookie|privacy|consent|accept all|preferences|reject/i })
      .allTextContents()
    for (const path of ['/robots.txt', '/sitemap.xml']) {
      try {
        const res = await context.request.get(new URL(path, result.url).href, { timeout: 12_000 })
        const text = await res.text()
        result[path.slice(1)] = {
          status: res.status(),
          valid: path.endsWith('.txt')
            ? /user-agent:/i.test(text)
            : /<(urlset|sitemapindex)[\s>]/i.test(text),
        }
      } catch {
        result[path.slice(1)] = { status: null, valid: null }
      }
    }
    await page.screenshot({ path: `${output}/${id}.png` }).catch(() => {})
    if (id === 'armish') {
      result.fullText = await page.locator('body').innerText()
      await page.screenshot({ path: `${output}/armish-full.png`, fullPage: true }).catch(() => {})
    }
  } catch (error) {
    result.error = error.message.split('\n')[0]
  }
  results.push(result)
  await writeFile(`${output}/${id}.json`, JSON.stringify(result, null, 2))
  console.log(
    JSON.stringify({
      id,
      status: result.status,
      url: result.url,
      error: result.error,
      title: result.dom?.title,
      preConsentTrackers: result.preConsent?.trackerAttempts.length,
    })
  )
  await context.close()
}
await browser.close()
await writeFile(`${output}/summary.json`, JSON.stringify(results, null, 2))
