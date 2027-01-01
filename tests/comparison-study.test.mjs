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

const benchmark = JSON.parse(readFileSync(new URL('../src/data/websiteBenchmark.json', import.meta.url), 'utf8'))
const { average, rankWebsites, formatScore } = loadServerModule('src/data/benchmarkScores.ts')

test('the January comparison reproduces the 19-site report, ties and eligibility rule', () => {
  assert.equal(study.rankingUpdatedIsoDate, '2027-01-02')
  assert.equal(study.peerReviewIsoDate, '2026-12-28')
  assert.equal(benchmark.length, 19)
  assert.equal(new Set(benchmark.map(site => site.id)).size, 19)
  const rows = rankWebsites(benchmark, 'overall')
  assert.deepEqual(Array.from(rows, row => row.score), [
    8.89, 8.84, 8.65, 8.33, 8.27, 8.11, 8.05, 8.05, 7.88, 7.81, 7.72, 7.61, 7.59, 7.43, 7.01, 6.90, 6.86, 6.81, 7.60,
  ])
  assert.deepEqual(Array.from(rows, row => row.rank), [1, 2, 3, 4, 5, 6, 7, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, null])
  assert.equal(rows.at(-1).id, 'hba')
  assert.equal(rows.at(-1).count, 11)
  assert.equal(rows[9].id, 'armish')
  assert.equal(rows.reduce((n, row) => n + row.count, 0), 284)
  assert.equal(average([8.12, 8.13, null]), 8.13)
  assert.equal(average([null]), null)
  assert.equal(formatScore(null), 'Unscored')
  assert.equal(formatScore(10), '10.00')
})

test('only the author was retested, with dated evidence and the original baseline preserved', () => {
  const current = benchmark.find(site => site.id === 'ghufran')
  const before = benchmark.filter(site => site === current || !site.reviewed)
    .map(site => site === current ? { ...site, scores: study.previousGhufranScores } : site)
  assert.equal(rankWebsites(before, 'overall')[2].score, 8.54)
  assert.equal(rankWebsites(before, 'buyers')[5].score, 8.35)
  assert.equal(rankWebsites(before, 'common')[2].score, 8.44)
  assert.equal(current.seconds, 42.71)
  assert.match(current.consent[2], /11\.41 seconds/)
  assert.equal(current.reviewed, '2027-01-01')
  assert.deepEqual(current.actions.map(action => action.criterion), [2, 8, 10, 1, 3, 13])
  assert.deepEqual(current.scores.map((score, i) => Math.round(score * 100) - Math.round(study.previousGhufranScores[i] * 100)),
    [-30, -130, 70, 40, 120, 0, -30, 150, 40, 230, 90, 20, 0, 0, 0, 0])
})

test('buyer and like-for-like views show only common evidence', () => {
  const buyers = rankWebsites(benchmark, 'buyers')
  const common = rankWebsites(benchmark, 'common')
  assert.equal(buyers[2].id, 'ghufran')
  assert.equal(buyers[2].score, 8.79)
  assert.equal(buyers[3].id, 'jannat')
  assert.equal(buyers[3].score, 8.77)
  assert.equal(buyers[4].id, 'convertrium')
  assert.equal(buyers[4].score, 8.75)
  assert.equal(buyers[13].id, 'hi-five-gems')
  assert.equal(buyers[13].score, 7.91)
  assert.equal(common[0].id, 'zeesy')
  assert.equal(common[1].id, 'ghufran')
  assert.equal(common[1].score, 8.82)
  assert.equal(common[3].id, 'jannat')
  assert.equal(common[3].score, 8.33)
  assert.equal(common[11].id, 'hi-five-gems')
  assert.equal(common[11].score, 7.72)
  assert.equal(common.at(-1).score, null)
  assert.equal(buyers.at(-1).score, null)
})

test('Jannat Digital has 15 scored criteria and no assumed consent result', () => {
  const row = rankWebsites(benchmark, 'overall')[3]
  assert.equal(row.id, 'jannat')
  assert.equal(row.count, 15)
  assert.deepEqual(row.scores, [9.3, 8.8, 9.2, 9.2, 8.8, 9.6, 8.6, 7.6, 9.1, 8.8, 9, 8.8, 7.2, 9, 2, null])
  const site = benchmark.find(item => item.id === 'jannat')
  assert.equal(site.page, 46)
  assert.equal(site.seconds, 53.13)
  assert.equal(site.actions.length, 6)
})

test('Hi Five Gems is 11th overall and the untested refusal does not lower its score', () => {
  const row = rankWebsites(benchmark, 'overall')[10]
  assert.equal(row.id, 'hi-five-gems')
  assert.equal(row.count, 15)
  assert.deepEqual(row.scores, [9.1, 7.8, 9, 8.3, 7.4, 5.4, 8.2, 5.8, 8.2, 7.2, 8.7, 8.3, 9.4, 10, 3, null])
  const site = benchmark.find(item => item.id === row.id)
  assert.equal(site.reviewed, study.rankingUpdatedIsoDate)
  assert.equal(site.page, 51)
  assert.equal(site.endPage, 55)
  assert.equal(site.seconds, 46.9)
  assert.equal(site.actions.length, 7)
  assert.equal(site.actions.filter(action => action.priority === 'P0').length, 2)
})

test('each new scorecard has 13 buyer notes, two ten-point checklists and consent evidence', () => {
  assert.equal(benchmark.flatMap(site => site.actions).length, 42)
  assert.equal(benchmark.filter(site => site.scores[15] !== null).length, 3)
  for (const site of benchmark) {
    assert.equal(site.scores.length, 16)
    assert.ok(site.scores.every(n => n === null || (n >= 0 && n <= 10)))
    assert.equal(site.evidence.length, 13)
    assert.ok(site.evidence.every(item => item.finding && item.source))
    assert.equal(site.consent.length, 3)
    for (const [i, items] of [site.seo, site.headers].entries()) {
      assert.equal(items.length, 10)
      assert.equal(site.scores[13 + i], items.includes(null) ? null : items.filter(Boolean).length)
    }
    for (const action of site.actions) {
      assert.equal(new URL(action.url).origin, new URL(site.url).origin)
      for (const criterion of [action.criterion, ...(action.related ?? [])]) {
        assert.ok(site.scores[criterion - 1] != null)
      }
    }
  }
})

test('archive keeps ten examples, sixteen criteria and no fabricated commerce conversion rank', () => {
  assert.equal(study.archivedExamples.length, 10)
  assert.equal(study.comparisonCriteria.length, 16)
  assert.equal(study.scoreCriteria.length, 13)
  const armish = study.archivedExamples.find((site) => site.reviewId === 'armish')
  assert.equal(armish.url, 'https://armishmodest.com/')
  assert.equal(armish.kind, 'commerce-reference')
  assert.equal(armish.scores, null)
  assert.equal(study.archivedExamples.filter((site) => site.scores).length, 9)
  assert.equal(new Set(study.archivedExamples.map((site) => site.reviewId)).size, 10)
})
test('new dated review preserves the clearly separated historic conversion baseline', () => {
  assert.equal(study.technicalSnapshotDate, '2026-12-27')
  assert.equal(study.conversionBaselineDate, 'July 14, 2026')
  assert.equal(
    study.archivedExamples.find((site) => site.name === 'Ghufran Hasan').scores.overall,
    9.25
  )
  for (const site of study.archivedExamples) {
    const review = snapshots[site.reviewId]
    assert.ok(review)
    assert.equal(new URL(review.sourceUrl).hostname, new URL(site.url).hostname)
    assert.equal(review.checkedAt.slice(0, 10), study.technicalSnapshotDate)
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
