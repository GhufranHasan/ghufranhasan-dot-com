import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function Services() {
  return (
    <section id="services" className="texture-dots neon-purple py-14 md:py-20">
      <div className="container-custom">
        <h2 className="text-3xl font-bebas text-white md:text-4xl">
          One offer. One page. One clear enquiry path.
        </h2>
        <p className="mt-4 max-w-3xl leading-7 text-white/70">
          The conversion sprint combines message alignment, page implementation and a tested next
          step. Starts from $1,200; about 10 business days after scope, access and materials are
          ready.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            [
              'Align the message',
              'Match your profile promise to the page headline, offer and proof.',
            ],
            ['Build the page', 'Conversion copy, responsive design and one primary enquiry flow.'],
            [
              'Launch with visibility',
              'Check the mobile journey, confirm form handling and connect CTA tracking.',
            ],
          ].map(([title, text]) => (
            <article key={title} className="border-t border-orange-500/30 pt-5">
              <h3 className="text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 leading-7 text-white/70">{text}</p>
            </article>
          ))}
        </div>
        <div
          id="process"
          className="mt-9 flex scroll-mt-28 flex-wrap items-center justify-between gap-5 border-t border-white/12 pt-6"
        >
          <div id="lead-path">
            <p className="text-sm leading-7 text-white/70">
              Diagnose the gap, approve the message, build and test, then hand over.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6">
            <Link
              href="/linkedin-website-funnel"
              className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              Sprint scope <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/process"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Full delivery process
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
