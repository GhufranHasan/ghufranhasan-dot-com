import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, ChevronDown, ExternalLink, FileSearch, Scale } from 'lucide-react'
import { createPageMetadata, personId } from '@/lib/seo/metadata'
import SectionBadge from '@/components/ui/SectionBadge'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import WebsiteTechnicalEvidence from '@/components/resources/WebsiteTechnicalEvidence'
import {
  archivedExamples,
  comparisonCriteria,
  conversionBaselineDate,
  peerReviewDate,
  peerReviewIsoDate,
  previousGhufranScores,
  rankingUpdatedDate,
  rankingUpdatedIsoDate,
  scoreCriteria,
  technicalSnapshotDate,
} from '@/data/linkedinWebsiteExamples'
import { average, formatScore, rankWebsites } from '@/data/benchmarkScores'
import benchmark from '@/data/websiteBenchmark.json'
import BenchmarkExplorer from './BenchmarkExplorer'

const path = '/linkedin-website-examples'
const pageUrl = 'https://ghufranhasan.com' + path
const headline = `${benchmark.length} website examples: conversion, SEO, security and cookies`
const description = `Compare ${benchmark.length} websites across 16 criteria. Inspect the evidence for buyer experience, technical SEO, security headers and cookie consent.`
const scorecards = benchmark.map(({ id, name, model, url, scores }) => ({ id, name, model, url, scores }))
const rankings = rankWebsites(scorecards, 'overall')
const retest = benchmark.find(site => site.id === 'ghufran')!
const reviewDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
const retestDate = reviewDate.format(new Date(retest.reviewed ?? peerReviewIsoDate))
const scored = rankings.reduce((sum, row) => sum + row.count, 0)
const actionCount = benchmark.reduce((count, site) => count + site.actions.length, 0)
const unscoredConsent = benchmark.filter(site => site.scores[15] === null).length
const labels = comparisonCriteria.map(item => item.title)
const heading = 'font-bebas text-3xl leading-tight text-white md:text-5xl'
const summaryStyle = 'flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-4 font-semibold text-white hover:text-orange-300 focus-visible:outline-2 focus-visible:outline-orange-300'
const link = 'text-orange-300 underline underline-offset-4 hover:text-white'

export const metadata = createPageMetadata({
  title: `${benchmark.length} Websites: Conversion, SEO & Security`,
  description, path, type: 'article',
})

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline, description, url: pageUrl, mainEntityOfPage: pageUrl,
  datePublished: '2026-06-06',
  dateModified: rankingUpdatedIsoDate,
  author: { '@type': 'Person', '@id': personId, name: 'Ghufran Hasan', url: 'https://ghufranhasan.com/about' },
  publisher: { '@type': 'Person', '@id': personId, name: 'Ghufran Hasan', url: 'https://ghufranhasan.com' },
  about: ['Website conversion', 'LinkedIn-to-website funnels', 'Technical SEO', 'Response headers', 'Cookie consent'],
}

const checklists = [
  {
    key: 'seo',
    items: [
      'HTTPS response 200', 'Nonempty title', 'Meta description', 'Matching canonical',
      'One nonempty H1 and an H2', 'Open Graph title, description and image', 'Typed JSON-LD',
      'No explicit noindex or none', 'robots.txt with a wildcard group', 'Nonempty XML sitemap',
    ],
  },
  {
    key: 'headers',
    items: [
      'Direct HTTP to HTTPS redirect', 'Positive HSTS max-age', 'Enforced content security policy',
      'Script policy without bare wildcard or unsafe-eval', 'Restrictive framing policy', 'Content type nosniff',
      'Explicit referrer policy other than unsafe-url', 'Permissions policy with directives',
      'Isolating opener policy (COOP)', 'Same-site or same-origin resource policy (CORP)',
    ],
  },
] as const

function DisclosureIcon() {
  return <ChevronDown aria-hidden size={18} className="shrink-0 text-orange-300 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
}

