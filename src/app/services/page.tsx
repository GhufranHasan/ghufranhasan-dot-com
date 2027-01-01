import { CTA } from '@/config/cta'
import PainAgitation from '@/components/sections/PainAgitation'
import FitCheck from '@/components/sections/FitCheck'
import Link from 'next/link'
import { ArrowRight, Code2, Linkedin, Route } from 'lucide-react'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Next.js Development & LinkedIn Services',
  description:
    'Explore web development and inbound lead generation with Ghufran Hasan. Connect your LinkedIn profile to a website, lead magnet or Skool membership offer.',
  path: '/services',
})
const services = [
  {
    icon: Code2,
    title: CTA.development.label,
    text: 'Next.js and React development for startup websites, SaaS MVPs and client portals, with PostgreSQL and Supabase where needed.',
    scope: 'Custom scope and estimate. No LinkedIn profile required.',
    href: '/nextjs-developer',
    label: 'Explore development',
  },
  {
    icon: Linkedin,
    title: 'Generate inbound leads from LinkedIn',
    text: 'I align your profile and Featured link with a website that invites an enquiry or offers a useful lead magnet, such as a checklist or template.',
    scope: 'Inbound support only. Lead magnet setup and email follow-up are custom add-ons.',
    href: '/linkedin-lead-generation',
    label: 'Explore LinkedIn support',
  },
  {
    icon: Route,
    title: CTA.sprint.label,
    text: 'I build and track one page for your main offer. For a Skool community, it previews the member experience and directs visitors to your free or paid tier.',
    scope: 'Starts from $1,200. About 10 business days after inputs are ready.',
    href: '/linkedin-website-funnel',
    label: 'Explore the conversion sprint',
  },
]
export default function ServicesPage() {
  return (
    <article className="pt-20">
      <ResourcePageHeader
        title="Web development and LinkedIn services for founders"
        description="I build websites and apps for founders. For inbound lead generation, I connect LinkedIn to a focused website where visitors can enquire, download a resource or join your Skool community."
        badge="Services"
        icon={Route}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
        ]}
        image="/images/resources/website-decision-path-header.webp"
        imageAlt="Conceptual 3D website panels representing distinct project paths."
      />
      <section className="texture-dots neon-purple py-14 md:py-20">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            Which project do you need help with?
          </h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.href}
                className="flex flex-col rounded-lg border border-white/15 bg-purple-950/45 p-6"
              >
                <service.icon size={26} className="text-orange-400" aria-hidden="true" />
                <h3 className="mt-5 text-2xl font-bebas text-white">{service.title}</h3>
                <p className="mt-3 flex-1 leading-7 text-white/75">{service.text}</p>
                <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-7 text-white/65">
                  {service.scope}
                </p>
                <Link
                  href={service.href}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-orange-300 hover:underline"
                >
                  {service.label}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="neon-deep py-14">
        <div className="container-custom flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bebas text-white">
              Inspect the work before choosing a scope
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-white/70">
              The work index distinguishes my personal website rebuild from independent research.
              The pricing page compares the conversion offers only.
            </p>
          </div>
          <div className="flex gap-6">
            <Link
              href="/work"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Work index
            </Link>
            <Link
              href={CTA.pricing.href}
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              {CTA.pricing.label}
            </Link>
          </div>
        </div>
      </section>
      <PainAgitation />
      <FitCheck />
    </article>
  )
}
