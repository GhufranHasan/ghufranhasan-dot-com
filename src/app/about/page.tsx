import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import portrait from '../../../public/images/ghufran-portrait.png'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { personSchema } from '@/lib/seo/entities'
import { createPageMetadata } from '@/lib/seo/metadata'
import { SKOOL_COMMUNITY_URL } from '@/data/community'
import { contactEmail, projectBriefUrl } from '@/data/enquiries'

export const metadata = createPageMetadata({
  title: 'About Ghufran Hasan | Next.js Developer in Islamabad',
  description:
    'Ghufran Hasan is a software engineer in Islamabad, Pakistan, building Next.js and React applications and improving LinkedIn-to-website enquiry paths.',
  path: '/about',
})

export default function AboutPage() {
  return (
    <article className="pt-20">
      <JsonLd data={{ '@context': 'https://schema.org', ...personSchema }} />
      <header className="texture-grid neon-deep border-b border-white/10 py-12 md:py-16">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'About', href: '/about' },
            ]}
          />
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-sm font-semibold text-orange-300">Islamabad, Pakistan / UTC+5</p>
              <h1 className="mt-4 text-4xl font-bebas leading-tight text-white md:text-5xl">
                Ghufran Hasan, software engineer based in Islamabad
              </h1>
              <p className="mt-5 max-w-2xl leading-8 text-white/75">
                I build websites and web applications with Next.js, React, PostgreSQL and Supabase.
                I also help founder-led B2B agencies connect their LinkedIn profile, landing page
                and enquiry form.
              </p>
              <p className="mt-4 max-w-2xl leading-8 text-white/70">
                These are two different project paths: a software build starts with a project brief;
                LinkedIn conversion work starts with a review, a paid audit or a scoped page sprint.
              </p>
              <Link
                href="/work"
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
              >
                Inspect my work <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <Image
              src={portrait}
              alt="Ghufran Hasan, software engineer based in Islamabad"
              sizes="(min-width: 1024px) 400px, (min-width: 448px) 384px, calc(100vw - 32px)"
              loading="eager"
              className="mx-auto h-auto max-h-[28rem] w-full max-w-sm object-contain"
            />
          </div>
        </div>
      </header>
      <section className="texture-dots neon-purple py-14 md:py-20">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">What I build and how I work remotely</h2>
            <p className="mt-4 leading-8 text-white/70">
              The focus is a usable first journey: an understandable page, a working enquiry flow or
              a scoped application with the data it needs. Previews, written decisions and handover
              notes make the work inspectable throughout delivery.
            </p>
            <Link
              href="/nextjs-developer"
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Next.js, React and Supabase development
            </Link>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">Selected build: this website</h2>
            <p className="mt-4 leading-8 text-white/70">
              My personal website is a live implementation of public guides, review intake, stored
              application records and a protected admin workspace. It is a personal project, not a
              client case study or a claim of measured conversion uplift.
            </p>
            <Link
              href="/proof"
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Read the personal rebuild study
            </Link>
          </div>
        </div>
      </section>
      <section className="neon-deep py-14 md:py-20">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">Ongoing support and community</h2>
            <p className="mt-4 leading-8 text-white/70">
              Skool is an optional support and resource hub alongside the conversion offers.
              Implementation clients receive the access described in their package; joining a
              community is not a requirement to use the website.
            </p>
            <Link
              href={SKOOL_COMMUNITY_URL}
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Explore Skool community access
            </Link>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">Professional contact</h2>
            <p className="mt-4 leading-8 text-white/70">
              For software work, send your goal, current build, deadline and budget range.
              International review windows are agreed before kickoff; no overseas office is implied.
            </p>
            <a
              href={projectBriefUrl}
              className="mt-5 block break-all text-orange-300 hover:underline"
            >
              {contactEmail}
            </a>
            <a
              href="https://linkedin.com/in/ghufranhasan"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              LinkedIn profile
            </a>
          </div>
        </div>
      </section>
    </article>
  )
}
