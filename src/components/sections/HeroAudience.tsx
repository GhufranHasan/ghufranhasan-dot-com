'use client'

import {
  ArrowDown, Camera, Clapperboard, CodeXml, Fingerprint, Globe, Linkedin, Megaphone,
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

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label="Visitor path: LinkedIn Profile to Bridge Website to Skool Community"
      onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget)) {
          setPaused(true)
        }
      }}
      className="mx-auto w-full min-w-0 max-w-2xl border-t border-white/15 pt-7 min-[881px]:border-t-0 min-[881px]:border-l min-[881px]:pt-0 min-[881px]:pl-8 xl:pl-12"
    >
      {/* Overlap the examples so the longest pair determines the height before hydration. */}
      <div className="grid gap-y-5" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        {examples.map(({ role, icon: Icon, headline, hook, invitation }, i) => (
          <div
            key={role}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${examples.length}`}
            aria-hidden={i !== index}
            className="col-start-1 row-start-1 row-end-5 grid grid-rows-subgrid gap-y-5 aria-hidden:pointer-events-none aria-hidden:opacity-0 aria-hidden:select-none motion-safe:transition-opacity motion-safe:duration-[240ms]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-x-3">
                  <p className="text-sm font-medium text-white/70">Visitor path example</p>
                  <span aria-hidden="true" className="text-xs tabular-nums text-white/65">
                    <span className="text-orange-500">{String(i + 1).padStart(2, '0')}</span> / {examples.length}
                  </span>
                </div>
                <p className="mt-1 font-bebas text-2xl font-medium text-balance text-white sm:text-3xl">{role}</p>
              </div>
              <Icon size={40} strokeWidth={1.3} aria-hidden="true" className="shrink-0 text-orange-500" />
            </div>
            {[
              { icon: Linkedin, label: 'LinkedIn Profile', text: headline },
              { icon: Globe, label: 'Bridge Website', text: hook },
              { icon: Users, label: 'Skool Community', text: invitation },
            ].map(({ icon: StepIcon, label, text }, step) => (
              <div key={label} className="relative grid grid-cols-[2.75rem_1fr] gap-4">
                <span className={`grid size-11 place-items-center rounded-full border ${step === 2
                  ? 'border-orange-500 bg-orange-500 text-background'
                  : 'border-orange-500/60 bg-background text-orange-500'}`}>
                  <StepIcon size={20} aria-hidden="true" />
                </span>
                {step < 2 && (
                  <span aria-hidden="true" className="absolute top-11 -bottom-4 left-[1.375rem] flex w-px items-end justify-center bg-orange-500/60">
                    <ArrowDown size={16} className="shrink-0 translate-y-1 text-orange-500" />
                  </span>
                )}
                <div>
                  <p className="text-sm font-semibold text-orange-500">{label}</p>
                  <p className={`mt-1.5 leading-snug text-pretty ${step === 1
                    ? 'font-bebas text-lg font-medium text-white xl:text-[1.375rem]'
                    : 'text-base text-white/85 xl:text-lg'}`}>
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-1 border-t border-white/15 pt-2 sm:mt-7 sm:gap-5 [@media(scripting:none)]:hidden">
        <div className="flex flex-1">
          {examples.map(({ role }, i) => (
            <button
              key={role}
              type="button"
              aria-label={`Show ${role} example`}
              title={role}
              aria-current={index === i ? 'true' : undefined}
              onClick={() => select(i)}
              className="group flex h-11 flex-1 cursor-pointer items-center px-0.5 focus-visible:outline-orange-500"
            >
              <span className="h-1 w-full rounded-full bg-white/25 group-hover:bg-white/60 group-aria-current:bg-orange-500 motion-safe:transition-colors" />
            </button>
          ))}
        </div>
        {!reducedMotion && (
          <button
            type="button"
            onClick={toggle}
            aria-label={toggleLabel}
            title={toggleLabel}
            className="grid size-11 cursor-pointer place-items-center rounded-full text-white/85 hover:bg-white/10 hover:text-orange-500 focus-visible:outline-orange-500"
          >
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </button>
        )}
      </div>
    </div>
  )
}
