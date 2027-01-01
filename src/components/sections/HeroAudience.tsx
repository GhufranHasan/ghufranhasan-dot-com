'use client'

import {
  ArrowDown, ArrowLeft, ArrowRight, Camera, ChevronDown, Clapperboard, CodeXml, Fingerprint, Globe, Linkedin, Megaphone,
  Palette, Pause, PenLine, PenTool, Play, Smartphone, TextQuote, Users,
} from 'lucide-react'
import useExampleCarousel from './useExampleCarousel'

const examples = [
  {
    role: 'Graphic Designer',
    icon: Palette,
    headline: 'I design brand identities for B2B software launches.',
    hook: 'Give your pitch deck, launch page and sales proposal one recognisable look.',
    invitation: 'Join the free design group and share your deck for a brand review.',
  },
  {
    role: 'Ghostwriter',
    icon: PenLine,
    headline: 'I ghostwrite LinkedIn posts from B2B founders’ voice notes.',
    hook: 'Would your team recognise your voice? Listen to the note, then read the post.',
    invitation: 'Bring a voice note to the paid writing workshop and leave with a draft.',
  },
  {
    role: 'Content Writer',
    icon: TextQuote,
    headline: 'I turn customer interviews into case studies for SaaS sales teams.',
    hook: 'Give your sales team a story to send when a buyer asks, “Will this work for us?”',
    invitation: 'Get the free interview guide, then share your first customer story.',
  },
  {
    role: 'Marketing Specialist',
    icon: Megaphone,
    headline: 'LinkedIn ads for cybersecurity firms that want meetings with IT directors.',
    hook: 'See the ad and booking page that invite IT directors to a security assessment.',
    invitation: 'Join the paid clinic to review your ad and booking page together.',
  },
  {
    role: 'Web Developer',
    icon: CodeXml,
    headline: 'I build Next.js websites for agencies that need better project briefs.',
    hook: 'Know the scope, budget and deadline before your first client call.',
    invitation: 'Join free for the project brief template and try it on your next lead.',
  },
  {
    role: 'Mobile Developer',
    icon: Smartphone,
    headline: 'I build mobile apps for field crews who work beyond network coverage.',
    hook: 'Log a repair without a signal. Sync the job when you’re back online.',
    invitation: 'Join the field team group to test an offline workflow with your crew.',
  },
  {
    role: 'Video Editor',
    icon: Clapperboard,
    headline: 'I edit B2B podcast interviews into short LinkedIn videos.',
    hook: 'Watch the raw interview, then see the 30-second cut that opens with your best line.',
    invitation: 'Join the free editing group for feedback on your first cut.',
  },
  {
    role: 'Copywriter',
    icon: PenTool,
    headline: 'I write landing pages for SaaS teams launching new features.',
    hook: 'See how a list of features becomes a reason to start a free trial.',
    invitation: 'Bring your headline to the paid copy clinic for a live rewrite.',
  },
  {
    role: 'Personal Branding Strategist',
    icon: Fingerprint,
    headline: 'I help independent consultants get known for one clear specialty.',
    hook: 'What should a client remember about you after one visit to your profile?',
    invitation: 'Join the free positioning workshop to test your one-line introduction.',
  },
  {
    role: 'Content Creator',
    icon: Camera,
    headline: 'I create video tutorials for software teams onboarding new users.',
    hook: 'Show a new user how to finish their first project in three short lessons.',
    invitation: 'Join the creator group and storyboard your first tutorial with peers.',
  },
] as const

