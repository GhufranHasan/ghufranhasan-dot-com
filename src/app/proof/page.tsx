import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { linkedinViews, personalRebuild, websiteViews } from '@/data/personalRebuild'
import { socialLinks } from '@/data/socialLinks'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'
import ProfileProposal from './ProfileProposal'
import ProofGallery from './ProofGallery'

export const metadata = createPageMetadata({
  title: 'My LinkedIn Profile & Responsive Website Rebuild',
  description:
    'Compare my homepage on desktop, laptop, tablet and mobile with my LinkedIn headline, About and Featured sections. See how I built the enquiry flow.',
  path: '/proof',
  type: 'article',
})
// Number published projects, not the individual galleries within them.
const projects = [{ id: 'personal-rebuild', Study: PersonalRebuildStudy }]

export default function ProofPage() {
  const numbered = projects.length > 1
  return (
    <div className="pt-20">
      {numbered && <h1 className="container-custom py-10 font-bebas text-4xl md:text-5xl">Project studies</h1>}
      {projects.map(({ id, Study }, index) => (
        <article key={id} id={`proof-${index + 1}`} className="scroll-mt-20">
          <Study number={numbered ? index + 1 : undefined} />
        </article>
      ))}
    </div>
  )
}

function PersonalRebuildStudy({ number }: { number?: number }) {
  const Title = number ? 'h2' : 'h1'
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          '@id': `${siteUrl}/proof#article`,
          headline: 'How I rebuilt my own LinkedIn enquiry page',
          description: 'Personal project implementation study, not a client conversion result.',
          url: `${siteUrl}/proof`,
          author: { '@id': personId },
          dateModified: personalRebuild.updated,
          image: [...websiteViews, ...linkedinViews].map(({ src }) => siteUrl + src),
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
          <Title className="mt-4 max-w-4xl text-4xl font-bebas text-white md:text-5xl">
            {number && <span className="mb-2 block text-xl text-orange-500">Proof {number}</span>}
            How I rebuilt my own LinkedIn enquiry page
          </Title>
          <p className="mt-5 max-w-3xl leading-8 text-white/75">
            This study explains my own design and implementation decisions. The comparison below is
            qualitative: it is not an A/B test, a promised outcome or measured client growth.
          </p>
          <p className="mt-4 text-sm text-white/60">
            Website captures updated{' '}
            <time dateTime={personalRebuild.updated}>
              {new Date(personalRebuild.updated).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}
            </time>.{' '}
            <Link href="/about" rel="author" className="text-orange-300 hover:underline">
              By Ghufran Hasan
            </Link>
            .
          </p>
          <nav aria-label="Project screenshots" className="mt-4 flex flex-wrap gap-x-6">
            <a href="#website" className="inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline">
              Website layouts <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a href="#linkedin" className="inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline">
              LinkedIn profile <ArrowRight size={16} aria-hidden="true" />
            </a>
          </nav>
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
        </div>
      </section>
      <section id="website" aria-labelledby="website-title" className="neon-deep scroll-mt-20 py-14">
        <div className="container-custom">
          <h2 id="website-title" className="font-bebas text-3xl text-white md:text-4xl">
            One homepage, four screen sizes
          </h2>
          <p className="mt-4 max-w-3xl leading-7 text-white/75">
            These are actual browser captures of the published homepage, not four different designs.
            The visitor examples now sit below the main offer on every screen.
          </p>
          <ProofGallery source="website" />
        </div>
      </section>
      <section id="linkedin" aria-labelledby="linkedin-title" className="texture-dots neon-purple scroll-mt-20 py-14">
        <div className="container-custom">
          <h2 id="linkedin-title" className="font-bebas text-3xl text-white md:text-4xl">
            Where the journey starts on LinkedIn
          </h2>
          <p className="mt-4 max-w-3xl leading-7 text-white/75">
            Historical profile captures, 1 January 2027. The “free audit” shown here is now called
            a free review: one practical fix by email. The $300 Starter Audit is a separate paid service.
          </p>
          <a
            href={socialLinks.find(({ id }) => id === 'linkedin')?.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline"
          >
            View my LinkedIn profile <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <ProofGallery source="linkedin" />
          <p className="mt-6 max-w-3xl text-sm leading-6 text-white/70">
            These screenshots document my own profile and its wording at the time of capture.
            They are not independent verification of client outcomes.
          </p>
          <ProfileProposal />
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
                'The selected free review, $300 Starter Audit or Conversion Sprint intent is visible before submission. A website is optional for profile-only requests.',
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
              href={CTA.freeReview.href}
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
    </>
  )
}
