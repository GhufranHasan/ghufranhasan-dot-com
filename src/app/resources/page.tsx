import Link from 'next/link'
import { ArrowRight, Library } from 'lucide-react'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import ResourceCards from '@/components/resources/ResourceCards'
import ResourceCollectionSchema from '@/components/resources/ResourceCollectionSchema'
import { resourceTools } from '@/data/resourceGuides'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'Free Funnel Tools & Website Examples',
  description:
    'Use a free ten-point LinkedIn funnel checklist, inspect the website comparison study or prepare a five-prompt MVP brief. No email gate for the tools.',
  path: '/resources',
  image: {
    url: '/images/resources/funnel-checklist-cover-3d-social.jpg',
    width: 1200,
    height: 630,
    alt: resourceTools[0].imageAlt,
  },
})
export default function ResourcesPage() {
  return (
    <article className="pt-20">
      <ResourceCollectionSchema
        name="Free Funnel Tools and Website Examples"
        path="/resources"
        items={resourceTools}
      />
      <ResourcePageHeader
        title="Tools for a clearer website or product brief"
        description="Review your LinkedIn-to-website journey, inspect public examples or define the smallest useful software release. These tools are available without an email gate."
        badge="Resources"
        icon={Library}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
        ]}
        image={resourceTools[0].headerImage}
        imageAlt="Conceptual 3D workbook, checklist and orange pen for the resource library."
      />
      <section id="resource-tools" className="texture-dots neon-purple py-12 md:py-16">
        <div className="container-custom">
          <h2 className="mb-8 text-3xl font-bebas text-white">
            Start with a checklist, a real example or a brief
          </h2>
          <ResourceCards items={resourceTools} />
        </div>
      </section>
      <section id="resource-guides" className="neon-deep border-t border-white/10 py-12">
        <div className="container-custom flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bebas text-white">
              Prefer the reasoning behind the tools?
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-white/70">
              The dated profile, website and CTA guides are collected in the blog.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
          >
            Read the guides <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </article>
  )
}
