import Link from 'next/link'
import { ArrowRight, Route } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import ServiceQuestions from '@/components/sections/ServiceQuestions'
import { faqItem } from '@/data/faqs'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'
import { enquiryLinks } from '@/data/enquiries'
import { SKOOL_SERVICES_URL, skoolServices } from '@/data/community'

export const metadata = createPageMetadata({
  title: 'LinkedIn Landing Page Sprint for B2B',
  description:
    'One landing page, conversion copy, an enquiry flow and tracking in about 10 business days. The LinkedIn conversion sprint starts from $1,200.',
  path: '/linkedin-website-funnel',
})

const sprintQuestions = [
  faqItem('Process', 'What needs to be ready?',
    'An active offer, your current profile and website if available, approved source material, access to the agreed tools, and a person who can give timely feedback. Scope, materials and approvals are agreed before the sprint starts; missing inputs or expanded scope can change the schedule.'),
  faqItem('Services', 'What is outside this scope?',
    'Custom software, a multi-page platform, managed outbound outreach, daily posting, paid ads, unlimited revisions and guaranteed leads are not included. Extra pages and complex automation need a separate quote.'),
  faqItem('General', 'Can I use the sprint for a community instead of a booking page?',
    'Yes. The page can invite visitors to join your free or paid Skool community. Lead magnet setup, onboarding, membership upgrades and email follow-up are quoted separately.'),
]

export default function LinkedinWebsiteFunnelPage() {
  return (
    <article className="pt-20">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': `${siteUrl}/#conversion-sprint`,
          name: 'LinkedIn-to-Website Conversion Sprint',
          serviceType: 'LinkedIn landing page implementation',
          url: `${siteUrl}/linkedin-website-funnel`,
          provider: { '@id': personId },
          description:
            'One primary offer, one conversion page, an enquiry flow and CTA tracking. About 10 business days after scope and inputs are ready.',
          offers: {
            '@type': 'Offer',
            priceSpecification: {
              '@type': 'PriceSpecification',
              minPrice: '1200',
              priceCurrency: 'USD',
            },
            url: `${siteUrl}/pricing#sprint`,
          },
        }}
      />
      <ResourcePageHeader
        title="A LinkedIn landing page sprint for B2B agencies"
        description="One primary offer. One conversion page. An enquiry path that continues your LinkedIn promise. Starts from $1,200, with about 10 business days of focused implementation after scope and inputs are ready."
        badge="Conversion Sprint"
        icon={Route}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Conversion Sprint', href: '/linkedin-website-funnel' },
        ]}
        image="/images/resources/cta-enquiry-flow-header.webp"
        imageAlt="Conceptual 3D website call to action connected to a confirmed enquiry."
      >
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <Link
            href={enquiryLinks.sprint}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
          >
            Plan My Sprint <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            href="/pricing#audit"
            className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
          >
            Need diagnosis first? See the $300 audit.
          </Link>
        </div>
      </ResourcePageHeader>
      <section className="texture-dots neon-purple py-14 md:py-20">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            Your deliverables in about 10 business days
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              [
                'Message map',
                'Align the LinkedIn promise, offer, audience, page headline and one primary next step.',
              ],
              [
                'Page build',
                'Conversion copy, responsive design and implementation for one agreed conversion page.',
              ],
              [
                'Enquiry tracking and walkthrough',
                'Connect the enquiry or application flow, check mobile and error states, add CTA tracking and hand over the launch notes.',
              ],
            ].map(([title, text]) => (
              <article key={title} className="border-t border-orange-500/40 pt-5">
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 leading-7 text-white/75">{text}</p>
              </article>
            ))}
          </div>
          <Link
            href="/process"
            className="mt-7 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
          >
            See the full delivery and handover process <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <ServiceQuestions title="Before the sprint starts" items={sprintQuestions}>
        <Link href="/nextjs-developer" className="mt-5 inline-flex min-h-11 items-center text-orange-500 hover:underline">
          Need an app or client portal instead?
        </Link>
      </ServiceQuestions>
      <section className="texture-band neon-magenta py-14">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">Promote your Skool community</h2>
            <p className="mt-4 leading-7 text-white/75">
              {skoolServices.sprint.description} If visitors need a preview first, I can
              set up a lead magnet and follow-up sequence as a custom add-on.
            </p>
            <Link
              href={SKOOL_SERVICES_URL}
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Explore Skool growth services
            </Link>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">Inspect the personal rebuild</h2>
            <p className="mt-4 leading-7 text-white/75">
              See the implementation decisions in my own website, clearly labelled as a personal
              project rather than a client result.
            </p>
            <Link
              href="/proof"
              className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Read the rebuild study
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
