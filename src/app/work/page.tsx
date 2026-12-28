import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { projectBriefUrl } from '@/data/enquiries'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Next.js Work & Website Rebuild',
  description:
    'Inspect Ghufran Hasan’s personal website rebuild and independent website comparison study. Each item identifies its scope, contribution and evidence limits.',
  path: '/work',
})
export default function WorkPage() {
  return (
    <article className="pt-20">
      <header className="texture-grid neon-deep py-12 md:py-16">
        <div className="container-custom">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Work', href: '/work' },
            ]}
          />
          <h1 className="max-w-4xl text-4xl font-bebas text-white md:text-5xl">
            Web development work and website rebuilds
          </h1>
          <p className="mt-5 max-w-3xl leading-8 text-white/75">
            An index of work you can inspect. The personal website is an implemented build; the
            comparison is independent public-page research. Neither is presented as a measured
            client conversion result.
          </p>
        </div>
      </header>
      <section className="texture-dots neon-purple py-14">
        <div className="container-custom">
          <h2 className="text-3xl font-bebas text-white">Which parts did I design and build?</h2>
          <div className="mt-8 grid gap-7 md:grid-cols-2">
            <article className="overflow-hidden rounded-lg border border-white/15 bg-purple-950/45">
              <Image
                src="/images/work/personal-rebuild.webp"
                alt="Current Ghufran Hasan personal website hero, captured from the implemented site"
                width={1440}
                height={900}
                sizes="(min-width: 768px) 48vw, calc(100vw - 32px)"
                className="aspect-8/5 w-full object-cover"
              />
              <div className="p-6">
                <p className="text-xs font-semibold uppercase text-orange-300">Personal project</p>
                <h3 className="mt-3 text-2xl font-bebas text-white">
                  My website and enquiry application
                </h3>
                <p className="mt-4 leading-7 text-white/70">
                  Positioning, responsive pages, a working intake, Supabase record storage,
                  transactional email and a protected management workspace. Public flows are
                  inspectable; private records are not a demo.
                </p>
                <Link
                  href="/proof"
                  className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
                >
                  Inspect the implementation <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </article>
            <article className="overflow-hidden rounded-lg border border-white/15 bg-purple-950/45">
              <Image
                src="/images/resources/website-comparison-cover-3d.webp"
                alt="Conceptual 3D website comparison panels and magnifying glass"
                width={1200}
                height={720}
                sizes="(min-width: 768px) 48vw, calc(100vw - 32px)"
                className="aspect-8/5 w-full object-contain"
              />
              <div className="p-6">
                <p className="text-xs font-semibold uppercase text-orange-300">
                  Independent research
                </p>
                <h3 className="mt-3 text-2xl font-bebas text-white">
                  LinkedIn personal brand website comparison
                </h3>
                <p className="mt-4 leading-7 text-white/70">
                  Public-page observations on positioning, proof, pricing and calls to action. The
                  study includes my own self-assessment and editorial scores, not private
                  conversion-rate data.
                </p>
                <Link
                  href="/linkedin-website-examples"
                  className="mt-5 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
                >
                  Read the comparison and its limits <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="neon-deep py-14">
        <div className="container-custom flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bebas text-white">Discuss a build with a clear scope</h2>
            <p className="mt-3 max-w-2xl leading-7 text-white/70">
              Send your goal, existing build, deadline and budget range. New client stories will be
              published only with evidence and permission.
            </p>
          </div>
          <a
            href={projectBriefUrl}
            className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
          >
            Send a Next.js brief <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>
    </article>
  )
}
