import Link from 'next/link'
import { ArrowRight, BookOpenText } from 'lucide-react'
import ResourcePageHeader from '@/components/resources/ResourcePageHeader'
import ResourceCards from '@/components/resources/ResourceCards'
import ResourceCollectionSchema from '@/components/resources/ResourceCollectionSchema'
import {
  guideSocialImage,
  resourceGuides,
  resourceTools,
  websiteGuide,
} from '@/data/resourceGuides'
import { createPageMetadata } from '@/lib/seo/metadata'

export const metadata = createPageMetadata({
  title: 'LinkedIn-to-Website Guides',
  description:
    'Dated practical guides on LinkedIn profile positioning, website conversion strategy and CTA clarity. Explore practical examples, constraints and next steps.',
  path: '/blog',
  image: guideSocialImage(websiteGuide),
})
export default function BlogPage() {
  return (
    <article className="pt-20">
      <ResourceCollectionSchema
        name="LinkedIn-to-Website Guides"
        path="/blog"
        items={resourceGuides}
      />
      <ResourcePageHeader
        title="Field notes on LinkedIn-to-website conversion"
        description="Dated guides on the profile, website and enquiry handoffs. Each explains the reasoning, gives examples and links to a relevant implementation path."
        badge="Blog"
        icon={BookOpenText}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Blog', href: '/blog' },
        ]}
        image={resourceTools[1].headerImage}
        imageAlt="Conceptual 3D website panels and magnifying glass illustrating editorial website analysis."
      >
        <Link
          href="/about"
          rel="author"
          className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
        >
          Written by Ghufran Hasan
        </Link>
      </ResourcePageHeader>
      <section id="practical-guides" className="texture-dots neon-purple py-12 md:py-16">
        <div className="container-custom">
          <h2 className="mb-8 text-3xl font-bebas text-white">What are you trying to improve?</h2>
          <ResourceCards items={resourceGuides} showDates />
        </div>
      </section>
      <section id="practical-tools" className="neon-deep border-t border-white/10 py-12">
        <div className="container-custom flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bebas text-white">
              Ready for a tool rather than another article?
            </h2>
            <p className="mt-3 leading-7 text-white/70">
              The checklist, comparison study and development brief live in Resources.
            </p>
          </div>
          <Link
            href="/resources"
            className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
          >
            Open the resource tools <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </article>
  )
}
