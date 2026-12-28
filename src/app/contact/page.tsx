import Link from 'next/link'
import { ArrowRight, Mail } from 'lucide-react'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { contactEmail, projectBriefUrl } from '@/data/enquiries'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Contact Ghufran Hasan | Web Projects & LinkedIn',
  description:
    'Send a Next.js project brief to Ghufran Hasan in Islamabad, Pakistan, or request a review of your LinkedIn profile and website. Direct email and enquiry options.',
  path: '/contact',
})

export default function ContactPage() {
  return (
    <article className="pt-20">
      <header className="texture-grid neon-deep border-b border-white/10 py-12 md:py-16">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Contact', href: '/contact' },
            ]}
          />
          <p className="text-sm font-semibold text-orange-300">Contact</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bebas text-white md:text-5xl">
            Talk to me about your website, app or LinkedIn funnel
          </h1>
          <p className="mt-5 max-w-3xl leading-8 text-white/75">
            A software project does not need a LinkedIn profile. A conversion review uses the
            dedicated intake. Choose the path that matches your request.
          </p>
        </div>
      </header>
      <section className="texture-dots neon-purple py-14 md:py-20">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            What would you like to work on?
          </h2>
          <div className="mt-8 grid gap-7 md:grid-cols-2">
            <article id="development" className="scroll-mt-28 border-t border-orange-500/40 pt-6">
              <Mail size={25} className="text-orange-400" aria-hidden="true" />
              <h3 className="mt-5 text-2xl font-bebas text-white">Send a Next.js project brief</h3>
              <p className="mt-4 leading-7 text-white/70">
                Include your goal, current build, deadline and budget range. Websites, SaaS MVPs and
                client portals are scoped individually, not priced as conversion sprints.
              </p>
              <a
                href={projectBriefUrl}
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
              >
                Send a project brief <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a
                href={`mailto:${contactEmail}`}
                className="mt-4 block break-all leading-7 text-orange-300 hover:underline"
              >
                {contactEmail}
              </a>
              <Link
                href="/nextjs-developer#mvp-brief"
                className="mt-3 inline-flex min-h-11 items-center text-orange-300 hover:underline"
              >
                Start with the five-prompt MVP brief
              </Link>
            </article>
            <article className="border-t border-white/15 pt-6">
              <h3 className="text-2xl font-bebas text-white">
                Request a free LinkedIn funnel review
              </h3>
              <p className="mt-4 leading-7 text-white/70">
                Share your profile, your website if you have one, and business context. The intake
                also lets you request the $300 recorded audit or a sprint starting from $1,200.
              </p>
              <Link
                href="/free-audit"
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg border border-orange-500/40 px-5 py-3 font-semibold text-white hover:bg-orange-500/10"
              >
                Request Free Review <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/pricing" className="mt-4 block min-h-11 text-orange-300 hover:underline">
                Compare the conversion offers
              </Link>
            </article>
          </div>
        </div>
      </section>
      <section id="add-ons" className="neon-deep scroll-mt-28 py-14">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">Add-ons, support and collaborations</h2>
            <p className="mt-4 leading-7 text-white/70">
              For a lead magnet, follow-up flow, custom form or LinkedIn-to-Skool bridge, email the
              current setup and the change you need. Add-ons have a separate agreed scope.
            </p>
            <a
              href={`mailto:${contactEmail}?subject=Conversion%20add-ons`}
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Discuss an add-on by email
            </a>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">Professional conversation</h2>
            <p className="mt-4 leading-7 text-white/70">
              For a general question or collaboration, you can also reach me on LinkedIn. Review
              requests stay in the intake so your context is recorded in one place.
            </p>
            <a
              href="https://linkedin.com/in/ghufranhasan"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Connect on LinkedIn
            </a>
            <Link
              href="/privacy"
              className="mt-3 block min-h-11 text-sm text-orange-300 hover:underline"
            >
              Privacy and data handling
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
