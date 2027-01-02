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
const { average, criterionCode, rankWebsites, formatScore, scoreFor } = loadServerModule('src/data/benchmarkScores.ts')

test('the January comparison reproduces the 19-site report, ties and eligibility rule', () => {
  assert.equal(study.rankingUpdatedIsoDate, '2027-01-02')
  assert.equal(study.peerReviewIsoDate, '2026-12-28')
  assert.equal(benchmark.length, 19)
  assert.equal(new Set(benchmark.map(site => site.id)).size, 19)
  const rows = rankWebsites(benchmark, 'overall')
  assert.deepEqual(Array.from(rows, row => [row.id, row.score]), [
    ['ghufran', 9.32], ['link-up', 8.95], ['zeesy', 8.65], ['shajeel', 8.61], ['webrahim', 8.36],
    ['convertrium', 8.26], ['jannat', 8.13], ['shahmeer', 7.99], ['armish', 7.83], ['hristo', 7.77],
    ['mentoria', 7.74], ['faisal', 7.66], ['hi-five-gems', 7.53], ['nikolett', 7.41],
    ['nehal', 7.33], ['literally', 7.21], ['muneeba', 7.18], ['neha', 7.10], ['hba', null],
  ])
  assert.ok(rows.slice(0, 18).every((row, i) => row.count === 24 && row.rank === i + 1))
  assert.equal(rows.at(-1).rank, null)
  assert.equal(rows.at(-1).count, 11)
  assert.deepEqual(Array.from(rows, row => scoreFor(row, 'usability').score), [
    10, 9.44, 8.33, 9.17, 8.89, 8.61, 7.78, 7.78, 7.78, 8.06, 7.5, 8.06, 7.22, 6.67, 8.06, 7.22, 7.78, 7.5, null,
  ])
  const missing = { ...rows[0], heuristics: [...rows[0].heuristics] }
  missing.heuristics[0] = null
  assert.equal(scoreFor(missing, 'overall').score, null)
  assert.equal(scoreFor(missing, 'usability').score, null)
  assert.equal(scoreFor({ scores: rows[0].scores.slice(0, 15), heuristics: rows[0].heuristics.toSpliced(8, 1, null) }, 'overall').score, 9.32)
})

