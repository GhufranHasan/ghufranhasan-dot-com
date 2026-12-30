import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Globe, Linkedin, Users, UserRound } from 'lucide-react'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import SectionBadge from '@/components/ui/SectionBadge'
import portrait from '../../../public/images/ghufran-portrait.png'

const path = [
  { label: 'LinkedIn Profile', question: 'What promise earned the click?', icon: Linkedin },
  { label: 'Bridge Website', question: 'Can visitors see what they’ll get?', icon: Globe },
  { label: 'Skool Community', question: 'Why would your members return?', icon: Users },
]

export function AboutPortrait({ featured = false }: { featured?: boolean }) {
  return (
    <Image
      src={portrait}
      alt="Ghufran Hasan"
      sizes="(min-width: 1280px) 460px, (min-width: 768px) 38vw, 320px"
      loading={featured ? 'eager' : 'lazy'}
      className={`mx-auto h-auto w-full self-center object-contain [mask-image:linear-gradient(to_bottom,var(--color-background)_80%,transparent)] md:max-w-none ${
        featured ? 'max-w-[17rem] md:col-start-1 md:[grid-row:1/span_2] lg:[grid-row:1/span_3]' : 'max-w-xs xl:self-end'
      }`}
    />
  )
}

export function AboutPath({ heading: Heading }: { heading: 'h2' | 'h3' }) {
  return (
    <ol id="lead-path" className="grid scroll-mt-28 gap-5 border-y border-white/15 py-7 sm:grid-cols-3 lg:gap-7">
      {path.map(({ label, question, icon: Icon }, index) => (
        <li key={label} className="relative grid grid-cols-[2.75rem_1fr] gap-x-4 sm:block">
          <span className="row-span-2 grid size-11 place-items-center rounded-full border border-orange-500/50 bg-orange-500/10 text-orange-500">
            <Icon size={20} aria-hidden="true" />
          </span>
          {index < path.length - 1 && (
            <ArrowRight
              aria-hidden="true"
              className="absolute top-12 left-3.5 size-4 rotate-90 text-orange-500 sm:top-3 sm:right-1/4 sm:left-auto sm:size-5 sm:rotate-0"
            />
          )}
          <Heading className="font-medium text-white sm:mt-4">{label}</Heading>
          <p className="mt-1 text-sm leading-6 text-pretty text-white/75">{question}</p>
        </li>
      ))}
    </ol>
  )
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate scroll-mt-20 border-y border-white/10 bg-background">
      <BrandBackdrop />
      <div className="container-custom relative grid items-center gap-6 pt-10 md:grid-cols-[2fr_3fr] md:gap-10 md:pt-0 xl:gap-16">
        <AboutPortrait />
        <div className="pb-14 md:py-16 lg:py-20">
          <SectionBadge icon={UserRound}>About me</SectionBadge>
          <h2 id="about-title" className="mt-5 font-bebas text-4xl leading-tight font-medium text-white lg:text-5xl">
            I’m Ghufran Hasan<span className="text-orange-500">.</span>
          </h2>
          <p className="mt-3 max-w-xl font-medium leading-7 text-pretty text-white/85">
            I&apos;m the Software Engineer, Full Stack Next.js Web Developer, Personal Branding Strategist, Funnel Strategist.
          </p>
          <p className="mt-6 max-w-xl font-bebas text-2xl leading-snug text-pretty text-white lg:text-3xl">
            Your LinkedIn profile starts a conversation. <em className="text-orange-500">Your website should continue it.</em>
          </p>
          <p className="mt-4 max-w-xl leading-7 text-pretty text-white/80">
            I start with the question your visitor is already asking: “Is this for me?”
            I sharpen your LinkedIn message, write the page and build a clear path to
            a project enquiry or a first win in your Skool community.
          </p>
          <div className="mt-8">
            <AboutPath heading="h3" />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-7">
            <a href="#funnels" className="inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline">
              See my funnel diagrams <ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link className="inline-flex min-h-11 items-center gap-2 text-white/85 hover:text-orange-500" href="/about">
              More about me <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

