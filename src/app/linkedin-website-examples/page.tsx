import { createPageMetadata, personId } from '@/lib/seo/metadata'
import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileSearch,
  Lightbulb,
  Link2,
  ListChecks,
  Route,
  Scale,
  ShieldCheck,
  Target,
} from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import JsonLd from '@/components/JsonLd'
import WebsiteTechnicalEvidence from '@/components/resources/WebsiteTechnicalEvidence'
import {
  comparisonCriteria,
  conversionBaselineDate,
  practicalLessons,
  rankingUpdatedDate,
  rankingUpdatedIsoDate,
  scoreCriteria,
  websiteExamples,
} from '@/data/linkedinWebsiteExamples'

const pageTitle = `${websiteExamples.length} Websites: Conversion, SEO & Security`
const pageDescription =
  'Compare nine LinkedIn-led websites and an ecommerce reference, Armish Modest, with dated conversion reviews, public SEO checks, security headers and cookie observations.'
const pageUrl = 'https://ghufranhasan.com/linkedin-website-examples'

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: '/linkedin-website-examples',
  type: 'article',
})

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: `${websiteExamples.length} website examples: conversion, SEO, security and cookies`,
  description: pageDescription,
  url: pageUrl,
  datePublished: '2026-06-06',
  dateModified: rankingUpdatedIsoDate,
  author: {
    '@type': 'Person',
    '@id': personId,
    name: 'Ghufran Hasan',
    url: 'https://ghufranhasan.com/about',
  },
  publisher: {
    '@type': 'Person',
    '@id': personId,
    name: 'Ghufran Hasan',
    url: 'https://ghufranhasan.com',
  },
  mainEntityOfPage: pageUrl,
  about: [
    'LinkedIn personal brand websites',
    'website conversion strategy',
    'LinkedIn-to-website funnels',
    'technical SEO, response headers and cookie consent',
  ],
}

function formatOverallScore(score: number) {
  return Number.isInteger(score * 10) ? score.toFixed(1) : score.toFixed(2)
}

