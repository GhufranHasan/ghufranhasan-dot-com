'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink } from 'lucide-react'
import { average, formatScore, rankWebsites, type RankingMode, type Rating, type Scorecard } from '@/data/benchmarkScores'

const views = [
  { id: 'overall', title: 'Overall', detail: 'All scored criteria. Consent counts only when refusal was tested.' },
  { id: 'buyers', title: 'Buyer experience', detail: 'Criteria 01–13 only. This view excludes technical checks and consent.' },
  { id: 'common', title: 'Like for like', detail: 'Criteria 01–15. Each ranked site has the same 15 checks, without consent.' },
] as const

type Props = { sites: Scorecard[]; criteria: string[] }

function difference(first: Rating, second: Rating) {
  if (first === null || second === null) return <span aria-label="Not comparable">–</span>
  return (first > second ? '+' : '') + formatScore(first - second)
}

export default function BenchmarkExplorer({ sites, criteria }: Props) {
  const [mode, setMode] = useState<RankingMode>('overall')
  const [leftId, setLeftId] = useState('ghufran')
  const [rightId, setRightId] = useState('hi-five-gems')
  const rankings = rankWebsites(sites, mode)
  const left = rankings.find(site => site.id === leftId)!
  const right = rankings.find(site => site.id === rightId)!
  const common = criteria.filter((_, i) => left.scores[i] !== null && right.scores[i] !== null)
  const ahead = (a: Scorecard, b: Scorecard) => a.scores.filter((value, i) => {
    const other = b.scores[i]
    return value !== null && other !== null && value > other
  }).length
  const leftWins = ahead(left, right)
  const rightWins = ahead(right, left)
  const ties = common.length - leftWins - rightWins
  const peer = leftId === 'ghufran' ? rightId : rightId === 'ghufran' ? leftId : null

  return (
    <>
      <div role="group" aria-label="Ranking basis" className="flex flex-wrap gap-1 rounded-lg border border-orange-500/20 bg-background-card p-1 sm:w-fit">
        {views.map(view => (
          <button
            key={view.id}
            type="button"
            onClick={() => setMode(view.id)}
            aria-pressed={view.id === mode}
            className="min-h-11 grow cursor-pointer rounded-md px-3 text-sm font-semibold text-white/80 transition-colors hover:bg-orange-500/10 focus-visible:outline-2 focus-visible:outline-orange-300 aria-pressed:bg-orange-400 aria-pressed:text-background sm:px-5"
          >
            {view.title}
          </button>
        ))}
      </div>
      <p className="my-4 text-sm leading-6 text-white/75" role="status">
        {views.find(view => view.id === mode)?.detail}
      </p>
      <div className="overflow-hidden rounded-lg border border-orange-500/20">
        <table className="w-full table-fixed text-sm tabular-nums" aria-label="Website rankings">
          <thead className="bg-orange-500/10 text-xs text-orange-200 sm:text-sm">
            <tr>
              <th scope="col" className="w-10 py-4 sm:w-20">Rank</th>
              <th scope="col" className="pl-2 text-left">Website</th>
              <th scope="col" className="w-16 sm:w-28">Scored</th>
              <th scope="col" className="w-16 pr-2 text-right sm:w-48 sm:pr-6">Out of 10</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rankings.map(site => (
              <tr key={site.id} className={site.id === 'ghufran' ? 'bg-orange-500/10' : 'bg-background-card/60 hover:bg-white/5'}>
                <td className="text-center font-semibold text-orange-300">
                  {site.rank ?? <span aria-label="Not ranked">–</span>}
                </td>
                <th scope="row" className="py-2 pl-2 text-left font-medium">
                  <a className="inline-flex min-h-11 max-w-full flex-col justify-center break-words text-white hover:underline" href={'#review-' + site.id}>
                    {site.name}
                    <span className="text-xs font-normal text-white/65">{site.eligible ? site.model : 'Provisional'}</span>
                  </a>
                </th>
                <td className="text-center text-xs text-white/75 sm:text-sm">{site.count}/{site.possible}</td>
                <td className="pr-2 text-right text-xs font-bold text-white sm:pr-6 sm:text-base">
                  <div className="flex items-center justify-end gap-4">
                    {site.score !== null && (
                      <span aria-hidden className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-white/10 sm:block">
                        <span className="block h-full bg-orange-400" style={{ width: site.score * 10 + '%' }} />
                      </span>
                    )}
                    {formatScore(site.score)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-6 text-white/75">
        HBA Services is not ranked. A verification screen returned HTTP 403, leaving 11 of 16 criteria scored from public text. Its 7.60 average is provisional.
      </p>

      <section id="compare" className="scroll-mt-28 pt-16 md:pt-20">
        <h2 className="font-bebas text-3xl text-white md:text-4xl">Compare two websites</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6">
          {[left, right].map((site, index) => (
            <div key={index} className="min-w-0">
              <label className="block text-sm font-medium text-orange-300">
                {index === 0 ? 'First website' : 'Second website'}
                <span className="relative mt-2 block">
                  <select
                    className="min-h-12 w-full cursor-pointer appearance-none truncate rounded-lg border border-orange-500/30 bg-background py-2 pl-2 pr-7 text-xs text-white focus-visible:outline-2 focus-visible:outline-orange-300 sm:pl-4 sm:text-base"
                    value={site.id}
                    onChange={event => (index === 0 ? setLeftId : setRightId)(event.target.value)}
                  >
                    {sites.map(option => (
                      <option key={option.id} value={option.id} disabled={option.id === (index === 0 ? right.id : left.id)}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden size={16} />
                </span>
              </label>
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-white/75 hover:text-orange-300">
                {site.name} <ExternalLink size={14} className="shrink-0" aria-hidden />
              </a>
            </div>
          ))}
        </div>
        <p role="status" className="my-4 text-sm leading-6 text-white/80">
          Across {common.length} shared criteria, {left.name} leads on {leftWins} and {right.name} leads on {rightWins}.
          {ties > 0 && ` They tie on ${ties}.`}
          {(!left.eligible || !right.eligible) && ' HBA Services has partial evidence only.'}
        </p>
        {peer === 'hi-five-gems' && (
          <p className="mb-5 border-l-2 border-orange-400 pl-4 text-sm leading-6 text-white/80">
            On the same 15 criteria, Ghufran Hasan leads by 1.10 points (8.82 vs 7.72).
            Pricing clarity and proof depth are his biggest buyer-facing advantages.
            Hi Five Gems leads on social proof and search resources. Both met all ten technical SEO checks.
            Only Ghufran had a completed consent refusal test.
          </p>
        )}
        {peer === 'jannat' && (
          <p className="mb-5 border-l-2 border-orange-400 pl-4 text-sm leading-6 text-white/80">
            Ghufran Hasan and Jannat Digital scored 8.79 and 8.77 for buyer experience. Of the 7.30 raw points
            separating them across 15 shared criteria, 7.00 came from technical SEO and security headers.
            Visual design tied at 9.00. Only Ghufran’s consent test had a scored result.
          </p>
        )}
        <table aria-label="Side-by-side scores out of 10" className="w-full table-fixed text-left text-xs text-white sm:text-sm">
          <caption className="pb-4 text-left leading-5 text-white/70">
            Gap = {left.name} minus {right.name}. A dash means one or both scores are unavailable.
          </caption>
          <thead className="border-b border-orange-500/25 text-orange-200">
            <tr>
              <th scope="col" className="w-[34%] pb-3 sm:w-[43%]">Criterion</th>
              {[left, right].map(site => (
                <th key={site.id} scope="col" className="pb-3 pl-1 text-right [overflow-wrap:anywhere]">{site.name}</th>
              ))}
              <th scope="col" className="w-[18%] pb-3 text-right sm:w-[14%]">Gap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 tabular-nums">
            {criteria.map((label, i) => (
              <tr key={label}>
                <th scope="row" className="py-3 pr-2 font-normal text-white/80">
                  <span className="mr-2 text-orange-300">{String(i + 1).padStart(2, '0')}</span>{label}
                </th>
                {[left, right].map((site, index) => {
                  const value = site.scores[i]
                  const other = (index === 0 ? right : left).scores[i]
                  const leads = value !== null && other !== null && value > other
                  return (
                    <td key={site.id} className={'text-right ' + (leads ? 'font-bold text-orange-300' : 'text-white/80')}>
                      {leads && <ArrowUp aria-label="Higher score" role="img" size={13} className="mr-1 inline" />}
                      {formatScore(value)}
                    </td>
                  )
                })}
                <td className="text-right text-white/75">{difference(left.scores[i], right.scores[i])}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-orange-500/30 tabular-nums">
            {views.map(view => {
              const [first, second] = [left, right].map(site => view.id === 'overall'
                ? average(site.scores)
                : site.eligible ? average(site.scores.slice(0, view.id === 'buyers' ? 13 : 15)) : null)
              return (
                <tr key={view.id} className={view.id === 'overall' ? 'bg-orange-500/10 font-bold text-orange-200' : 'text-white/80'}>
                  <th scope="row" className="py-3">{view.title}</th>
                  <td className="text-right">{formatScore(first)}</td>
                  <td className="text-right">{formatScore(second)}</td>
                  <td className="text-right">{difference(first, second)}</td>
                </tr>
              )
            })}
          </tfoot>
        </table>
        <p className="mt-4 text-sm leading-6 text-white/70">Unverified criteria are unscored. A higher score reflects this review, not actual conversion rates.</p>
        <div className="mt-3 flex flex-wrap gap-x-6">
          {[left, right].map(site => (
            <a key={site.id} href={'#review-' + site.id} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-orange-300 hover:underline">
              {site.name} evidence <ArrowDown aria-hidden size={15} />
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
