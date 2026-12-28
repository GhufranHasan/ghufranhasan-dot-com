import Link from 'next/link'
import { ArrowRight, PanelsTopLeft } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import { personalRebuild } from '@/data/personalRebuild'

export default function CaseStudies() {
  return (
    <section
      id="proof"
      className="texture-band neon-orange border-b border-white/10 py-14 md:py-20"
    >
      <div className="container-custom grid gap-8 md:grid-cols-2">
        <div>
          <SectionBadge icon={PanelsTopLeft}>Personal project</SectionBadge>
          <h2 className="mt-5 text-3xl font-bebas text-white md:text-4xl">
            {personalRebuild.title}
          </h2>
          <p className="mt-4 leading-7 text-white/70">
            A live example you can inspect: this website, its enquiry flow and the decisions behind
            the rebuild. Not a client result or a measured conversion uplift.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/proof"
              className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              Read the personal rebuild <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/work"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              View work index
            </Link>
          </div>
        </div>
        <dl className="grid content-center gap-5 border-l-2 border-orange-500/50 pl-6">
          <div>
            <dt className="font-semibold text-orange-300">Earlier direction</dt>
            <dd className="mt-2 leading-7 text-white/70">{personalRebuild.before}</dd>
          </div>
          <div>
            <dt className="font-semibold text-orange-300">Current implementation</dt>
            <dd className="mt-2 leading-7 text-white/80">{personalRebuild.after}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
