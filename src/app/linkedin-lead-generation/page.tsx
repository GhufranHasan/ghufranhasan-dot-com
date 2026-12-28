import Link from 'next/link'
import { ArrowRight, Linkedin } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'
import { enquiryLinks } from '@/data/enquiries'

export const metadata = createPageMetadata({
  title: 'LinkedIn Lead Generation for B2B Founders',
  description:
    'Inbound LinkedIn lead generation through founder profile positioning, Featured links, website messaging and a clearer enquiry path. No managed outbound outreach.',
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
    text: 'Give the interested visitor one relevant destination: a useful sample, a focused review or the page that explains your primary offer.',
  },
  {
    id: 'enquiry-path',
    title: 'Website enquiry path',
    text: 'Continue the same promise, show inspectable work, distinguish free and paid options, and make the next step clear on a phone.',
  },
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
          serviceType: 'LinkedIn profile and website enquiry-path consulting',
          url: `${siteUrl}/linkedin-lead-generation`,
          provider: { '@id': personId },
          areaServed: 'Worldwide',
          description:
            'Inbound profile, Featured link and website conversion support. Excludes managed outbound outreach and guaranteed meetings.',
        }}
      />
      <ResourcePageHeader
        title="Inbound LinkedIn lead generation for B2B founders"
        description="Connect the profile people discover with the offer and enquiry path they visit next. I help B2B agency founders clarify that handoff; consultants, coaches and fractional leaders can also be a fit."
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
            How does your personal brand help a buyer take the next step?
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
          <div className="mt-9 border-y border-white/12 py-7">
            <p className="text-sm font-semibold text-orange-300">
              Illustrative alignment example, not a client result
            </p>
            <dl className="mt-5 grid gap-6 md:grid-cols-3">
              <div>
                <dt className="text-sm text-orange-300">Profile headline</dt>
                <dd className="mt-2 leading-7 text-white/80">
                  Helping B2B agencies clarify their offer and website enquiry path.
                </dd>
              </div>
              <div>
                <dt className="text-sm text-orange-300">Featured destination</dt>
                <dd className="mt-2 leading-7 text-white/80">
                  One landing page explaining that offer, scope and inspectable work.
                </dd>
              </div>
              <div>
                <dt className="text-sm text-orange-300">Page and CTA</dt>
                <dd className="mt-2 leading-7 text-white/80">
                  The same audience and promise, followed by a clearly labelled review request.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      <section className="neon-deep py-14 md:py-20">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">
              Inbound support, not an outreach agency
            </h2>
            <p className="mt-4 leading-7 text-white/70">
              This work covers positioning, profile copy, the Featured destination, website
              messaging and enquiry flow. It does not include managed outbound messages, prospect
              lists, daily content management, guaranteed meetings or guaranteed leads. If your main
              problem is a lack of relevant traffic, fixing the page alone is not enough.
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">Can we start with only your profile?</h2>
            <p className="mt-4 leading-7 text-white/70">
              Yes. Your website is optional in the review intake. Share the profile and the offer
              you want people to understand. A paid $300 audit is a deeper recorded diagnosis; a
              page build is a separate sprint starting from $1,200.
            </p>
            <Link
              href="/pricing#audit"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              Compare review, audit and sprint <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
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
