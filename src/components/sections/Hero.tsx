import Link from 'next/link'
import { ArrowDown, ArrowRight, CircleCheck, Linkedin } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import HeroJourneyScene from '@/components/visuals/HeroJourneyScene'
import { CTA } from '@/config/cta'
import { hero } from '@/data/conversion'

export default function Hero() {
  const emphasis = hero.headline.indexOf('qualified')
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="hero-editorial relative overflow-hidden border-b border-white/10 bg-background pb-5 pt-24 sm:pb-16 sm:pt-28 lg:pb-20 lg:pt-36"
    >
      <BrandBackdrop />
      <HeroJourneyScene />
      <div className="container-custom relative z-10 text-center">
        <div className="mx-auto max-w-5xl">
          <SectionBadge icon={Linkedin}>{hero.audience}</SectionBadge>
          <h1
            id="hero-title"
            className="hero-headline mt-4 text-balance font-bebas text-[2.25rem] leading-[1.08] font-medium text-white min-[375px]:text-[2.625rem] sm:mt-5 sm:text-5xl md:text-6xl lg:text-7xl"
          >
            {hero.headline.slice(0, emphasis)}
            <span className="text-orange-500 italic sm:block">{hero.headline.slice(emphasis)}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-pretty text-white/90 sm:mt-5 lg:mt-6 lg:text-xl">
            {hero.summary}
          </p>
          <div className="mx-auto mt-5 flex max-w-sm flex-col justify-center gap-3 min-[520px]:max-w-none min-[520px]:flex-row min-[520px]:flex-wrap sm:mt-6 lg:mt-8">
            <Link
              data-hero="free"
              href={CTA.freeReview.href}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-semibold text-purple-950 shadow-glow hover:bg-white hover:shadow-glow-hover motion-safe:transition-colors min-[881px]:max-lg:text-sm xl:min-h-14 xl:px-6"
            >
              {CTA.freeReview.label} <ArrowRight aria-hidden="true" size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
            <Link
              data-hero="sample"
              href={CTA.sampleReview.href}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 py-3 font-semibold text-white hover:border-orange-500/70 hover:bg-orange-500/10 motion-safe:transition-colors min-[881px]:max-lg:text-sm xl:min-h-14 xl:px-6"
            >
              {CTA.sampleReview.label} <ArrowDown aria-hidden="true" size={18} className="text-orange-500 motion-safe:transition-transform motion-safe:group-hover:translate-y-1" />
            </Link>
          </div>
          <p className="mx-auto mt-3 flex max-w-sm items-start justify-center gap-2 text-left text-sm leading-5 text-pretty text-white/75 sm:mt-4 sm:max-w-none sm:text-center sm:leading-6">
            <CircleCheck size={16} aria-hidden="true" className="mt-1 shrink-0 text-orange-500" />
            {hero.note}
          </p>
        </div>
      </div>
    </section>
  )
}
