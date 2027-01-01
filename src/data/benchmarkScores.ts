export type Rating = number | null
export type RankingMode = 'overall' | 'buyers' | 'common'

export type Scorecard = {
  id: string
  name: string
  model: string
  url: string
  scores: Rating[]
}

export function formatScore(score: Rating) {
  return score === null ? 'Unscored' : score.toFixed(2)
}

// Average whole hundredths so a midpoint always rounds up, including exact ties.
export function average(scores: Rating[]) {
  const known = scores.filter(score => score !== null)
  if (!known.length) return null
  const total = known.reduce((sum, score) => sum + Math.round(score * 100), 0)
  return Math.round(total / known.length) / 100
}

export function rankWebsites(sites: Scorecard[], mode: RankingMode) {
  const count = { overall: 16, buyers: 13, common: 15 }[mode]
  const rows = sites.map(site => {
    const values = site.scores.slice(0, count)
    const eligible = site.scores.slice(0, 15).every(value => value !== null)
    const score = eligible || mode === 'overall' ? average(values) : null
    return { ...site, eligible, score, count: values.filter(value => value !== null).length, possible: count }
  })
  rows.sort((a, b) => Number(b.eligible) - Number(a.eligible) || (b.score ?? 0) - (a.score ?? 0))
  return rows.map(row => ({
    ...row,
    rank: row.eligible ? rows.findIndex(other => other.score === row.score) + 1 : null,
  }))
}