test('the original 16 still use observed values, retaining ties and a provisional HBA score', () => {
  const rows = rankWebsites(benchmark, 'original')
  assert.deepEqual(Array.from(rows, row => row.score), [
    8.98, 8.84, 8.65, 8.33, 8.27, 8.11, 8.05, 8.05, 7.88, 7.85, 7.74, 7.72, 7.59, 7.43, 7.13, 6.90, 6.86, 6.81, 7.60,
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
  // December's scores predate the peer re-audit. Do not rerank them against January data.
  const december = { scores: study.previousGhufranScores, heuristics: [] }
  assert.equal(scoreFor(december, 'original').score, 8.54)
  assert.equal(scoreFor(december, 'buyers').score, 8.35)
  assert.equal(scoreFor(december, 'common').score, 8.44)
  const priorEdition = benchmark.map(site => site === current ? { ...site, ...study.beforeRetest } : site)
  assert.equal(rankWebsites(priorEdition, 'overall')[1].id, 'ghufran')
  assert.equal(current.seconds, 28.7)
  assert.match(current.consent[2], /11 seconds/)
  assert.equal(current.reviewed, '2027-01-02')
  assert.deepEqual(current.actions.map(action => action.criterion), ['10', '11', '02'])
  assert.equal(scoreFor(study.beforeRetest, 'overall').score, 8.85)
  assert.equal(scoreFor(study.beforeRetest, 'usability').score, 8.89)
  assert.equal(average(study.beforeRetest.heuristics), 9)
  const prior = [...study.beforeRetest.scores, ...study.beforeRetest.heuristics]
  const changed = [...current.scores, ...current.heuristics].flatMap((n, i) => n !== prior[i] ? criterionCode(i) : [])
  assert.deepEqual(changed, ['01', '03', '05', '10', '11', 'H04', 'H07', 'H08'])
  assert.deepEqual(Array.from(study.beforeRetest.scores, (score, i) => Math.round(score * 100) - Math.round(study.previousGhufranScores[i] * 100)),
    [-30, -130, 70, 40, 120, 0, -30, 150, 40, 230, 90, 20, 0, 0, 0, 0])
})

test('buyer and like-for-like views show only common evidence', () => {
  const buyers = rankWebsites(benchmark, 'buyers')
  const common = rankWebsites(benchmark, 'common')
  assert.equal(buyers[2].id, 'ghufran')
  assert.equal(buyers[2].score, 8.89)
  assert.equal(buyers[3].id, 'jannat')
  assert.equal(buyers[3].score, 8.77)
  assert.equal(buyers[4].id, 'convertrium')
  assert.equal(buyers[4].score, 8.75)
  assert.equal(buyers[13].id, 'hi-five-gems')
  assert.equal(buyers[13].score, 7.91)
  assert.equal(common[1].id, 'zeesy')
  assert.equal(common[0].id, 'ghufran')
  assert.equal(common[0].score, 8.91)
  assert.equal(common[3].id, 'jannat')
  assert.equal(common[3].score, 8.33)
  assert.equal(common[11].id, 'hi-five-gems')
  assert.equal(common[11].score, 7.72)
  assert.equal(common.at(-1).score, null)
  assert.equal(buyers.at(-1).score, null)
})

test('Jannat Digital has 15 scored criteria and no assumed consent result', () => {
  const row = rankWebsites(benchmark, 'original')[3]
  assert.equal(row.id, 'jannat')
  assert.equal(row.count, 15)
  assert.deepEqual(row.scores, [9.3, 8.8, 9.2, 9.2, 8.8, 9.6, 8.6, 7.6, 9.1, 8.8, 9, 8.8, 7.2, 9, 2, null])
  const site = benchmark.find(item => item.id === 'jannat')
  assert.equal(site.page, 33)
  assert.equal(site.seconds, 39.8)
  assert.equal(site.actions[0].criterion, 'H04')
})

test('Hi Five Gems is 13th overall and the untested refusal does not lower its score', () => {
  const row = rankWebsites(benchmark, 'original')[11]
  assert.equal(row.id, 'hi-five-gems')
  assert.equal(row.count, 15)
  assert.deepEqual(row.scores, [9.1, 7.8, 9, 8.3, 7.4, 5.4, 8.2, 5.8, 8.2, 7.2, 8.7, 8.3, 9.4, 10, 3, null])
  const site = benchmark.find(item => item.id === row.id)
  assert.equal(site.reviewed, study.rankingUpdatedIsoDate)
  assert.equal(site.page, 51)
  assert.equal(site.seconds, 33.8)
  assert.equal(site.actions[0].priority, 'P0')
})

test('each new scorecard has 13 buyer notes, two ten-point checklists and consent evidence', () => {
  assert.equal(benchmark.flatMap(site => site.actions).length, 21)
  assert.equal(benchmark.flatMap(site => [...site.scores, ...site.heuristics]).filter(n => n !== null).length, 452)
  assert.equal(benchmark.filter(site => site.heuristics[8] !== null).length, 6)
  assert.equal(benchmark.filter(site => site.scores[15] !== null).length, 3)
  for (const site of benchmark) {
    assert.equal(site.scores.length, 16)
    assert.equal(site.heuristics.length, 10)
    assert.ok(site.heuristics.every(n => [null, 0, 2.5, 5, 7.5, 10].includes(n)))
    assert.equal(Boolean(site.task && site.probe && site.keyboard), site.id !== 'hba')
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
        const ratings = [...site.scores, ...site.heuristics]
        assert.ok(ratings[ratings.findIndex((_, i) => criterionCode(i) === criterion)] != null)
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
