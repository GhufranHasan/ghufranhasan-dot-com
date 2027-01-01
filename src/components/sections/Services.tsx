import { CTA } from '@/config/cta'
import Link from 'next/link'
import { ArrowRight, CalendarDays, Focus, MousePointerClick, PanelsTopLeft, Tag, Target } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'

const deliverables = [
  {
    icon: Target,
    title: 'One offer.',
    text: 'Name the buyer, the problem and the outcome in the same words they saw on LinkedIn.',
  },
  {
    icon: PanelsTopLeft,
    title: 'One page.',
    text: 'Show what’s included, what it costs and a sample that helps the visitor judge the work.',
  },
  {
    icon: MousePointerClick,
    title: 'One decision.',
    text: 'I test the form, download or Skool join link on mobile and track clicks so you can see where visitors act.',
  },
]

export default function Services() {
  return (
    <section id="services" aria-labelledby="sprint-title" className="texture-dots neon-purple scroll-mt-24 border-y border-white/10 py-14 md:py-20">
      <div className="container-custom">
        <SectionBadge icon={Focus}>{CTA.sprint.label}</SectionBadge>
        <div className="mt-5 grid items-end gap-5 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <h2 id="sprint-title" className="max-w-xl font-bebas text-4xl leading-tight font-medium text-balance text-white md:text-5xl">
            From a LinkedIn visit to <em className="text-orange-500">one clear action.</em>
          </h2>
          <p className="max-w-xl leading-7 text-pretty text-white/85 md:text-lg">
            I build one page around your inbound lead generation goal: a project enquiry,
            a lead magnet download or a new member for your Skool community.
          </p>
        </div>
        <div className="mt-9 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-0">
          {deliverables.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="relative grid grid-cols-[3.5rem_1fr] items-start gap-4 md:block md:pr-6 md:last:pr-0 lg:pr-10">
              {index !== deliverables.length - 1 && (
                <div aria-hidden="true" className="absolute top-14 -bottom-6 left-7 w-px bg-linear-to-b from-orange-500/60 to-orange-500/20 md:inset-x-0 md:top-9 md:h-px md:w-full md:bg-linear-to-r md:from-orange-500/70 md:to-orange-500/20" />
              )}
              <div className={`relative grid size-14 place-items-center rounded-full border md:size-[4.5rem] ${index === deliverables.length - 1
                ? 'border-orange-500 bg-orange-500 text-background shadow-[0_0_0_6px_var(--color-border)]'
                : 'border-orange-500/55 bg-linear-to-br from-purple-800 to-purple-950 text-orange-500 shadow-[inset_0_1px_0_#fefefe26]'}`}>
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-7 md:size-9" />
              </div>
              <div className="md:mt-6">
                <h3 className="font-bebas text-3xl leading-tight font-medium text-white lg:text-4xl">
                  {title}
                </h3>
                <p className="mt-2 max-w-sm leading-7 text-pretty text-white/75 md:mt-3">{text}</p>
              </div>
            </article>
          ))}
        </div>
        <div id="fit-check" className="mt-9 flex scroll-mt-28 flex-wrap items-center justify-between gap-6 border-y border-white/20 py-6 md:mt-12">
          <dl className="flex flex-wrap gap-x-12 gap-y-5">
            <div>
              <dt className="flex items-center gap-2 text-sm text-white/75"><Tag size={16} aria-hidden="true" />Starting price</dt>
              <dd className="mt-1 font-bebas text-2xl font-medium text-orange-500">From $1,200</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-sm text-white/75"><CalendarDays size={16} aria-hidden="true" />Delivery window</dt>
              <dd className="mt-1 font-bebas text-2xl font-medium text-white">About 10 business days</dd>
            </div>
          </dl>
          <Link href="/services#fit-check" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-background hover:bg-white motion-safe:transition-colors">
            Is the sprint right for me? <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-7 gap-y-3">
          <p className="max-w-2xl text-sm leading-6 text-white/70">
            The timeline starts once scope, access and materials are ready. Lead magnet
            setup, email follow-up and Skool onboarding are scoped separately.
          </p>
          <div className="flex flex-wrap gap-x-6">
            <Link
              href="/linkedin-website-funnel"
              className="inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
            >
              Sprint scope <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              href="/process"
              className="inline-flex min-h-11 items-center text-orange-300 hover:underline"
            >
              Full delivery process
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
