import Link from 'next/link'
import { ArrowRight, Linkedin } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import ServiceQuestions from '@/components/sections/ServiceQuestions'
import { faqItem } from '@/data/faqs'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'
import { enquiryLinks } from '@/data/enquiries'
import { SKOOL_SERVICES_URL } from '@/data/community'

export const metadata = createPageMetadata({
  title: 'LinkedIn Lead Generation for B2B Founders',
  description:
    'Connect LinkedIn to your website with a focused offer, lead magnet and follow-up that guide visitors towards an enquiry or your Skool community.',
  path: '/linkedin-lead-generation',
  image: {
    url: '/images/resources/linkedin-profile-blueprint-3d-social.jpg',
    width: 1200,
    height: 630,
    alt: 'Conceptual 3D profile connected to a website enquiry path',
  },
})

const steps = [
  {
    id: 'profile',
    title: 'Headline and About',
    text: 'Make the audience, offer and relevant experience understandable before asking someone to click. Improve the message, not just the profile decoration.',
  },
  {
    id: 'featured',
    title: 'Featured link',
    text: 'Give your visitor a reason to click. Name the problem your review, checklist or template helps them solve, then link directly to it.',
  },
  {
    id: 'enquiry-path',
    title: 'Bridge website',
    text: 'Deliver what the link promised. A buyer can request a review; someone exploring your community can preview a lesson before joining your free or paid Skool tier.',
  },
]

const inboundQuestions = [
  faqItem('General', 'Can we start with only your profile?',
    'Yes. Your website is optional in the review intake. Share the profile and the offer you want people to understand. A paid $300 audit is a deeper recorded diagnosis; a page build is a separate sprint starting from $1,200.'),
  faqItem('Services', 'Does this include outbound outreach?',
    'No. I help people who have already found you take the next step. I don’t run outbound campaigns, build prospect lists, manage daily posting or guarantee leads or meetings.'),
  faqItem('Process', 'How do you tell if I need more traffic or a better page?',
    'We look at who sees your profile, who clicks through and where those visitors stop. If your main problem is a lack of relevant traffic, fixing the page alone is not enough.'),
]

export default function LinkedInLeadGenerationPage() {
  return (
    <article className="pt-20">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': `${siteUrl}/linkedin-lead-generation#service`,
          name: 'Inbound LinkedIn lead generation',
          serviceType: ['Inbound LinkedIn lead generation', 'Website lead magnet setup', 'Skool membership onboarding'],
          url: `${siteUrl}/linkedin-lead-generation`,
          provider: { '@id': personId },
          areaServed: 'Worldwide',
          description:
            'LinkedIn profile and website conversion support with optional lead magnets, email follow-up and onboarding for your Skool community. No managed outbound outreach or guaranteed meetings.',
        }}
      />
      <ResourcePageHeader
        title="Inbound LinkedIn lead generation for B2B founders"
        description="I help agency founders, consultants, coaches and fractional leaders turn LinkedIn interest into enquiries. Your website can invite a conversation, deliver a lead magnet or introduce your Skool community."
        badge="LinkedIn services"
        icon={Linkedin}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'LinkedIn lead generation', href: '/linkedin-lead-generation' },
        ]}
        image="/images/resources/linkedin-profile-blueprint-header.webp"
        imageAlt="Conceptual 3D LinkedIn profile connected to a website and enquiry path."
      >
        <Link
          href={enquiryLinks.review}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
        >
          Request Free Review <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </ResourcePageHeader>
      <section className="texture-dots neon-purple py-14 md:py-20">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            From your LinkedIn profile to an enquiry or membership
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.id}
                id={step.id}
                className="scroll-mt-28 rounded-lg border border-white/12 bg-purple-950/40 p-6"
              >
                <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 leading-7 text-white/70">{step.text}</p>
              </article>
            ))}
          </div>
          <section id="lead-magnets" className="mt-10 grid scroll-mt-28 gap-6 border-y border-white/15 py-8 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
            <div>
              <h3 className="font-bebas text-3xl leading-tight text-balance text-white">
                Give visitors a useful <em className="text-orange-500">first step.</em>
              </h3>
              <p className="mt-4 leading-7 text-white/80">
                A lead magnet solves one small problem before a buyer is ready to talk.
                I can build the resource, delivery page and optional email follow-up
                as a separately quoted add-on.
              </p>
              <Link href="/contact#add-ons" className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline">
                Discuss a lead magnet <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <div>
              <p className="font-semibold text-white">Example: a checklist for agency founders</p>
              <p className="mt-3 leading-7 text-white/80">
                A Featured link leads to a checklist on your website. Once someone has
                spotted a gap, invite them to request a review. If you run a Skool
                community, the next step could instead be a guided exercise for new members.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6">
                <Link href="/resources/linkedin-website-funnel-checklist" className="inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
                  Try my 10-point checklist <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href={SKOOL_SERVICES_URL} className="inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
                  Explore Skool growth <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </section>
      <ServiceQuestions title="Inbound LinkedIn support" items={inboundQuestions}>
        <Link href="/pricing#audit" className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
          Compare review, audit and sprint <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </ServiceQuestions>
      <section className="texture-band neon-magenta py-14">
        <div className="container-custom flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bebas text-white">
              Learn first, or get implementation help
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-white/70">
              Keep the educational profile guide as a reference. When the website handoff is the
              constraint, inspect the landing page sprint.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/linkedin-profile-optimization"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Read the profile guide
            </Link>
            <Link
              href="/linkedin-website-funnel"
              className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              See the landing page sprint <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
