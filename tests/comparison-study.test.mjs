import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { loadServerModule } from './helpers/server-module.mjs'

const snapshots = JSON.parse(
  readFileSync(new URL('../src/data/websiteTechnicalReviews.json', import.meta.url), 'utf8')
)
const technical = loadServerModule('src/data/websiteTechnicalReview.ts', {
  mocks: { '@/data/websiteTechnicalReviews.json': snapshots },
})
const study = loadServerModule('src/data/linkedinWebsiteExamples.ts', {
  mocks: { '@/data/websiteTechnicalReview': technical },
})

test('comparison has ten examples, sixteen criteria and no fabricated commerce conversion rank', () => {
  assert.equal(study.websiteExamples.length, 10)
  assert.equal(study.comparisonCriteria.length, 16)
  assert.equal(study.scoreCriteria.length, 13)
  const armish = study.websiteExamples.find((site) => site.reviewId === 'armish')
  assert.equal(armish.url, 'https://armishmodest.com/')
  assert.equal(armish.kind, 'commerce-reference')
  assert.equal(armish.scores, null)
  assert.equal(study.websiteExamples.filter((site) => site.scores).length, 9)
  assert.equal(new Set(study.websiteExamples.map((site) => site.reviewId)).size, 10)
})
test('new dated review preserves the clearly separated historic conversion baseline', () => {
  assert.equal(study.rankingUpdatedIsoDate, '2026-12-27')
  assert.equal(study.conversionBaselineDate, 'July 14, 2026')
  assert.equal(
    study.websiteExamples.find((site) => site.name === 'Ghufran Hasan').scores.overall,
    9.25
  )
  for (const site of study.websiteExamples) {
    const review = snapshots[site.reviewId]
    assert.ok(review)
    assert.equal(new URL(review.sourceUrl).hostname, new URL(site.url).hostname)
    assert.equal(review.checkedAt.slice(0, 10), study.rankingUpdatedIsoDate)
  }
})
test('SEO and header numbers reproduce the published checklist rather than arbitrary overall ratings', () => {
  for (const review of Object.values(snapshots)) {
    if (review.seoChecks)
      assert.equal(review.seoScore, Object.values(review.seoChecks).filter(Boolean).length)
    else assert.equal(review.seoScore, null)
    if (review.securityChecks)
      assert.equal(
        review.headerScore,
        Object.values(review.securityChecks).reduce((sum, value) => sum + value, 0)
      )
    else assert.equal(review.headerScore, null)
    for (const number of [review.seoScore, review.headerScore])
      assert.ok(number === null || (number >= 0 && number <= 10))
  }
})
test('browser verification is not graded as a failing homepage or silently marked compliant', () => {
  for (const key of ['webrahim', 'muneeba']) {
    assert.equal(snapshots[key].scope, 'browser-blocked')
    assert.equal(snapshots[key].seoScore, null)
    assert.equal(snapshots[key].headerScore, null)
    assert.equal(snapshots[key].cookieStatus, 'unverified')
  }
  assert.equal(snapshots.armish.scope, 'static-html')
  assert.equal(snapshots.armish.browserStatus, 403)
  assert.equal(snapshots.armish.httpStatus, 200)
  assert.equal(snapshots.armish.cookieStatus, 'unverified')
})
test('cookie evidence reports attempts, preserves the public/local distinction and publishes no cookie values', () => {
  assert.equal(snapshots.ghufran.cookieStatus, 'requests-before-choice')
  assert.match(technical.technicalNotes.ghufran, /tested locally/)
  assert.equal(snapshots.hristo.cookieStatus, 'none-observed')
  assert.equal(snapshots.nikolett.rejectControlObserved, true)
  for (const review of Object.values(snapshots)) {
    assert.ok(!('cookieValues' in review))
    assert.ok(!('cookies' in review))
    for (const host of review.trackerHosts) assert.ok(!/[/?@]/.test(host))
  }
})
