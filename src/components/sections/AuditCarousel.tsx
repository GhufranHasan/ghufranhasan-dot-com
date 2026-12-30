'use client'

import Link from 'next/link'
import {
  ArrowDown, ArrowLeft, ArrowRight, Clapperboard, Palette, Pause, PenLine, PenTool,
  Play, ShieldCheck, Users,
} from 'lucide-react'
import FAQCards from '@/components/ui/FAQCards'
import { reviewExamples, sample } from '@/data/conversion'
import { faqItem } from '@/data/faqs'
import useExampleCarousel from './useExampleCarousel'

const icons = {
  Cybersecurity: ShieldCheck,
  'Brand design': Palette,
  Ghostwriting: PenLine,
  'Video editing': Clapperboard,
  'SaaS copywriting': PenTool,
  'Skool communities': Users,
}
const buttonStyle = 'grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 text-white hover:border-orange-500 hover:text-orange-500 focus-visible:outline-orange-500 motion-safe:transition-colors'

export default function AuditCarousel() {
  const { root, index, playing, reducedMotion, select, toggle, setHovered, setPaused } =
    useExampleCarousel(reviewExamples.length, 18_000)
  const active = reviewExamples[index]
  const Icon = icons[active.field]
  const toggleLabel = playing ? 'Pause sample reviews' : 'Play sample reviews'
  const questions = [
    faqItem('Process', 'What would I measure?',
      `${active.method} The example has no measured conversion result.`),
    faqItem('General', 'Why compare the profile and the homepage?',
      'A visitor clicks because something on LinkedIn caught their attention. The first headline should confirm they’re in the right place before asking them to act.'),
    faqItem('Services', 'Can you review my LinkedIn profile without a website?',
      'Yes. Send your profile link and email address. I’ll point out one place a buyer might hesitate and suggest one fix by email.'),
  ]

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label="Sample reviews by field"
      onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget)) {
          setPaused(true)
        }
      }}
      onKeyDown={(event) => {
        if (event.defaultPrevented) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          select(index + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="mt-6 flex items-center justify-between gap-2 border-y border-white/15 py-3">
        <div className="flex min-h-12 items-center gap-2 text-orange-500 sm:gap-3">
          <Icon size={22} aria-hidden="true" className="shrink-0" />
          <span className="font-bebas text-lg leading-6 font-medium text-balance sm:text-2xl">{active.field}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 [@media(scripting:none)]:hidden">
          <span className="mr-2 hidden text-sm tabular-nums text-white/65 min-[420px]:block">
            <span className="text-white">{String(index + 1).padStart(2, '0')}</span> / {String(reviewExamples.length).padStart(2, '0')}
          </span>
          {!reducedMotion && (
            <button type="button" aria-label={toggleLabel} title={toggleLabel} className={buttonStyle} onClick={toggle}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          )}
          <button type="button" aria-label="Previous sample review" title="Previous review" className={buttonStyle} onClick={() => select(index - 1)}>
            <ArrowLeft size={19} />
          </button>
          <button type="button" aria-label="Next sample review" title="Next review" className={buttonStyle} onClick={() => select(index + 1)}>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
      <div id="problem" className="grid scroll-mt-28" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        {reviewExamples.map((review, i) => (
          <div
            key={review.field}
            role="group"
            aria-roledescription="slide"
            aria-label={`${review.field}, ${i + 1} of ${reviewExamples.length}`}
            aria-hidden={index !== i}
            className="col-start-1 row-start-1 row-end-4 grid grid-rows-subgrid gap-y-5 py-5 aria-hidden:pointer-events-none aria-hidden:opacity-0 aria-hidden:select-none motion-safe:transition-opacity motion-safe:duration-300"
          >
            <p className="self-center text-base leading-7 text-pretty md:text-lg">
              <span className="font-medium text-orange-500">LinkedIn promise:</span> {review.profile}
            </p>
            <div className="grid items-stretch gap-2 md:grid-cols-[1fr_auto_1fr] md:gap-5">
              <article className="flex flex-col rounded-lg border border-white/15 bg-purple-950/55 p-5 md:p-6">
                <h3 className="text-sm font-semibold text-white/75">Before · Homepage</h3>
                <p className="my-4 flex-1 font-bebas text-2xl leading-tight text-pretty lg:text-3xl">{review.before}</p>
                <p className="border-t border-white/15 pt-4 text-white/80">CTA: {review.beforeAction}</p>
              </article>
              <div aria-hidden="true" className="self-center justify-self-center text-orange-500">
                <ArrowDown className="md:hidden" />
                <ArrowRight className="hidden md:block" />
              </div>
              <article className="flex flex-col rounded-lg border border-orange-500/40 bg-orange-500/10 p-5 md:p-6">
                <h3 className="text-sm font-semibold text-orange-500">After · Proposed homepage</h3>
                <p className="my-4 flex-1 font-bebas text-2xl leading-tight text-pretty lg:text-3xl">{review.after}</p>
                <p className="border-t border-orange-500/25 pt-4 text-white/90">CTA: {review.afterAction}</p>
              </article>
            </div>
            <p className="max-w-4xl leading-7 text-pretty text-white/85">{review.finding}</p>
          </div>
        ))}
      </div>
      <div className="mb-7 grid items-start gap-7 border-t border-white/15 pt-7 lg:grid-cols-[1fr_1.8fr] lg:gap-12 xl:gap-20">
        <div>
          <h3 className="font-bebas text-2xl text-white md:text-3xl">About this review</h3>
          <p className="mt-3 text-sm leading-6 text-white/70">{sample.disclosure}</p>
          <Link href="/services#problem" className="mt-3 inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
            When is the website the problem? <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div onPointerDownCapture={() => setPaused(true)} onFocusCapture={() => setPaused(true)}>
          <FAQCards items={questions} heading="h3" idPrefix="sample-faq" label="Sample review questions" openFirst={false} />
        </div>
      </div>
    </div>
  )
}
