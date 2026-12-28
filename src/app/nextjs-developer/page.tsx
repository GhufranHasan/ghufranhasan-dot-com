import Link from 'next/link'
import { ArrowRight, Code2, Database, GitPullRequest, Route } from 'lucide-react'
import JsonLd from '@/components/JsonLd'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import MvpBrief from '@/components/resources/MvpBrief'
import { contactEmail, projectBriefUrl } from '@/data/enquiries'
import { createPageMetadata, personId, siteUrl } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Freelance Next.js Developer for Startups',
  description:
    'Remote Next.js and React development from Islamabad for startup websites, SaaS MVPs and client portals, with PostgreSQL and Supabase when needed.',
  path: '/nextjs-developer',
  image: {
    url: '/images/resources/website-decision-path-3d-social.jpg',
    width: 1200,
    height: 630,
    alt: 'Conceptual 3D website panels illustrating a user journey',
  },
})

const deliverables = [
  {
    id: 'user-journey',
    icon: Route,
    title: 'A working user journey',
    text: 'A preview and a walkthrough from the first screen to a completed task. We agree which success, validation and failure states must work before launch.',
    items: ['User enters the product', 'Completes the primary task', 'Sees a confirmed result'],
  },
  {
    id: 'data-model',
    icon: Database,
    title: 'An inspectable data model',
    text: 'A plain-language model of the records, who can access them and when they change. PostgreSQL and Supabase are options when accounts, saved data or storage are needed.',
    items: [
      'Identity and permissions',
      'Records and relationships',
      'Validation and data lifecycle',
    ],
  },
  {
    id: 'handover',
    icon: GitPullRequest,
    title: 'A release handover',
    text: 'The agreed code handover, deployment notes, configuration names without embedded secrets, and a list of flows tested before release.',
    items: [
      'Repository or agreed code delivery',
      'Deployment and operating notes',
      'Tested flows and known limits',
    ],
  },
]

export default function NextjsDeveloperPage() {
  return (
    <article className="pt-20">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': `${siteUrl}/nextjs-developer#service`,
          name: 'Next.js development for startups and B2B teams',
          serviceType: 'Full-stack web development',
          description:
            'Remote Next.js and React websites and applications, using PostgreSQL and Supabase where the scope requires them.',
          url: `${siteUrl}/nextjs-developer`,
          provider: { '@id': personId },
          areaServed: ['United States', 'United Kingdom', 'Germany', 'Pakistan'].map((name) => ({
            '@type': 'Country',
            name,
          })),
        }}
      />
      <ResourcePageHeader
        title="Freelance Next.js developer for startups and B2B teams"
        description="I build websites and web applications with Next.js and React. Send the first task your customer needs to complete; we can use it to scope the interface, data model and release."
        badge="Development"
        icon={Code2}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Next.js development', href: '/nextjs-developer' },
        ]}
        image="/images/resources/website-decision-path-header.webp"
        imageAlt="Conceptual 3D website panels connected through a clear user journey."
      >
        <a
          href={projectBriefUrl}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
        >
          Send a project brief <ArrowRight size={17} aria-hidden="true" />
        </a>
        <p className="mt-3 text-sm leading-6 text-white/65">
          No LinkedIn profile or existing website required. Custom software is estimated separately
          from the conversion sprint.
        </p>
      </ResourcePageHeader>
      <section id="mvp" className="texture-dots neon-purple scroll-mt-28 py-14 md:py-20">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            What can I build with Next.js and React?
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              [
                'Startup website',
                'A fast, responsive site with clear content, enquiry handling and search-ready page structure.',
              ],
              [
                'SaaS MVP',
                'One useful product journey with the accounts, saved data and permissions it actually needs. Defer nonessential features.',
              ],
              [
                'Client portal',
                'A scoped workspace for a defined client task, with an agreed data model and access boundaries.',
              ],
            ].map(([title, text]) => (
              <article
                key={title}
                className="rounded-lg border border-white/12 bg-purple-950/40 p-6"
              >
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 leading-7 text-white/70">{text}</p>
              </article>
            ))}
          </div>
          <p className="mt-7 max-w-3xl leading-7 text-white/70">
            Supabase can support authentication, PostgreSQL data and file storage. A simple
            marketing page may not need it. The brief determines the tools, not the other way
            around.
          </p>
        </div>
      </section>
      <section className="neon-deep py-14 md:py-20">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white md:text-4xl">
            What can you inspect before handover?
          </h2>
          <div className="mt-8 divide-y divide-white/12">
            {deliverables.map((item) => (
              <section
                key={item.id}
                id={item.id}
                className="grid scroll-mt-28 gap-6 py-8 md:grid-cols-2"
              >
                <div>
                  <item.icon className="mb-4 text-orange-400" size={24} aria-hidden="true" />
                  <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 leading-7 text-white/70">{item.text}</p>
                </div>
                <ol className="grid content-center gap-3">
                  {item.items.map((step, i) => (
                    <li
                      key={step}
                      className="flex gap-3 border-l-2 border-orange-500/50 pl-4 leading-7 text-white/80"
                    >
                      <span className="text-orange-300">0{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </section>
      <section className="texture-band neon-magenta py-14 md:py-20">
        <div className="container-custom grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bebas text-white">A real build to inspect</h2>
            <p className="mt-4 leading-7 text-white/70">
              This website is a personal project, not a client result. Its public pages, review
              intake, Supabase-backed records, email integration and protected dashboard demonstrate
              an implemented journey. Private records and credentials are not exposed as a demo.
            </p>
            <Link
              href="/proof"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              Inspect the personal rebuild <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h2 className="text-3xl font-bebas text-white">Remote collaboration from Pakistan</h2>
            <p className="mt-4 leading-7 text-white/70">
              I am based in Islamabad, Pakistan (UTC+5), working remotely with teams in Pakistan,
              the United States, United Kingdom and Germany. We agree review windows and
              international time-zone overlap before kickoff. Written decisions, previews and
              handover notes support asynchronous work.
            </p>
            <p className="mt-4 leading-7 text-white/70">
              Include your goal, current build, deadline and budget range. I will confirm scope and
              availability before proposing an estimate.
            </p>
            <a
              href={projectBriefUrl}
              className="mt-5 inline-flex min-h-11 items-center break-all text-orange-300 hover:underline"
            >
              {contactEmail}
            </a>
          </div>
        </div>
      </section>
      <MvpBrief />
    </article>
  )
}
