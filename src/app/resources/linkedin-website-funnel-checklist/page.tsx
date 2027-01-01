import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, ClipboardCheck } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import SectionBadge from '@/components/ui/SectionBadge'
import LinkedinWebsiteFunnelChecklist from '@/components/resources/LinkedinWebsiteFunnelChecklist'
import PrintChecklistButton from '@/components/resources/PrintChecklistButton'
import { linkedinWebsiteFunnelChecklist } from '@/data/linkedinWebsiteFunnelChecklist'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'

const pageTitle = '10-Point LinkedIn-to-Website Funnel Checklist'
const path = '/resources/linkedin-website-funnel-checklist'
export const metadata = createPageMetadata({
  title: 'Free LinkedIn Funnel Checklist',
  description:
    'Check ten parts of your LinkedIn profile, website and enquiry flow. Complete all questions to see your score out of 20, then print or save the checklist.',
  path,
})

export default function LinkedinWebsiteFunnelChecklistPage() {
  return (
    <article className="funnel-checklist-page pt-20 print:pt-0">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          url: `${siteUrl}${path}`,
          dateModified: '2026-12-27',
          author: { '@id': personId },
          mainEntity: {
            '@type': 'ItemList',
            name: pageTitle,
            numberOfItems: linkedinWebsiteFunnelChecklist.length,
            itemListElement: linkedinWebsiteFunnelChecklist.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.title,
              description: item.question,
            })),
          },
        }}
      />
      <header className="texture-grid neon-deep border-b border-white/10 py-12 md:py-16 print:hidden">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Resources', href: '/resources' },
              { label: 'Funnel checklist', href: path },
            ]}
          />
          <SectionBadge icon={ClipboardCheck}>Free resource / no email gate</SectionBadge>
          <h1 className="mt-5 max-w-4xl text-4xl font-bebas leading-tight text-white md:text-6xl">
            {pageTitle}
          </h1>
          <p className="mt-5 max-w-3xl leading-8 text-white/75">
            Check whether visitors can recognise your offer and take the next step. Review your
            profile, website message, proof and enquiry path before deciding what needs attention.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a
              href="#checklist"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
            >
              Start the checklist <ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link
              href={CTA.freeReview.href}
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              {CTA.freeReview.label}
            </Link>
          </div>
          <p className="mt-5 text-sm leading-7 text-white/65">
            No signup. Answer all ten questions for the verdict. Printing an unfinished worksheet
            does not create a completed assessment.
          </p>
        </div>
      </header>
      <LinkedinWebsiteFunnelChecklist />
      <section className="texture-band neon-deep py-14 print:hidden">
        <div className="container-custom flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bebas text-white">Want a second look at your journey?</h2>
            <p className="mt-4 leading-7 text-white/70">
              The free review flags one visible obstacle and one practical next step. It is
              different from the $300 Starter Audit and the Conversion Sprint.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3">
            <Link
              href={CTA.freeReview.href}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
            >
              {CTA.freeReview.label} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/pricing#audit"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              See the $300 Starter Audit
            </Link>
          </div>
        </div>
      </section>
      <section className="texture-dots neon-purple py-12 print:hidden">
        <div className="container-custom flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bebas text-white">
              Planning a product rather than a LinkedIn funnel?
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-white/70">
              Define the user, first task, saved data, useful release and features that can wait.
            </p>
            <Link
              href="/nextjs-developer#mvp-brief"
              className="mt-4 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Use the five-prompt MVP brief
            </Link>
          </div>
          <PrintChecklistButton />
        </div>
      </section>
    </article>
  )
}
