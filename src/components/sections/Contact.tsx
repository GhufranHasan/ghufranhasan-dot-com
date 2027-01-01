import { CTA } from '@/config/cta'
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
            Where do visitors hesitate?
          </h2>
          <p className="mt-4 leading-7 text-white/75">
            I’ll follow the link from your LinkedIn profile and look for one thing that
            could stop a visitor from enquiring or joining your Skool community.
            No pitch. No pressure. Just clarity.
          </p>
          <p className="mt-3 text-sm leading-7 text-white/65">
            One fix by email. No call or website required.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3">
          <Link
            href={CTA.freeReview.href}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-purple-950 hover:bg-white"
          >
            {CTA.freeReview.label} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            href={CTA.pricing.href}
            className="inline-flex min-h-11 items-center justify-center text-sm text-orange-300 hover:underline"
          >
            {CTA.pricing.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
