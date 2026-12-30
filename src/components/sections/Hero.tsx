import Link from 'next/link'
import { ArrowDown, ArrowRight, CircleCheck, Linkedin } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import HeroJourneyScene from '@/components/visuals/HeroJourneyScene'
import HeroAudience from './HeroAudience'
import { hero } from '@/data/conversion'
import { enquiryLinks } from '@/data/enquiries'

export default function Hero() {
  const emphasis = hero.headline.indexOf('conversions')
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="hero-editorial relative overflow-hidden border-b border-white/10 bg-background pb-12 pt-28 sm:pb-16 min-[881px]:pt-36 xl:pb-20 xl:pt-36"
    >
      <BrandBackdrop />
      <HeroJourneyScene />
      <div className="container-custom relative z-10 grid items-center gap-12 min-[881px]:grid-cols-[1fr_1.04fr] min-[881px]:gap-9 xl:gap-20">
        <div className="min-w-0 max-w-2xl max-[880px]:mx-auto">
          <SectionBadge icon={Linkedin}>{hero.audience}</SectionBadge>
          <h1
            id="hero-title"
            className="hero-headline mt-5 font-bebas text-[2.125rem] leading-[1.08] font-medium text-white min-[375px]:text-[2.5rem] sm:text-6xl min-[881px]:text-[2.875rem] lg:text-[3.375rem] xl:text-[4.125rem]"
          >
            {hero.headline.slice(0, emphasis)}
            <span className="block text-orange-500 italic">{hero.headline.slice(emphasis)}</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-pretty text-white/90 lg:mt-6 lg:text-xl">
            {hero.summary}
          </p>
          <p className="mt-3 max-w-lg leading-relaxed text-pretty text-white/75">
            {hero.review}
          </p>
          <div className="mt-6 flex flex-col gap-3 min-[520px]:flex-row min-[520px]:flex-wrap lg:mt-8">
            <Link
              data-hero="free"
              href={enquiryLinks.review}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-semibold text-purple-950 shadow-glow hover:bg-white hover:shadow-glow-hover motion-safe:transition-colors min-[881px]:max-lg:text-sm xl:min-h-14 xl:px-6"
            >
              {hero.primary} <ArrowRight aria-hidden="true" size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
            <Link
              data-hero="sample"
              href="/#audit-examples"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 py-3 font-semibold text-white hover:border-orange-500/70 hover:bg-orange-500/10 motion-safe:transition-colors min-[881px]:max-lg:text-sm xl:min-h-14 xl:px-6"
            >
              {hero.secondary} <ArrowDown aria-hidden="true" size={18} className="text-orange-500 motion-safe:transition-transform motion-safe:group-hover:translate-y-1" />
            </Link>
          </div>
          <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-pretty text-white/75">
            <CircleCheck size={16} aria-hidden="true" className="mt-1 shrink-0 text-orange-500" />
            {hero.note}
          </p>
        </div>
        <HeroAudience />
      </div>
    </section>
  )
}
