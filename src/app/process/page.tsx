import { createPageMetadata } from '@/lib/seo/metadata'
import Link from 'next/link'
import { ArrowRight, ClipboardList } from 'lucide-react'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import SectionBadge from '@/components/ui/SectionBadge'
import Process from '@/components/sections/Process'
import AfterClickPath from '@/components/sections/AfterClickPath'
import DeliverablesPreview from '@/components/sections/DeliverablesPreview'

export const metadata = createPageMetadata({
  title: 'LinkedIn Landing Page Process',
  description: 'A detailed look at the audit, strategy, design, build, launch, and tracking process behind the LinkedIn-to-Website Conversion Sprint.',
  path: "/process",
})

export default function ProcessPage() {
  return (
    <article className="pt-20">
      <header className="texture-grid neon-deep border-b border-orange-500/20 py-16 md:py-24">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/#home' },
              { label: 'Process', href: '/process' },
            ]}
          />
          <div className="mx-auto max-w-4xl text-center">
            <SectionBadge icon={ClipboardList} className="mb-6">
              Process
            </SectionBadge>
            <h1 className="text-4xl font-bebas leading-tight text-white md:text-6xl">
              How I plan, build and test your LinkedIn landing page
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-white/70">
              The sprint takes about 10 business days after scope, access and materials are ready.
              Phase timings are estimates. Below the timeline, explore the handoff and deliverables.
            </p>
          </div>
        </div>
      </header>

      <Process detailed />

      <AfterClickPath />
      <DeliverablesPreview />
      <section className="texture-band neon-deep py-16 md:py-20">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-bebas text-white md:text-5xl">
            Start with the Funnel Review application
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/68">
            The form gives enough context to decide whether this process is the
            right fit before a paid project begins.
          </p>
          <Link
            href="/free-audit#request-audit"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-7 py-4 font-bold text-background hover:bg-white transition-all hover:shadow-glow-hover"
          >
            Request Free Review
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </article>
  )
}
