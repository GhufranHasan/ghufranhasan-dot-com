import Link from 'next/link'
import { ArrowDown, ArrowRight, FileSearch, Linkedin, PenLine } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import HeroJourneyScene from '@/components/visuals/HeroJourneyScene'
import { hero, sample } from '@/data/conversion'
import { enquiryLinks } from '@/data/enquiries'

export default function Hero() {
  const emphasis = hero.headline.indexOf('qualified')
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="hero-editorial relative overflow-hidden border-b border-white/10 pb-9 pt-28 sm:pb-14 lg:pb-20 lg:pt-40"
    >
      <div className="hero-premium-bg" aria-hidden="true">
        <div className="hero-silk" />
        <div className="hero-scanline" />
        <div className="hero-vignette" />
      </div>
      <HeroJourneyScene />
      <div className="container-custom relative z-10 grid items-center gap-9 min-[881px]:grid-cols-[1.2fr_1fr] xl:gap-20">
        <div>
          <SectionBadge icon={Linkedin}>{hero.audience}</SectionBadge>
          <h1
            id="hero-title"
            className="hero-headline mt-5 font-bebas text-4xl leading-[1.08] font-medium text-white sm:text-5xl xl:text-6xl"
          >
            {hero.headline.slice(0, emphasis)}
            <span className="hero-gradient-text">{hero.headline.slice(emphasis)}</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 lg:text-lg">
            {hero.summary}
          </p>
          <div className="mt-6 flex flex-col gap-3 min-[641px]:flex-row min-[641px]:flex-wrap">
            <Link
              data-hero="free"
              href={enquiryLinks.review}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-center font-semibold text-purple-950 hover:bg-orange-600 hover:shadow-glow"
            >
              {hero.primary} <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link
              data-hero="sample"
              href="/#audit-examples"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-orange-400/60 px-5 py-3 text-center font-semibold text-white hover:bg-orange-500/10"
            >
              {hero.secondary} <ArrowDown aria-hidden="true" size={18} />
            </Link>
          </div>
          <p className="mt-4 text-sm leading-6 text-white/75">{hero.note}</p>
        </div>
        <aside
          aria-label="Example review excerpt"
          className="hidden rounded-lg border border-white/15 bg-purple-950/90 p-7 shadow-2xl min-[881px]:block xl:p-9"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-5">
            <span className="inline-flex items-center gap-2 font-semibold">
              <FileSearch aria-hidden="true" className="text-orange-400" size={21} />
              Sample review
            </span>
            <span className="text-sm text-white/65">Illustrative</span>
          </div>
          <dl className="mt-6 space-y-6">
            <div>
              <dt className="text-sm text-white/65">LinkedIn promise</dt>
              <dd className="mt-1 text-lg">{sample.profile}</dd>
            </div>
            <div>
              <dt className="text-sm text-white/65">Website today</dt>
              <dd className="mt-1 text-lg text-white/80 line-through decoration-orange-400/80">
                {sample.before}
              </dd>
            </div>
            <div className="border-l-2 border-orange-400 pl-5">
              <dt className="flex items-center gap-2 text-sm font-medium text-orange-300">
                <PenLine size={16} aria-hidden="true" />
                Suggested headline
              </dt>
              <dd className="mt-2 font-bebas text-2xl leading-tight xl:text-3xl">{sample.after}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
