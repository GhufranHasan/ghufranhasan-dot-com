import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function Contact() {
  return (
    <section
      id="contact"
      className="texture-grid neon-deep border-t border-white/10 py-14 md:py-20"
    >
      <div className="container-custom flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            Find the first gap worth fixing.
          </h2>
          <p className="mt-4 leading-7 text-white/75">
            Start with a short application. I will look for one visible obstacle in your
            LinkedIn-to-website journey and recommend a practical next step. No pitch. No pressure.
            Just clarity.
          </p>
          <p className="mt-3 text-sm leading-7 text-white/65">
            No booking required. An optional clarity call is available after submission.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3">
          <Link
            href="/free-audit"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-purple-950 hover:bg-orange-600"
          >
            Request Free Review <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex min-h-11 items-center justify-center text-sm text-orange-300 hover:underline"
          >
            Compare the review, audit and sprint
          </Link>
        </div>
      </div>
    </section>
  )
}
