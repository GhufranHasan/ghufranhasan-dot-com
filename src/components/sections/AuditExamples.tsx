import Link from 'next/link'
import { ArrowRight, FileSearch } from 'lucide-react'
import AuditCarousel from './AuditCarousel'
import SectionBadge from '@/components/ui/SectionBadge'
import { sample } from '@/data/conversion'
import { enquiryLinks } from '@/data/enquiries'

export default function AuditExamples() {
  return (
    <section
      id="audit-examples"
      aria-labelledby="sample-title"
      className="texture-dots neon-deep scroll-mt-20 border-b border-white/10 py-14 md:py-20"
    >
      <div className="container-custom">
        <SectionBadge icon={FileSearch}>{sample.label}</SectionBadge>
        <h2 id="sample-title" className="mt-4 text-3xl font-bebas md:text-5xl">
          {sample.title}
        </h2>
        <AuditCarousel />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            data-example-link
            href={enquiryLinks.review}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-white"
          >
            {sample.cta} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link href="/work" className="inline-flex min-h-11 items-center gap-2 text-white/85 hover:text-orange-500">
            See my own website review <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