function RetestSummary() {
  const rows = labels.map((label, i) => ({
    label, before: previousGhufranScores[i], after: retest.scores[i],
  }))
  rows.push({ label: 'Overall', before: average(previousGhufranScores)!, after: average(retest.scores) })

  return (
    <section id="retest" className="scroll-mt-24 border-t border-orange-500/20 py-14 md:py-20">
      <div className="container-custom">
        <div className="mx-auto max-w-4xl">
          <SectionBadge icon={FileSearch} className="mb-5">Ghufran Hasan · January retest</SectionBadge>
          <h2 className={heading}>A shorter path to a free review</h2>
          <p className="mt-5 leading-7 text-white/80">
            My overall score rose from 8.54 to 8.89, moving from third to first. On the 15 shared criteria I ranked second (8.82), and on buyer experience I moved from sixth to third (8.79).
          </p>
          <dl className="my-6 grid gap-5 border-y border-white/10 py-6 sm:grid-cols-3">
            {[
              ['Required indicators', '14 → 2', 'Email and LinkedIn profile only.'],
              ['Submit button position', '2,633 → 535 px', 'From the top at 390 × 844.'],
              ['Hero links before consent', '10/10 per screen', 'Five tap points on each of two links.'],
            ].map(([label, value, note]) => (
              <div key={label}>
                <dt className="text-sm text-white/75">{label}</dt>
                <dd className="mt-1 text-xl font-semibold text-orange-300">
                  {value}<span className="mt-1 block text-sm font-normal text-white/75">{note}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-sm leading-6 text-white/75">
            Both review links were reachable at 360 × 800, 390 × 844, 430 × 932 and 1440 × 900. No form was submitted. This measures access, not enquiries or membership growth. <Link className={link} href="/work">See the mobile test</Link>.
          </p>
          <details className="group mt-4">
            <summary className={summaryStyle}>All 16 scores before and after <DisclosureIcon /></summary>
            <table className="w-full table-fixed text-right text-xs text-white/85 tabular-nums sm:text-sm">
              <caption className="sr-only">Ghufran Hasan: {peerReviewDate} to {retestDate}</caption>
              <thead>
                <tr className="text-orange-300">
                  <th scope="col" className="w-[43%] py-3 text-left">Criterion</th>
                  <th scope="col">Dec 28</th><th scope="col">Jan 1</th><th scope="col">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map(({ label, before, after }) => (
                  <tr key={label} className={label === 'Overall' ? 'font-bold text-orange-300' : ''}>
                    <th scope="row" className="py-3 pr-2 text-left font-medium">{label}</th>
                    <td>{formatScore(before)}</td><td>{formatScore(after)}</td>
                    <td>{after === null ? 'Unscored' : (after > before ? '+' : '') + formatScore(after - before)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      </div>
    </section>
  )
}

function JannatJourney() {
  return (
    <div className="mb-5 border-l-2 border-orange-400 pl-4">
      <h3 className="font-semibold text-white">What could a visitor reach?</h3>
      <p className="mt-2">
        The plans, free audit and profile upgrade links each passed five tap checks at
        360 × 800, 390 × 844, 430 × 932 and 1440 × 900. All three stayed reachable without dismissing a notice.
      </p>
      <p className="mt-2">
        At 390 × 844 the audit button opened a form with first name, email and LinkedIn URL.
        The submit button started around 591 px from the top. The fields had no visible required
        flags in the markup. Validation was not tested.
      </p>
      <dl className="mt-4 divide-y divide-white/10">
        {[
          ['LinkedIn Revamp', '$297 once', 'Headline, About, banner, two revision rounds and four launch posts.'],
          ['Core Pipeline', '$1,697 / month', 'Profile, lead capture, PDF, 30 days of email and inbox replies.'],
          ['Growth Pipeline', '$2,197 / month', 'Core plus prospect research and one month of Sales Navigator.'],
          ['Full-Stack PaaS', '$2,497 / month', 'Adds lead qualification and handoff. The card did not specify an output quota.'],
        ].map(([name, price, scope]) => (
          <div key={name} className="grid gap-x-4 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium text-white">{name}</dt>
            <dd><span className="block text-orange-300">{price}</span>{scope}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-5 text-white/70">
        Published offers at the time of review. No enquiry, checkout, cancellation or refund was tested.
      </p>
    </div>
  )
}

function HiFiveGemsJourney() {
  return (
    <div className="mb-5 border-l-2 border-orange-400 pl-4">
      <h3 className="font-semibold text-white">Where did the enquiry path break?</h3>
      <p className="mt-2">
        Both hero links passed all 10 tap checks per screen at 360 × 800, 390 × 844, 430 × 932 and
        1440 × 900. The issues appeared after that first choice.
      </p>
      <dl className="mt-4 divide-y divide-white/10">
        {[
          ['Book a call', 'At 360 px the main link reached a 30-minute Calendly meeting. No date was selected.'],
          ['Choose a service', 'All 12 cards pointed to /contact-us/. At 390 px, choosing LinkedIn Branding & Ghostwriting opened a blank form. First name, last name and email were required. The submit button started at 1,081 px, below the first screen.'],
          ['Inspect work', 'The desktop and mobile case-study links opened the same reviews. Neither led to an individual project.'],
          ['Discuss a strategy', 'On desktop, the mid-page button returned the visitor to the top instead of opening contact or booking.'],
          ['Contact the agency', 'The footer’s About and Contact links left the site. On the contact page, the email and WhatsApp links used HTTP instead of opening the intended apps directly.'],
        ].map(([task, finding]) => (
          <div key={task} className="grid gap-x-4 py-3 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium text-white">{task}</dt>
            <dd>{finding}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-5 text-white/70">
        The review checked visible destinations. It did not test hidden routing, submit an enquiry or complete a booking.
      </p>
    </div>
  )
}

function SiteReview({ site }: { site: (typeof benchmark)[number] }) {
  const reviewed = site.reviewed ?? peerReviewIsoDate
  const hasMobileCheck = site.id === 'jannat' || site.id === 'hi-five-gems'
  return (
    <details className="group border-t border-orange-500/20">
      <summary className={summaryStyle}>
        <span>{site.name}<span className="mt-1 block text-sm font-normal text-white/65">{site.model}</span></span>
        <span className="ml-auto text-orange-300 tabular-nums">{formatScore(average(site.scores))}{site.id === 'hba' && ' (provisional)'}</span>
        <DisclosureIcon />
      </summary>
      <div id={'review-' + site.id} className="scroll-mt-48 pb-10 text-sm leading-6 text-white/80 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <a className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline" href={site.url} target="_blank" rel="noopener noreferrer">
            Visit {site.name} <ExternalLink aria-hidden size={15} />
          </a>
          <span>
            <time dateTime={reviewed}>{reviewDate.format(new Date(reviewed))}</time> · Audit pages {site.page}–{site.endPage ?? site.page + 1}
          </span>
        </div>
        <p className="mb-4">{site.summary}</p>
        {site.id === 'jannat' && <JannatJourney />}
        {site.id === 'hi-five-gems' && <HiFiveGemsJourney />}
        {site.id === 'ghufran' && (
          <p className="mb-4 border-l-2 border-orange-400 pl-4">
            The retest covered the <Link className={link} href={CTA.freeReview.href}>two-field review</Link> and my <Link className={link} href="/proof">personal rebuild</Link>. It did not measure client outcomes. <a className={link} href="#retest">See the before and after</a>.
          </p>
        )}
        <dl className="divide-y divide-white/10">
          {site.evidence.map(({ finding, source }, i) => (
            <div key={labels[i]} className="grid gap-2 py-4 md:grid-cols-[16rem_1fr] md:gap-8">
              <dt className="flex justify-between gap-2 font-semibold text-white">
                {String(i + 1).padStart(2, '0')} {labels[i]}
                <span className="text-orange-300 tabular-nums">{formatScore(site.scores[i])}</span>
              </dt>
              <dd>{finding}<span className="mt-1 block text-xs leading-5 text-white/65">{source}</span></dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-6 border-y border-white/10 py-6 md:grid-cols-2 md:gap-12">
          {checklists.map(({ key, items }, i) => (
            <div key={key}>
              <h3 className="font-semibold text-white">{14 + i} {labels[13 + i]} · {formatScore(site.scores[13 + i])}</h3>
              <ul className="mt-3 space-y-2 text-xs leading-5">
                {items.map((item, index) => {
                  const result = site[key][index]
                  return (
                    <li className="flex justify-between gap-3" key={item}>
                      {item}
                      <span className={result ? 'text-orange-300' : 'shrink-0 text-white/70'}>
                        {result === null ? 'Unverified' : result ? 'Met' : 'Not met'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
        <h3 className="mt-6 font-semibold text-white">16 {labels[15]} · {formatScore(site.scores[15])}</h3>
        {site.consent.map((note, i) => (
          <p key={i} className="mt-2">
            <strong>{['Before choice (' + site.seconds.toFixed(2) + 's)', 'Controls and notice', hasMobileCheck ? 'Mobile check' : 'Refusal test'][i]}:</strong> {note}
          </p>
        ))}
        <h3 className="mt-6 font-semibold text-white">Recommendations at the time of review</h3>
        {site.actions.map(action => (
          <div key={action.change} className="mt-4 border-l-2 border-orange-500/40 pl-4">
            <p className="font-medium text-orange-300">
              {action.priority} · {[action.criterion, ...('related' in action ? action.related ?? [] : [])]
                .map(number => labels[number - 1] + ' (' + formatScore(site.scores[number - 1]) + ')')
                .join(' · ')}
            </p>
            <p className="my-1">{action.change} {action.check}</p>
            <p className="text-xs leading-6 text-white/70">
              Impact: {action.impact} · Effort: {action.effort} · <a className={link} href={action.url} target="_blank" rel="noopener noreferrer">{action.url}</a>
            </p>
          </div>
        ))}
      </div>
    </details>
  )
}

export default function LinkedInWebsiteExamplesPage() {
  return (
    <>
      <JsonLd data={articleSchema} />
      <article className="pt-20">
        <header className="texture-grid neon-deep border-b border-orange-500/20 py-14 md:py-20">
          <div className="container-custom">
            <Breadcrumbs items={[
              { label: 'Home', href: '/#home' },
              { label: 'Resources', href: '/resources' },
              { label: 'Website Comparison Study', href: path },
            ]} />
            <div className="mx-auto max-w-5xl text-center">
              <SectionBadge icon={FileSearch} className="mb-5">Website comparison study</SectionBadge>
              <h1 className="font-bebas text-4xl leading-tight text-white md:text-6xl lg:text-7xl">
                {benchmark.length} website examples: <span className="text-orange-400">what earns the next click?</span>
              </h1>
              <p className="mx-auto mt-5 max-w-3xl leading-7 text-white/80 md:text-lg">
                Compare how service businesses, communities and shops explain their offer, build trust and guide a decision. See how technical SEO, security headers and cookie controls change the ranking.
              </p>
              <p className="mt-4 text-sm text-white/70">
                Ranking updated <time dateTime={rankingUpdatedIsoDate}>{rankingUpdatedDate}</time> · {rankings.filter(row => row.eligible).length} ranked · 1 provisional
                <span className="mt-1 block">
                  New: <a className={link} href="#review-hi-five-gems">Hi Five Gems</a> ranks 11th at 7.72.
                  My retest and <a className={link} href="#review-jannat">Jannat Digital</a> date to {retestDate}.
                  The other 16 retain their <time dateTime={peerReviewIsoDate}>{peerReviewDate}</time> scores.
                </span>
              </p>
              <div className="mx-auto mt-9 grid max-w-4xl divide-y divide-orange-500/20 border-y border-orange-500/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {rankings.slice(0, 3).map(site => (
                  <div key={site.id} className="grid grid-cols-[1fr_auto] items-center gap-x-2 py-4 text-left sm:block sm:px-3 sm:py-6 sm:text-center">
                    <p className="text-xs text-white/70">#{site.rank} overall · {site.id === 'ghufran' ? 'Self-assessment' : site.count + '/16 scored'}</p>
                    <p className="col-start-1 font-semibold text-white sm:mt-2">{site.name}</p>
                    <p className="col-start-2 row-span-2 row-start-1 text-2xl font-semibold text-orange-300 tabular-nums sm:mt-2 sm:text-3xl">
                      {formatScore(site.score)} <span className="text-sm text-white/65">/ 10</span>
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm leading-6 text-white/80">
                My site scored 8.89 across all 16 criteria. On the 15 shared checks, Zeesy leads 8.84 to 8.82.{' '}
                <a href="#retest" className={link}>What changed?</a>
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <a href="#comparison" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-400 px-5 font-bold text-background hover:shadow-glow">
                  See the rankings <ArrowRight aria-hidden size={17} />
                </a>
                <a href="#compare" className="inline-flex min-h-12 items-center rounded-lg border border-orange-500/50 px-5 font-semibold text-white hover:bg-orange-500/10">
                  Compare two sites
                </a>
              </div>
            </div>
          </div>
        </header>

        <section id="comparison" className="texture-band neon-deep scroll-mt-20 py-14 md:py-20">
          <div className="container-custom">
            <div className="mx-auto max-w-4xl">
              <h2 className={heading}>Website rankings</h2>
              <p className="my-5 leading-7 text-white/80">
                The audit scored {scored} of {benchmark.length * labels.length} checks. The other {benchmark.length * labels.length - scored} were unverified and carry no weight. <a className={link} href="#method">How scoring works</a>
              </p>
              <BenchmarkExplorer sites={scorecards} criteria={labels} />
            </div>
          </div>
        </section>

        <RetestSummary />
        <section className="texture-dots neon-purple py-14 md:py-20">
          <div className="container-custom">
            <div className="mx-auto max-w-4xl">
              <SectionBadge icon={Scale} className="mb-5">Competitive gaps</SectionBadge>
              <h2 className={heading}>Clear prices and strong proof rarely appeared together</h2>
              <p className="mt-5 leading-7 text-white/80">
                None of the 12 service businesses scored at least 8.50 for both pricing clarity and proof depth. At 8.00, two qualified: Shahmeer Design and my site. A buyer needs to know what the work costs and see what changed for someone like them.
              </p>
              <dl className="mt-6 divide-y divide-white/10">
                {[
                  ['Price and scope', 'Jannat Digital’s $297 profile upgrade includes rewritten profile sections and a banner. My $300 audit diagnoses the path from LinkedIn to a website. Similar fees buy different work.'],
                  ['Proof and outcomes', 'Hi Five Gems scored 8.20 for social proof but 5.80 for proof depth. Visitors could read reviews but could not open a project. My personal rebuild shows how I work, but it cannot establish results for another business.'],
                  ['Enquiry flow', 'Hi Five Gems linked its SaaS guide to relevant services, but the contact form did not show which service the visitor chose. Carry that choice into the form and let the buyer change it.'],
                  ['Risk and effort', 'Zeesy put fit, delivery and exchange details close to the purchase. For a service, the equivalent is explaining scope and what happens after an enquiry.'],
                  ['Audience fit', 'My LinkedIn example addresses agencies. The homepage also speaks to community builders. Convertrium scored higher on audience specificity, 9.10 to 8.40.'],
                  ['Buyer experience', 'My site scored 8.79, Jannat Digital 8.77 and Convertrium 8.75. The small differences reflect editorial judgment. They do not establish which site generates more enquiries.'],
                ].map(([term, note]) => (
                  <div key={term} className="grid gap-2 py-5 md:grid-cols-[13rem_1fr]">
                    <dt className="font-semibold text-orange-300">{term}</dt>
                    <dd className="leading-7 text-white/80">{note}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="technical-checks" className="texture-grid neon-deep scroll-mt-20 py-14 md:py-20">
          <div className="container-custom">
            <div className="mx-auto max-w-4xl">
              <h2 className={heading}>Evidence and recommendations</h2>
              <p className="mb-6 mt-5 leading-7 text-white/75">
                These are dated observations, not live tests. Each review includes the buyer journey, two ten-point checklists and consent evidence. The {actionCount} recommendations include impact and effort estimates. P0 needs immediate verification, P1 is high priority and P2 is a follow-up.
              </p>
              {rankings.map(row => <SiteReview key={row.id} site={benchmark.find(site => site.id === row.id)!} />)}
            </div>
          </div>
        </section>

        <section id="method" className="texture-dots neon-purple scroll-mt-20 py-14 md:py-20">
          <div className="container-custom">
            <div className="mx-auto max-w-4xl space-y-5 leading-7 text-white/80">
              <h2 className={heading}>How the 16 criteria were scored</h2>
              <p>
                Source: <cite>Website Benchmark, {benchmark.length} Sites</cite>, {peerReviewDate}, updated {rankingUpdatedDate}. See pages 2–5 (method), 6–39 (evidence), 40–44 (gaps and priorities), 45 (my retest), 46–50 (Jannat Digital) and 51–55 (Hi Five Gems).
                I’m <Link className={link} href="/about">Ghufran Hasan</Link>. My website is included as a self-assessment, not independent validation. The scores describe public evidence, not measured sales or conversion rates.
              </p>
              <p>
                Add the verified scores, divide by the number scored, then round half up to two decimal places. Each scored item has equal weight. For my site, 142.30 ÷ 16 = 8.89. Sites need all of criteria 01–15 for a rank. Equal displayed averages share a rank.
              </p>
              <details className="group border-y border-white/15">
                <summary className={summaryStyle}>01–13 · Buyer experience <DisclosureIcon /></summary>
                <p>Editorial judgments reflect the buying task: product details for a shop, member terms for a community, or inspectable work for a service.</p>
                <ol className="my-5 grid gap-4 text-sm leading-6 sm:grid-cols-2">
                  {comparisonCriteria.slice(0, 13).map((item, i) => (
                    <li key={item.title}>
                      <strong className="block text-orange-300">{String(i + 1).padStart(2, '0')} {item.title}</strong>
                      {item.description}
                    </li>
                  ))}
                </ol>
              </details>
              <p><strong className="text-white">14 · Technical SEO.</strong> One point per HTML or discovery check in the site review. Raw HTML can include hidden headings. This is not a search-ranking prediction.</p>
              <p><strong className="text-white">15 · Security headers.</strong> One point per observed response policy check. Coverage does not establish policy effectiveness. This is not a backend security audit.</p>
              <p><strong className="text-white">16 · Consent behaviour.</strong> The review used fresh desktop Chromium sessions at 1440 × 900. Refusal was tested separately on my site, Literally Academy and Nikolett Jaksa. The other {unscoredConsent} were unscored.</p>
              <p>
                The test awarded four points for no listed collection attempt before a choice, two for direct refusal, two for an available notice and two for no listed attempt in the 11 seconds after refusal. Requests can be queued or signal consent. The results do not establish legal compliance.
              </p>
              <details className="group border-y border-white/15">
                <summary className={summaryStyle}>Earlier study · July and December 2026 <DisclosureIcon /></summary>
                <p className="mb-4 text-sm leading-6">
                  These {conversionBaselineDate} editorial ratings and <time dateTime={technicalSnapshotDate}>December 27, 2026</time> public snapshots used different criteria. They are not part of the current averages.
                </p>
                {archivedExamples.map(site => (
                  <div key={site.reviewId} className="py-3">
                    <h3 className="mb-2 font-semibold text-orange-300">{site.name}</h3>
                    <p className="text-sm">{site.lesson}</p>
                    {site.scores && (
                      <details className="mb-3">
                        <summary className="cursor-pointer py-3 text-sm">July conversion scores · {formatScore(site.scores.overall)} / 10</summary>
                        <dl className="grid gap-x-6 text-sm sm:grid-cols-2">
                          {scoreCriteria.map(item => (
                            <div key={item.key} className="flex justify-between gap-2">
                              <dt>{item.label}</dt><dd>{formatScore(site.scores![item.key])}</dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    )}
                    <WebsiteTechnicalEvidence reviewId={site.reviewId} />
                  </div>
                ))}
              </details>
              <div className="pt-6">
                <h2 className={heading}>Where might your visitors hesitate?</h2>
                <p className="mt-4">Get an email with one point of friction and one fix to try. No call required.</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Link href={CTA.freeReview.href} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-400 px-5 font-bold text-background hover:shadow-glow">
                    {CTA.freeReview.label} <ArrowRight aria-hidden size={17} />
                  </Link>
                  <Link className={link} href="/linkedin-website-funnel">Explore the conversion sprint</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </article>
    </>
  )
}
