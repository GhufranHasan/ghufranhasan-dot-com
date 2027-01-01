import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Globe, PenLine, Users, UserRound } from 'lucide-react'
import { AboutPath, AboutPortrait } from '@/components/sections/About'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import SectionBadge from '@/components/ui/SectionBadge'
import JsonLd from '@/components/JsonLd'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { personSchema } from '@/lib/seo/entities'
import { createPageMetadata } from '@/lib/seo/metadata'
import { SKOOL_SERVICES_URL } from '@/data/community'
import { contactEmail } from '@/data/enquiries'

const roles = 'Software Engineer, Full Stack Web Developer, and Personal Branding Strategist'

export const metadata = {
  ...createPageMetadata({
    title: 'Ghufran Hasan | Web Development & Personal Branding',
    description: 'Ghufran Hasan combines personal branding and full stack web development to help founders earn enquiries and grow free and paid Skool memberships.',
    path: '/about',
  }),
  other: { 'geo.region': 'PK' },
}

const services = [
  {
    icon: PenLine,
    title: 'Position the offer',
    text: 'I refine your LinkedIn headline, About section and Featured link around the problem your best buyers recognise. The first words on your website pick up that same conversation.',
    label: 'LinkedIn strategy',
    href: '/linkedin-lead-generation',
  },
  {
    icon: Globe,
    title: 'Build the experience',
    text: 'I write the page and build the working product behind it. From a simple enquiry form to a private client portal, I test the journey on a phone as carefully as on a laptop.',
    label: 'Web development',
    href: '/nextjs-developer',
  },
  {
    icon: Users,
    title: 'Grow your membership',
    text: 'I promote your Skool community through LinkedIn and a dedicated page. I design onboarding for free and paid members, upgrade invitations and follow-ups that give people a reason to return.',
    label: 'Skool growth services',
    href: SKOOL_SERVICES_URL,
  },
]

export default function AboutPage() {
  return (
    <article>
      <JsonLd data={{
        '@context': 'https://schema.org',
        ...personSchema,
        jobTitle: roles,
        address: { '@type': 'PostalAddress', addressCountry: 'PK' },
      }} />
      <header className="hero-editorial relative isolate bg-background pt-28 pb-12 lg:pb-16">
        <BrandBackdrop />
        <div className="container-custom relative">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'About', href: '/about' },
            ]}
          />
          <div className="grid items-center gap-x-10 gap-y-5 md:grid-cols-[2fr_3fr] xl:gap-x-16">
            <div className="md:col-start-2 md:self-end">
              <SectionBadge icon={UserRound}>About me</SectionBadge>
              <h1 className="mt-5 font-bebas font-medium text-white">
                <span className="block text-4xl leading-tight sm:text-5xl lg:text-6xl xl:text-7xl">Ghufran Hasan</span>
                <span className="sr-only"> - </span>
                <span className="mt-3 block max-w-xl text-lg leading-snug text-pretty text-white/80 lg:text-xl">{roles}</span>
              </h1>
            </div>
            <AboutPortrait featured />
            <div className="md:col-start-2 md:self-start">
              <p className="max-w-xl font-bebas text-2xl leading-snug text-balance text-white lg:text-3xl">
                A buyer clicked for a reason. <em className="text-orange-500">I build what comes next.</em>
              </p>
              <p className="mt-4 max-w-xl leading-7 text-pretty text-white/80">
                I work with founders and independent experts whose best sales conversations
                start on LinkedIn. I trace what caught a buyer’s attention and make sure
                the first screen of your website delivers on that promise.
              </p>
              <p className="mt-3 max-w-xl leading-7 text-pretty text-white/80">
                I shape the message, write the page and build it myself. You work directly
                with me from the first draft through launch.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link href={CTA.freeReview.href} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 font-semibold text-background hover:bg-white motion-safe:transition-colors">
                  {CTA.freeReview.label} <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/work" className="inline-flex min-h-11 items-center gap-2 text-white/85 hover:text-orange-500">
                  Inspect my work <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="mt-2 md:col-span-2 lg:col-span-1 lg:col-start-2">
              <AboutPath heading="h2" />
            </div>
          </div>
        </div>
      </header>

      <section className="texture-dots neon-purple border-b border-white/10 py-14 md:py-20">
        <div className="container-custom">
          <h2 className="max-w-2xl font-bebas text-3xl leading-tight text-balance text-white md:text-5xl">
            Where strategy meets <em className="text-orange-500">the build.</em>
          </h2>
          <div className="mt-9 grid gap-8 md:grid-cols-3 lg:gap-12">
            {services.map(({ icon: Icon, title, text, label, href }) => (
              <article key={href} className="flex flex-col items-start border-t border-orange-500/40 pt-6">
                <Icon size={28} strokeWidth={1.5} aria-hidden="true" className="text-orange-500" />
                <h3 className="mt-5 font-bebas text-2xl font-medium text-white">{title}</h3>
                <p className="mt-3 flex-1 leading-7 text-pretty text-white/75">{text}</p>
                <Link href={href} className="mt-4 inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
                  {label} <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="neon-deep py-14 md:py-20">
        <div className="container-custom grid gap-10 md:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-bebas text-3xl text-white">Inside my own rebuild</h2>
            <p className="mt-4 max-w-xl leading-7 text-white/75">
              I used this website to test the same choices I work through with clients:
              how to connect a LinkedIn profile to a page, what to ask on a form and
              how to handle a request securely. This is a personal project, not a client result.
            </p>
            <Link href="/proof" className="mt-4 inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
              See the rebuild <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h2 className="font-bebas text-3xl text-white">Have a project in mind?</h2>
            <p className="mt-4 max-w-xl leading-7 text-white/75">
              Tell me who you want to reach, what they should be able to do and what’s
              getting in the way. A link to your current site or community is a useful start.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6">
              <a href={`mailto:${contactEmail}`} className="inline-flex min-h-11 items-center break-all text-orange-500 hover:underline">
                {contactEmail}
              </a>
              <a href="https://linkedin.com/in/ghufranhasan" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-white/85 hover:text-orange-500">
                LinkedIn profile <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}