export default function HeroAudience() {
  const { root, index, playing, reducedMotion, select, toggle, setHovered, setPaused } =
    useExampleCarousel(examples.length, 10_000)

  const toggleLabel = playing ? 'Pause examples' : 'Play examples'
  const button = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 text-white hover:border-orange-500 hover:text-orange-500 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors'
  const Icon = examples[index].icon

  return (
    <section id="visitor-path" aria-labelledby="visitor-heading" className="texture-band neon-purple scroll-mt-24 border-b border-white/10 py-12 md:py-16">
      <div className="container-custom">
        <div
          ref={root}
          role="group"
          aria-roledescription="carousel"
          aria-label="Visitor path: LinkedIn Profile to Bridge Website to Skool Community"
          onPointerEnter={event => setHovered(event.pointerType === 'mouse')}
          onPointerLeave={() => setHovered(false)}
          onFocus={event => {
            if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget)) setPaused(true)
          }}
        >
          <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/15 pb-6">
            <div>
              <p className="text-sm font-medium text-orange-500">Illustrative examples</p>
              <h2 id="visitor-heading" className="mt-2 font-bebas text-3xl font-medium text-balance text-white md:text-4xl">
                From profile to community
              </h2>
            </div>
            <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto [@media(scripting:none)]:hidden">
              <div className="relative w-full sm:w-80">
                <Icon aria-hidden size={19} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-orange-500" />
                <select
                  aria-label="Choose a profession"
                  value={index}
                  onChange={event => select(Number(event.target.value))}
                  className="min-h-12 w-full cursor-pointer appearance-none truncate rounded-lg border border-orange-500/50 bg-purple-950 pr-9 pl-10 text-base text-white focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {examples.map(({ role }, i) => <option key={role} value={i}>{role}</option>)}
                </select>
                <ChevronDown aria-hidden size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-orange-500" />
              </div>
              <span aria-hidden className="mr-auto text-sm tabular-nums text-white/70 sm:hidden">
                {String(index + 1).padStart(2, '0')} / {examples.length}
              </span>
              <button className={button} type="button" title="Previous example" aria-label="Previous example" onClick={() => select(index - 1)}>
                <ArrowLeft size={19} />
              </button>
              {!reducedMotion && (
                <button className={button} type="button" title={toggleLabel} aria-label={toggleLabel} onClick={toggle}>
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
              )}
              <button className={button} type="button" title="Next example" aria-label="Next example" onClick={() => select(index + 1)}>
                <ArrowRight size={19} />
              </button>
            </div>
          </div>
          {/* Shared tracks reserve room for the longest example at each breakpoint. */}
          <div className="mt-7 grid gap-y-6" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
            {examples.map(({ role, headline, hook, invitation }, i) => (
              <div
                key={role}
                role="group"
                aria-roledescription="slide"
                aria-label={`${role}, ${i + 1} of ${examples.length}`}
                aria-hidden={i !== index}
                className="col-start-1 row-start-1 row-end-4 grid grid-rows-subgrid gap-x-10 aria-hidden:pointer-events-none aria-hidden:opacity-0 aria-hidden:select-none motion-safe:transition-opacity motion-safe:duration-200 md:row-end-2 md:grid-cols-3"
              >
                {[
                  { icon: Linkedin, label: 'LinkedIn Profile', text: headline },
                  { icon: Globe, label: 'Bridge Website', text: hook },
                  { icon: Users, label: 'Skool Community', text: invitation },
                ].map(({ icon: Step, label, text }, step) => (
                  <div key={label} className="relative grid grid-cols-[2.75rem_1fr] gap-4 md:block">
                    <span className={`grid size-11 place-items-center rounded-full border ${step === 2
                      ? 'border-orange-500 bg-orange-500 text-background'
                      : 'border-orange-500/60 bg-background text-orange-500'}`}>
                      <Step size={20} aria-hidden />
                    </span>
                    {step < 2 && (
                      <span aria-hidden className="absolute top-11 -bottom-4 left-[1.375rem] flex w-px items-end justify-center bg-orange-500/60 md:top-[1.375rem] md:right-0 md:bottom-auto md:left-16 md:h-px md:w-auto md:items-center md:justify-end">
                        <ArrowDown size={16} className="shrink-0 translate-y-1 text-orange-500 md:-rotate-90 md:translate-y-0 md:translate-x-1" />
                      </span>
                    )}
                    <div className="md:mt-4">
                      <p className="text-sm font-semibold text-orange-500">{label}</p>
                      <p className="mt-2 text-base leading-snug text-pretty text-white/90 lg:text-lg">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
