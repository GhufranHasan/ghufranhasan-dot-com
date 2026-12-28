import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { personalRebuild } from '@/data/personalRebuild'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'My Website Rebuild: Decisions & Implementation',
  description:
    'A personal rebuild study of Ghufran Hasan’s website: messaging, enquiry flow, Next.js implementation, data handling and what can be measured after launch.',
  path: '/proof',
  type: 'article',
})
export default function ProofPage() {
  return (
    <article className="pt-20">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          '@id': `${siteUrl}/proof#article`,
          headline: 'How I rebuilt my own LinkedIn enquiry page',
          description: 'Personal project implementation study, not a client conversion result.',
          url: `${siteUrl}/proof`,
          author: { '@id': personId },
          dateModified: '2026-12-27',
          image: `${siteUrl}/images/work/personal-rebuild.webp`,
        }}
      />
      <header className="texture-grid neon-deep py-12 md:py-16">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Work', href: '/work' },
              { label: 'Personal rebuild', href: '/proof' },
            ]}
          />
          <p className="text-sm font-semibold text-orange-300">
            Personal project / not a client result
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bebas text-white md:text-5xl">
            How I rebuilt my own LinkedIn enquiry page
          </h1>
          <p className="mt-5 max-w-3xl leading-8 text-white/75">
            This study explains my own design and implementation decisions. The comparison below is
            qualitative: it is not an A/B test, a promised outcome or measured client growth.
          </p>
          <p className="mt-4 text-sm text-white/60">
            Implementation notes updated <time dateTime="2026-12-27">27 December 2026</time>.{' '}
            <Link href="/about" rel="author" className="text-orange-300 hover:underline">
              By Ghufran Hasan
            </Link>
            .
          </p>
        </div>
      </header>
      <section className="texture-dots neon-purple py-14">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            What changed between the earlier direction and this version?
          </h2>
          <dl className="mt-8 grid gap-7 md:grid-cols-2">
            {[
              ['Earlier direction', personalRebuild.before],
              ['The problem', personalRebuild.problem],
              ['What I changed', personalRebuild.fix],
              ['Current implementation', personalRebuild.after],
            ].map(([title, text]) => (
              <div key={title} className="border-l-2 border-orange-500/45 pl-5">
                <dt className="font-semibold text-orange-300">{title}</dt>
                <dd className="mt-3 leading-8 text-white/75">{text}</dd>
              </div>
            ))}
          </dl>
          <figure className="mt-10">
            <Image
              src="/images/work/personal-rebuild.webp"
              alt="December 2026 Ghufran Hasan website showing the LinkedIn conversion headline, enquiry CTA and development link"
              width={1440}
              height={900}
              sizes="(min-width: 1280px) 1200px, calc(100vw - 32px)"
              className="h-auto w-full rounded-lg border border-white/15"
            />
            <figcaption className="mt-3 text-sm leading-7 text-white/60">
              Personal website before the intake update, captured on 27 December 2026. This is implementation
              evidence, not a historical baseline screenshot or a client result.
            </figcaption>
          </figure>
        </div>
      </section>
      <section id="implementation" className="neon-deep scroll-mt-28 py-14">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            A working enquiry flow, not only a mockup
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-2">
            {[
              [
                'Public intake',
                'The selected free review, $300 audit or sprint intent is visible before submission. A website is optional for profile-only requests.',
              ],
              [
                'Validation and storage',
                'The API validates origin, payload and fields before creating a Supabase application record. The form keeps its values when saving fails.',
              ],
              [
                'Email and confirmation',
                'Resend handles notification and confirmation. The interface reports success after a confirmed save; booking a clarity call is optional.',
              ],
              [
                'Private management',
                'Owner authentication protects management routes. Enquiry records remain separate from behavioural analytics and are not exposed on this page.',
              ],
            ].map(([title, text], index) => (
              <li key={title} className="border-t border-white/15 pt-5">
                <h3 className="text-xl font-semibold text-white">
                  0{index + 1} / {title}
                </h3>
                <p className="mt-3 leading-7 text-white/70">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap gap-6">
            <Link
              href="/free-audit"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Inspect the public intake
            </Link>
            <Link
              href="/resources/linkedin-website-funnel-checklist"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Try the working checklist
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Read the data-handling notice
            </Link>
          </div>
        </div>
      </section>
      <section className="texture-band neon-magenta py-14">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">How I will judge the enquiry path</h2>
            <p className="mt-4 leading-8 text-white/70">
              Compare relevant landing sessions, CTA clicks, confirmed submissions and qualified
              enquiries over matched periods. First-party records and Google Analytics can differ; a
              click is not a lead, and a lead is not collected revenue.
            </p>
            <p className="mt-4 leading-8 text-white/70">
              No conversion uplift, booked-call count or revenue result is claimed here. There is no
              controlled before-and-after baseline or attributed client testimonial for this
              rebuild.
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">
              Apply the same discipline to one page
            </h2>
            <p className="mt-4 leading-8 text-white/70">
              The conversion sprint is a separate, scoped service. Software applications and larger
              builds follow the development brief path.
            </p>
            <Link
              href="/linkedin-website-funnel"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              Inspect the landing page sprint <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/nextjs-developer"
              className="mt-3 block min-h-11 text-orange-300 hover:underline"
            >
              Explore development services
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