export default function LinkedInWebsiteExamplesPage() {
  return (
    <>
      <JsonLd data={articleSchema} />

      <article className="pt-20">
        <header className="texture-grid neon-deep relative overflow-hidden border-b border-orange-500/20 py-20 md:py-28">
          <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-orange-500/70 to-transparent" />
          <div className="container-custom relative z-10">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/#home' },
                { label: 'Resources', href: '/resources' },
                { label: 'LinkedIn Website Examples', href: '/linkedin-website-examples' },
              ]}
            />
            <div className="mx-auto max-w-5xl text-center">
              <SectionBadge icon={FileSearch} className="mb-6">
                Conversion study
              </SectionBadge>
              <h1 className="text-4xl font-bebas leading-tight text-white md:text-6xl lg:text-7xl">
                {websiteExamples.length} website examples: conversion, SEO, security and cookies
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-white/72 md:text-lg">
                Nine LinkedIn-led service and community websites, plus Armish Modest as an ecommerce
                reference. Compare conversion choices with observable SEO, response headers and
                cookie behaviour.
              </p>

              <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-orange-500/20 bg-orange-500/8 p-4">
                  <p className="text-2xl font-bold text-orange-400">{websiteExamples.length}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-white/60">
                    Public websites
                  </p>
                </div>
                <div className="rounded-xl border border-orange-500/20 bg-orange-500/8 p-4">
                  <p className="text-2xl font-bold text-orange-400">{comparisonCriteria.length}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-white/60">
                    Review criteria
                  </p>
                </div>
                <div className="rounded-xl border border-orange-500/20 bg-orange-500/8 p-4">
                  <p className="text-2xl font-bold text-orange-400">1</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-white/60">
                    Practical goal
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="#comparison"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-orange-500 to-orange-600 px-6 py-3 font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glow-hover"
                >
                  See the comparison
                  <ArrowRight size={17} />
                </Link>
                <Link
                  href="/free-audit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-orange-500 px-6 py-3 font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-orange-500/10 hover:shadow-glow"
                >
                  Request Free Review
                </Link>
              </div>
              <Link
                href="#technical-checks"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-orange-300 transition-colors hover:text-orange-200"
              >
                See the new technical checks
                <ArrowRight size={16} />
              </Link>

              <p className="mt-7 rounded-full border border-orange-500/20 bg-orange-500/8 px-4 py-2 text-sm text-white/58">
                Study updated <time dateTime={rankingUpdatedIsoDate}>{rankingUpdatedDate}</time>.
                Public technical snapshots and historical conversion ratings are labelled
                separately.
              </p>
            </div>
          </div>
        </header>

        <section className="texture-dots neon-purple py-20 md:py-24">
          <div className="container-custom">
            <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
              <div>
                <SectionBadge icon={Scale} className="mb-5">
                  Methodology
                </SectionBadge>
                <h2 className="text-3xl font-bebas text-white md:text-5xl">
                  Separate conversion, technical checks and unknowns
                </h2>
                <p className="mt-5 leading-relaxed text-white/75">
                  I am{' '}
                  <Link href="/about" rel="author" className="text-orange-300 hover:underline">
                    Ghufran Hasan
                  </Link>
                  , the author. My own site is included as a self-assessment, not independent
                  validation. The nine original conversion scores date from {conversionBaselineDate}
                  ; they are preserved editorial judgments, not an average of the category marks.
                  New technical observations do not silently change those rankings.
                </p>
                <Link
                  href="/linkedin-website-funnel"
                  className="mt-4 inline-flex min-h-11 items-center text-orange-300 hover:underline"
                >
                  See the landing page sprint this research informs
                </Link>
                <p className="mt-5 leading-relaxed text-white/70">
                  The new checks used fresh desktop browser sessions, public HTML, response headers,
                  robots.txt and sitemap.xml on {rankingUpdatedDate}. Known tracker requests, all
                  POST requests and media were blocked during the browser review. No forms,
                  purchases, accounts or vulnerability scans were used. The observation window was
                  approximately four seconds; regional and delayed behaviour can differ.
                </p>
                <div className="mt-6 rounded-xl border border-orange-500/25 bg-orange-500/8 p-5">
                  <div className="flex gap-3">
                    <ShieldCheck size={20} className="mt-0.5 shrink-0 text-orange-400" />
                    <p className="text-sm leading-relaxed text-white/72">
                      SEO is a ten-check presence checklist, not a ranking forecast. Header coverage
                      totals HTTPS 2, HSTS 2, CSP source directives 2, framing 1, nosniff 1,
                      referrer policy 1 and permissions policy 1. Presence does not prove policy
                      strength or backend safety. Cookie observations are reported as facts, not a
                      compliance score. Unverified is never treated as zero or as a pass.
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-7 text-white/65">
                  Definitions:{' '}
                  <a
                    href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-300 underline"
                  >
                    Google SEO guidance
                  </a>
                  ,{' '}
                  <a
                    href="https://developer.mozilla.org/en-US/observatory/docs/faq"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-300 underline"
                  >
                    MDN header-review scope
                  </a>
                  , and{' '}
                  <a
                    href="https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-300 underline"
                  >
                    ICO cookie guidance
                  </a>
                  . A missing banner alone is not proof of a problem when optional tracking is
                  absent.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {comparisonCriteria.map((criterion, index) => (
                  <div key={criterion.title} className="glass-card border-orange-500/20 p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-400">
                        <ListChecks size={18} />
                      </span>
                      <span className="text-xs font-bold text-white/35">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="font-bold text-white">{criterion.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">
                      {criterion.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="comparison" className="texture-band neon-deep scroll-mt-24 py-20 md:py-24">
          <div className="container-custom">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <SectionBadge icon={Eye} className="mb-5">
                Comparison overview
              </SectionBadge>
              <h2 className="text-3xl font-bebas text-white md:text-5xl">
                Conversion comparison and a cross-industry reference
              </h2>
              <p className="mt-4 text-white/68">
                These are the original conversion ratings from {conversionBaselineDate}, not
                security grades. Armish Modest sells clothing rather than B2B services, so it is
                included as a reference without an invented LinkedIn-funnel rank. Expand each
                example below to read its new technical observations.
              </p>
            </div>

            <div className="xl:overflow-hidden xl:rounded-lg xl:border xl:border-orange-500/20">
              <table role="table" className="block w-full table-fixed border-separate border-spacing-0 xl:table">
                <caption className="sr-only">
                  Comparison of {websiteExamples.length} websites with separate conversion and
                  technical evidence
                </caption>
                <colgroup className="hidden xl:table-column-group">
                  <col className="xl:w-[8%]" />
                  <col className="xl:w-[17%]" />
                  <col className="xl:w-[10%]" />
                  <col className="xl:w-[22%]" />
                  <col className="xl:w-[20%]" />
                  <col className="xl:w-[23%]" />
                </colgroup>
                <thead role="rowgroup" className="sr-only xl:not-sr-only xl:table-header-group">
                  <tr role="row" className="bg-linear-to-r from-purple-900/80 to-orange-500/15">
                    <th scope="col" className="p-4 text-left text-sm font-bold text-white">
                      Rank
                    </th>
                    <th scope="col" className="p-4 text-left text-sm font-bold text-white">
                      Website
                    </th>
                    <th scope="col" className="p-4 text-left text-sm font-bold text-orange-300">
                      Score
                    </th>
                    <th scope="col" className="p-4 text-left text-sm font-bold text-white">
                      Positioning
                    </th>
                    <th scope="col" className="p-4 text-left text-sm font-bold text-white">
                      Core offer
                    </th>
                    <th scope="col" className="p-4 text-left text-sm font-bold text-orange-300">
                      Strength to inspect
                    </th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="grid gap-4 xl:table-row-group">
                  {websiteExamples.map((site, index) => (
                    <tr
                      key={site.name}
                      role="row"
                      className="block overflow-hidden rounded-lg border border-orange-500/20 bg-background-card xl:table-row xl:overflow-visible xl:rounded-none xl:border-0 xl:bg-transparent"
                    >
                      <td
                        data-label="Rank"
                        role="cell"
                        className="block border-b border-orange-500/10 p-5 before:mb-2 before:block before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-white/45 before:content-[attr(data-label)] xl:table-cell xl:border-t xl:border-orange-500/10 xl:p-4 xl:align-top xl:before:hidden"
                      >
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-sm font-bold text-white">
                          {site.scores ? index + 1 : 'Ref'}
                        </span>
                      </td>
                      <th
                        scope="row"
                        role="rowheader"
                        className="block border-b border-orange-500/15 bg-orange-500/10 p-5 text-left xl:table-cell xl:border-t xl:border-b-0 xl:border-orange-500/10 xl:bg-transparent xl:p-4 xl:align-top"
                      >
                        <span className="block text-xs font-semibold uppercase tracking-wider text-orange-300/80 xl:hidden">
                          {site.scores ? `Conversion rank ${index + 1}` : 'Ecommerce reference'}
                        </span>
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-2 font-bold text-white transition-colors hover:text-orange-300 xl:mt-0"
                        >
                          {site.name}
                          <ExternalLink size={14} />
                        </a>
                      </th>
                      <td
                        data-label="Score"
                        role="cell"
                        className="block border-t border-orange-500/10 p-5 before:mb-2 before:block before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-orange-300 before:content-[attr(data-label)] xl:table-cell xl:border-t xl:border-orange-500/10 xl:p-4 xl:align-top xl:before:hidden"
                      >
                        <span className="inline-flex rounded-lg border border-orange-500/25 bg-orange-500/10 px-3 py-2 text-sm font-bold text-orange-200">
                          {site.scores
                            ? `${formatOverallScore(site.scores.overall)}/10`
                            : 'Not ranked'}
                        </span>
                      </td>
                      <td
                        data-label="Positioning"
                        role="cell"
                        className="block p-5 before:mb-2 before:block before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-white/45 before:content-[attr(data-label)] xl:table-cell xl:border-t xl:border-orange-500/10 xl:p-4 xl:align-top xl:before:hidden"
                      >
                        <p className="text-sm leading-relaxed text-white/68">{site.positioning}</p>
                      </td>
                      <td
                        data-label="Core offer"
                        role="cell"
                        className="block border-t border-orange-500/10 p-5 before:mb-2 before:block before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-white/45 before:content-[attr(data-label)] xl:table-cell xl:border-t xl:border-orange-500/10 xl:p-4 xl:align-top xl:before:hidden"
                      >
                        <p className="text-sm leading-relaxed text-white/68">{site.offer}</p>
                      </td>
                      <td
                        data-label="Strength to inspect"
                        role="cell"
                        className="block border-t border-orange-500/15 bg-orange-500/[0.06] p-5 before:mb-2 before:block before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-orange-300 before:content-[attr(data-label)] xl:table-cell xl:border-t xl:border-l-2 xl:border-orange-500 xl:bg-orange-500/5 xl:p-4 xl:align-top xl:before:hidden"
                      >
                        <p className="text-sm leading-relaxed text-white/78">
                          {site.strongestAdvantage}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section
          id="technical-checks"
          className="texture-band neon-orange scroll-mt-28 py-20 md:py-24"
        >
          <div className="container-custom">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <SectionBadge icon={Scale} className="mb-5">
                Editorial scorecards
              </SectionBadge>
              <h2 className="text-3xl font-bebas text-white md:text-5xl">
                13 conversion criteria and 3 new technical checks
              </h2>
              <p className="mt-4 text-white/68">
                Conversion marks retain their {conversionBaselineDate} baseline. SEO, header and
                cookie snapshots were added on {rankingUpdatedDate}. They do not measure private
                analytics, client results, backend security, legal compliance or complete checkout
                behaviour.
              </p>
            </div>

            <div className="mx-auto grid max-w-7xl items-start gap-5 lg:grid-cols-2">
              {websiteExamples.map((site) => (
                <section
                  key={site.name}
                  id={`review-${site.reviewId}`}
                  className="glass-card scroll-mt-28 overflow-hidden border-orange-500/20"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-orange-500/20 bg-orange-500/8 p-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                        {site.kind === 'commerce-reference'
                          ? 'Ecommerce reference'
                          : 'Editorial conversion assessment'}
                      </p>
                      <h3 className="mt-1 text-2xl font-bebas text-white">{site.name}</h3>
                    </div>
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-orange-500/35 bg-orange-500/12">
                      <span className="text-xl font-bold text-orange-300">
                        {site.scores ? formatOverallScore(site.scores.overall) : 'N/A'}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
                        Conversion
                      </span>
                    </div>
                  </div>

                  {site.scores ? (
                    <div className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
                      {scoreCriteria.map((criterion) => {
                        const score = site.scores![criterion.key]

                        return (
                          <div key={criterion.key}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <span className="text-xs font-semibold text-white/70">
                                {criterion.label}
                              </span>
                              <span className="text-xs font-bold text-orange-300">
                                {score.toFixed(1)}
                              </span>
                            </div>
                            <div
                              className="h-1.5 overflow-hidden rounded-full bg-white/8"
                              role="meter"
                              aria-label={`${site.name} ${criterion.label} score`}
                              aria-valuemin={0}
                              aria-valuemax={10}
                              aria-valuenow={score}
                            >
                              <div
                                className="h-full rounded-full bg-linear-to-r from-orange-500 to-orange-300"
                                style={{ width: `${score * 10}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="p-5 text-sm leading-7 text-white/70">
                      An ecommerce reference, not a directly comparable LinkedIn service offer. No
                      conversion score is assigned from static HTML or a blocked browser session.
                    </p>
                  )}
                  <WebsiteTechnicalEvidence reviewId={site.reviewId} />
                </section>
              ))}
            </div>

            <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-white/55">
              Conversion scores are historical editorial judgments. Technical figures describe the
              named public checks only; a 10/10 presence score is not a security certificate or a
              promise of search visibility. A blocked browser or missing evidence is not a failing
              grade.
            </p>
          </div>
        </section>

        <section className="texture-grid neon-magenta py-20 md:py-24">
          <div className="container-custom">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <SectionBadge icon={Target} className="mb-5">
                Individual breakdowns
              </SectionBadge>
              <h2 className="text-3xl font-bebas text-white md:text-5xl">
                What each website does especially well
              </h2>
              <p className="mt-4 text-white/68">
                A balanced look at the strength, strategic opportunity, and transferable lesson from
                every example.
              </p>
            </div>

            <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-2">
              {websiteExamples.map((site, index) => (
                <section key={site.name} className="glass-card border-orange-500/20 p-6 md:p-7">
                  <div className="flex items-start justify-between gap-4 border-b border-orange-500/15 pb-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                        Example {String(index + 1).padStart(2, '0')}
                      </p>
                      <h3 className="mt-2 text-2xl font-bebas text-white">{site.name}</h3>
                      <p className="mt-1 text-sm text-white/55">{site.audience}</p>
                    </div>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${site.name}`}
                      title={`Visit ${site.name}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-500/25 bg-orange-500/10 text-orange-300 transition-colors hover:bg-orange-500/20 hover:text-white"
                    >
                      <ExternalLink size={17} />
                    </a>
                  </div>

                  <div className="divide-y divide-orange-500/15">
                    <div className="py-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                        Strongest advantage
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white/72">
                        {site.strongestAdvantage}
                      </p>
                    </div>
                    <div className="py-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                        Strategic opportunity
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white/72">
                        {site.opportunity}
                      </p>
                    </div>
                    <div className="pt-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                        Lesson to apply
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white/82">{site.lesson}</p>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className="texture-dots neon-purple py-20 md:py-24">
          <div className="container-custom">
            <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
              <div>
                <SectionBadge icon={Lightbulb} className="mb-5">
                  Lessons learned
                </SectionBadge>
                <h2 className="text-3xl font-bebas text-white md:text-5xl">
                  What founders can apply to their own website
                </h2>
                <p className="mt-5 leading-relaxed text-white/68">
                  Strong personal-brand websites do more than look polished. They help the right
                  visitor understand the promise, trust the offer, and take a relevant next step.
                </p>
              </div>
              <div className="grid gap-3">
                {practicalLessons.map((lesson) => (
                  <div
                    key={lesson}
                    className="flex items-start gap-3 rounded-xl border border-orange-500/20 bg-orange-500/6 p-4"
                  >
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-orange-400" />
                    <p className="text-sm leading-relaxed text-white/75">{lesson}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="texture-band neon-deep py-20 md:py-24">
          <div className="container-custom">
            <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div className="rounded-2xl border border-orange-500/25 bg-purple-950/45 p-7 shadow-glow md:p-8">
                <div className="flex items-center gap-3 text-orange-300">
                  <Route size={21} />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    My positioning angle
                  </span>
                </div>
                <h2 className="mt-5 text-3xl font-bebas text-white md:text-5xl">
                  LinkedIn attention should continue into an owned conversion path.
                </h2>
                <p className="mt-5 leading-relaxed text-white/70">
                  My approach focuses specifically on the bridge between LinkedIn discovery and
                  website action: keeping the promise consistent, organizing trust, clarifying the
                  offer, and guiding visitors toward one useful next step.
                </p>
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-orange-500/20 bg-orange-500/8 p-4 text-sm text-white/72">
                  <Link2 size={18} className="shrink-0 text-orange-400" />
                  LinkedIn creates attention. Your website protects and converts it.
                </div>
              </div>

              <div className="text-center lg:text-left">
                <SectionBadge icon={FileSearch} className="mb-5">
                  Apply the study
                </SectionBadge>
                <h2 className="text-3xl font-bebas text-white md:text-5xl">
                  Find the first conversion gap in your own path
                </h2>
                <p className="mt-5 max-w-xl leading-relaxed text-white/68 lg:max-w-none">
                  You do not need to copy another personal-brand website. You need to understand
                  where your LinkedIn-to-website journey loses clarity, trust, or action.
                </p>
                <Link
                  href="/free-audit"
                  className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-orange-500 to-orange-600 px-7 py-4 font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glow-hover"
                >
                  Request My Free Funnel Review
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </article>
    </>
  )
}
