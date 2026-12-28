import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'

const folder = 'test-results/public-example-review'
const results = JSON.parse(await readFile(`${folder}/summary.json`, 'utf8'))
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.goto('about:blank')
const html = await readFile(`${folder}/armish-static.html`, 'utf8')
const armish = results.find((item) => item.id === 'armish')
armish.static = await page.evaluate((html) => {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const meta = (key) =>
    doc.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.content || ''
  const h1 = [...doc.querySelectorAll('h1')].map((node) => node.textContent.trim())
  const privacyLinks = [...doc.querySelectorAll('a[href]')]
    .filter((node) => /privacy/i.test(`${node.textContent} ${node.getAttribute('href')}`))
    .map((node) => ({ label: node.textContent.trim(), href: node.getAttribute('href') }))
  const jsonLdTypes = [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(
    (node) => {
      try {
        const data = JSON.parse(node.textContent)
        return (Array.isArray(data) ? data : data['@graph'] || [data]).map((item) => item['@type'])
      } catch {
        return ['invalid-json']
      }
    }
  )
  return {
    title: doc.title,
    description: meta('description'),
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    robots: meta('robots'),
    ogTitle: meta('og:title'),
    ogImage: meta('og:image'),
    lang: doc.documentElement.lang,
    h1,
    privacyLinks,
    jsonLdTypes,
  }
}, html)
await browser.close()
const staticHeaders = await readFile(`${folder}/armish-static-headers.txt`, 'utf8')
const headerNames = [
  'strict-transport-security',
  'content-security-policy',
  'x-content-type-options',
  'x-frame-options',
  'referrer-policy',
  'permissions-policy',
]
armish.staticHeaders = Object.fromEntries(
  headerNames.map((name) => [
    name,
    staticHeaders
      .split(/\r?\n/)
      .find((line) => line.toLowerCase().startsWith(`${name}:`))
      ?.slice(name.length + 1)
      .trim() || null,
  ])
)

const snapshots = {}
for (const result of results) {
  const accessible =
    result.status === 200 || (result.id === 'armish' && /^HTTP\/\S+ 200/m.test(staticHeaders))
  const dom = result.static || result.dom
  const headers = result.staticHeaders || result.headers
  const normalized = (value) => {
    try {
      const parsed = new URL(value)
      return `${parsed.origin}${parsed.pathname.replace(/\/$/, '')}`
    } catch {
      return ''
    }
  }
  const seoChecks = accessible
    ? {
        httpsResponse: true,
        title: !!dom.title,
        description: !!dom.description,
        canonical: normalized(dom.canonical) === normalized(result.requestedUrl),
        singleH1: dom.h1.length === 1,
        language: !!dom.lang,
        openGraphTitle: !!dom.ogTitle,
        openGraphImage: !!dom.ogImage,
        structuredData: dom.jsonLdTypes.length > 0 && !dom.jsonLdTypes.includes('invalid-json'),
        discoveryFiles:
          result['robots.txt']?.valid === true && result['sitemap.xml']?.valid === true,
      }
    : null
  const securityChecks = accessible
    ? {
        https: 2,
        hsts: /max-age=[1-9]\d*/i.test(headers['strict-transport-security'] || '') ? 2 : 0,
        contentPolicy: /(?:default-src|script-src|object-src)\s/i.test(
          headers['content-security-policy'] || ''
        )
          ? 2
          : 0,
        framing:
          /(?:DENY|SAMEORIGIN)/i.test(headers['x-frame-options'] || '') ||
          /frame-ancestors (?!\*;|\*$)/i.test(headers['content-security-policy'] || '')
            ? 1
            : 0,
        noSniff: /nosniff/i.test(headers['x-content-type-options'] || '') ? 1 : 0,
        referrerPolicy: !!headers['referrer-policy'] ? 1 : 0,
        permissionsPolicy: !!headers['permissions-policy'] ? 1 : 0,
      }
    : null
  const pre = result.preConsent || {
    trackerAttempts: [],
    blockedWriteAttempts: [],
    cookieNames: [],
  }
  const additionalTracking = pre.blockedWriteAttempts.filter((request) =>
    /census\/render-batch|t\.whop\.tw\/conversions|events\.framer\.com|callix|pixel\/track|analytics\.google|doubleclick|google\.com\/(rmkt|ccm)|naLogImpressions|play\.google\.com\/log/.test(
      request
    )
  )
  const attempts = [...new Set([...pre.trackerAttempts, ...additionalTracking])]
  const cookieStatus =
    result.status !== 200
      ? 'unverified'
      : attempts.length
        ? 'requests-before-choice'
        : 'none-observed'
  snapshots[result.id] = {
    checkedAt: result.checkedAt,
    sourceUrl: result.requestedUrl,
    scope:
      result.id === 'armish'
        ? 'static-html'
        : result.status === 200
          ? 'browser-homepage'
          : 'browser-blocked',
    httpStatus: result.id === 'armish' && accessible ? 200 : result.status || null,
    browserStatus: result.status || null,
    seoScore: seoChecks ? Object.values(seoChecks).filter(Boolean).length : null,
    headerScore: securityChecks
      ? Object.values(securityChecks).reduce((sum, score) => sum + score, 0)
      : null,
    seoChecks,
    securityChecks,
    cookieStatus,
    trackerHosts: [...new Set(attempts.map((value) => new URL(value).hostname))],
    trackerAttemptCount: attempts.length,
    rejectControlObserved: result.visibleReject === true,
    privacyNoticeObserved: !!dom?.privacyLinks?.some(
      (link) =>
        /privacy/i.test(`${link.label} ${link.href}`) &&
        !String(link.href).includes('cookieyes.com/product')
    ),
    cookieNames: result.status === 200 ? pre.cookieNames : [],
    discovery: {
      robots: result['robots.txt']?.valid ?? null,
      sitemap: result['sitemap.xml']?.valid ?? null,
    },
  }
  console.log(
    JSON.stringify({
      id: result.id,
      seo: snapshots[result.id].seoScore,
      headers: snapshots[result.id].headerScore,
      cookieStatus,
      reject: snapshots[result.id].rejectControlObserved,
      staticTitle: result.static?.title,
      h1Count: dom?.h1?.length,
    })
  )
}
await writeFile(`${folder}/armish-static-summary.json`, JSON.stringify(armish.static, null, 2))
await writeFile('src/data/websiteTechnicalReviews.json', JSON.stringify(snapshots, null, 2) + '\n')
