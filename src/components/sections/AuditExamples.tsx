import Link from 'next/link'
import { ArrowDown, ArrowRight, FileSearch } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import { sample } from '@/data/conversion'
import { enquiryLinks } from '@/data/enquiries'

export default function AuditExamples() {
  return (
    <section
      id="audit-examples"
      aria-labelledby="sample-title"
      className="texture-dots neon-deep scroll-mt-20 border-b border-white/10 py-14 md:py-20"
    >
      <div className="container-custom">
        <SectionBadge icon={FileSearch}>{sample.label}</SectionBadge>
        <h2 id="sample-title" className="mt-4 text-3xl font-bebas md:text-5xl">
          {sample.title}
        </h2>
        <p className="mt-5 text-lg leading-8">
          <span className="text-orange-300">LinkedIn promise:</span> {sample.profile}
        </p>
        <div className="my-7 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          <article className="rounded-lg border border-white/15 bg-purple-950/55 p-6">
            <h3 className="text-sm font-semibold text-white/75">Before · Homepage</h3>
            <p className="my-4 font-bebas text-2xl leading-tight md:text-3xl">{sample.before}</p>
            <p className="border-t border-white/15 pt-4 text-white/80">
              CTA: {sample.beforeAction}
            </p>
          </article>
          <div aria-hidden="true" className="self-center justify-self-center text-orange-400">
            <ArrowDown className="lg:hidden" />
            <ArrowRight className="hidden lg:block" />
          </div>
          <article className="rounded-lg border border-orange-400/40 bg-orange-500/10 p-6">
            <h3 className="text-sm font-semibold text-orange-300">After · Proposed homepage</h3>
            <p className="my-4 font-bebas text-2xl leading-tight md:text-3xl">{sample.after}</p>
            <p className="border-t border-orange-400/25 pt-4 text-white/90">
              CTA: {sample.afterAction}
            </p>
          </article>
        </div>
        <p className="max-w-3xl leading-7 text-white/85">{sample.finding}</p>
        <p className="mt-3 text-sm leading-6 text-white/70">{sample.disclosure}</p>
        <details className="my-5 max-w-3xl border-y border-white/15 py-1">
          <summary className="min-h-11 cursor-pointer py-3 font-medium text-orange-300">
            What would I measure?
          </summary>
          <p className="pb-4 leading-7 text-white/75">{sample.method}</p>
        </details>
        <Link
          data-example-link
          href={enquiryLinks.review}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
        >
          {sample.cta} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
