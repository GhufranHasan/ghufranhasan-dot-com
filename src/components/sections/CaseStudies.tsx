import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Globe, Images, Linkedin } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import { linkedinViews, websiteViews } from '@/data/personalRebuild'

const previews = [
  {
    label: 'LinkedIn profile',
    icon: Linkedin,
    image: linkedinViews[0],
    href: '/proof#linkedin',
    caption: 'My headline tells agency founders what I help them do: turn attention into enquiries.',
  },
  {
    label: 'Bridge website',
    icon: Globe,
    image: websiteViews[1],
    href: '/proof#website',
    caption: 'My homepage picks up that promise and offers one practical next step: a free review by email.',
  },
]

export default function CaseStudies() {
  return (
    <section
      id="proof"
      aria-labelledby="proof-title"
      className="texture-grid neon-deep scroll-mt-24 border-b border-white/10 py-14 md:py-20"
    >
      <div className="container-custom">
        <SectionBadge icon={Images}>Proof · Personal project</SectionBadge>
        <div className="mt-5 grid items-end gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <h2 id="proof-title" className="font-bebas text-4xl leading-tight font-medium text-balance text-white md:text-5xl">
            One message, from <em className="text-orange-500">profile to page.</em>
          </h2>
          <p className="max-w-xl leading-7 text-pretty text-white/80 md:text-lg">
            Follow the same path a buyer takes from my LinkedIn headline to the first decision on my website.
          </p>
        </div>
        <div className="mt-9 grid gap-8 md:grid-cols-[1.195fr_1fr] md:gap-10 lg:mt-12 lg:gap-16">
          {previews.map(({ label, icon: Icon, image, href, caption }) => (
            <figure key={href} className="min-w-0">
              <Link
                href={href}
                aria-label={`View the ${label} screenshots`}
                className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
              >
                <span className="mb-4 flex min-h-8 items-center gap-3 font-bebas text-xl text-white group-hover:text-orange-500 md:text-2xl">
                  <Icon size={22} className="shrink-0 text-orange-500" aria-hidden="true" />
                  {label}
                  <ArrowUpRight size={19} className="ml-auto text-orange-500 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" aria-hidden="true" />
                </span>
                <Image
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  unoptimized
                  loading="lazy"
                  className="h-auto w-full rounded-lg border border-white/20 shadow-[0_14px_32px_-14px_var(--color-background)] group-hover:border-orange-500 motion-safe:transition-colors"
                />
              </Link>
              <figcaption className="mt-4 max-w-lg leading-7 text-pretty text-white/75">{caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-white/15 pt-7">
          <Link href="/proof" data-track-event="cta_click" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-background hover:bg-white focus-visible:outline-orange-500 motion-safe:transition-colors">
            See the full rebuild <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <p className="max-w-xl text-sm leading-6 text-white/70">
            These are my own screenshots and design decisions, not a client result.
          </p>
        </div>
      </div>
    </section>
  )
}
