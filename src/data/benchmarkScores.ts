export type Rating = number | null
export type RankingMode = 'overall' | 'original' | 'usability' | 'buyers' | 'common'

export const heuristicLabels = [
  'Status feedback', 'Familiar language', 'Control and exit', 'Consistency', 'Error prevention',
  'Recognition', 'Efficiency', 'Visual focus', 'Error recovery', 'Help and guidance',
]

export function criterionCode(index: number) {
  return index < 16 ? String(index + 1).padStart(2, '0') : 'H' + String(index - 15).padStart(2, '0')
}

export type Scorecard = {
  id: string
  name: string
  model: string
  url: string
  scores: Rating[]
  heuristics: Rating[]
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

// Consent (16) and error recovery (H09) were not observed on every ranked site.
export function scoreFor({ scores, heuristics }: Pick<Scorecard, 'scores' | 'heuristics'>, mode: RankingMode) {
  const shared = [...heuristics.slice(0, 8), heuristics[9]]
  const common = scores.slice(0, 15)
  const values = {
    overall: [...common, ...shared],
    original: scores,
    usability: shared,
    buyers: scores.slice(0, 13),
    common,
  }[mode]
  const possible = { overall: 24, original: 16, usability: 9, buyers: 13, common: 15 }[mode]
  const known = values.filter(value => value != null)
  const eligible = mode === 'original'
    ? common.length === 15 && common.every(value => value != null)
    : known.length === possible
  const score = eligible || mode === 'original' ? average(known) : null
  return { eligible, score, count: known.length, possible }
}

export function rankWebsites(sites: Scorecard[], mode: RankingMode) {
  const rows = sites.map(site => ({ ...site, ...scoreFor(site, mode) }))
  rows.sort((a, b) => Number(b.eligible) - Number(a.eligible) || (b.score ?? 0) - (a.score ?? 0))
  return rows.map(row => ({
    ...row,
    rank: row.eligible ? rows.findIndex(other => other.score === row.score) + 1 : null,
  }))
}
