import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import CookieBanner from '@/components/CookieBanner'
import { personal } from '@/data/conversion'
import { enquiryLinks } from '@/data/enquiries'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Next.js Work & Website Rebuild',
  description:
    'Inspect Ghufran Hasan’s personal website rebuild and independent website comparison study. Each item identifies its scope, contribution and evidence limits.',
  path: '/work',
})
export default function WorkPage() {
  return (
    <article className="pt-20">
      <header className="texture-grid neon-deep py-12 md:py-16">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Work', href: '/work' },
            ]}
          />
          <p className="font-semibold text-orange-300">{personal.label}</p>
          <h1 className="mt-4 text-4xl font-bebas md:text-5xl">{personal.title}</h1>
          <p className="mt-5 max-w-3xl leading-8 text-white/80">{personal.disclosure}</p>
          <CookieBanner contained />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <section className="rounded-lg border border-white/15 bg-purple-950/55 p-6">
              <h2 className="text-2xl font-bebas">Before · Live observation</h2>
              <p className="mt-4 leading-7 text-white/80">{personal.before}</p>
            </section>
            <section className="rounded-lg border border-orange-400/40 bg-orange-500/10 p-6">
              <h2 className="text-2xl font-bebas text-orange-300">After · Proposed layout</h2>
              <p className="mt-4 leading-7 text-white/80">{personal.after}</p>
            </section>
          </div>
          <details className="my-6 border-y border-white/15 py-2">
            <summary className="min-h-11 cursor-pointer py-3 font-semibold text-orange-300">
              Scope and measurement
            </summary>
            <p className="max-w-3xl pb-3 leading-7 text-white/75">{personal.method}</p>
          </details>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              data-work-review
              href={enquiryLinks.review}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
            >
              {personal.cta} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/proof"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              {personal.detail}
            </Link>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-white/70">
            The personal website is an implemented build. Public flows are inspectable; private
            records are not a demo.
          </p>
        </div>
      </header>
      <section className="texture-dots neon-purple py-14">
        <div className="container-custom">
          <h2 className="font-bebas text-3xl">{personal.research}</h2>
          <p className="mt-4 max-w-3xl leading-7 text-white/80">{personal.researchBody}</p>
          <Link
            href="/linkedin-website-examples"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
          >
            {personal.researchCTA} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <p className="mt-4 text-sm leading-6 text-white/70">{personal.permission}</p>
        </div>
      </section>
      <section className="neon-deep py-10">
        <div className="container-custom flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-bebas text-2xl">{personal.dev}</h2>
          <Link
            href="/contact#development"
            className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
          >
            {personal.devCTA} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </article>
  )
}
