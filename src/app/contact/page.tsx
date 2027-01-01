import { CTA } from '@/config/cta'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight, ArrowUpRight, FilePenLine, Linkedin, Mail, MessagesSquare, ScanSearch, Users,
} from 'lucide-react'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import SectionBadge from '@/components/ui/SectionBadge'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import { contactEmail, projectBriefUrl } from '@/data/enquiries'
import { socialLinks } from '@/data/socialLinks'
import { createPageMetadata } from '@/lib/seo/metadata'
import portrait from '../../../public/images/ghufran-portrait.png'
import CopyEmail from './CopyEmail'
import ContactScheduler from './ContactScheduler'

export const metadata = createPageMetadata({
  title: 'Contact Ghufran Hasan | Web Projects & LinkedIn',
  description:
    'Send Ghufran Hasan a website or app brief, request a free LinkedIn conversion review by email, or discuss growing your Skool community.',
  path: '/contact',
})

const options = [
  {
    id: 'development',
    icon: FilePenLine,
    title: CTA.development.label,
    text: 'Share what you want to build, who will use it, your budget and timing. I scope software projects individually. No LinkedIn profile needed.',
    href: '/nextjs-developer#mvp-brief',
    label: 'Plan my brief',
  },
  {
    id: 'conversion',
    icon: ScanSearch,
    title: 'LinkedIn conversion',
    text: 'Get one fix by email with a free review. For a deeper diagnosis or a page built for you, compare the $300 audit and the sprint from $1,200.',
    href: CTA.pricing.href,
    label: CTA.pricing.label,
  },
  {
    id: 'add-ons',
    icon: Users,
    title: 'Skool growth and add-ons',
    text: 'Tell me where new members drop off in your free or paid community. I can scope onboarding, upgrades, follow-ups, lead magnets and custom forms.',
    href: `mailto:${contactEmail}?subject=Conversion%20add-ons`,
    label: 'Discuss add-ons',
  },
]

export default function ContactPage() {
  return (
    <article>
      <header className="hero-editorial relative isolate bg-background pt-28">
        <BrandBackdrop />
        <div className="container-custom relative">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact', href: '/contact' }]} />
          <div className="grid items-center gap-x-8 md:grid-cols-[1.5fr_1fr] xl:gap-x-16">
            <div className="pb-8 md:py-10 lg:pb-16">
              <SectionBadge icon={MessagesSquare}>Contact Ghufran Hasan</SectionBadge>
              <h1 className="mt-5 font-bebas text-4xl leading-tight font-medium text-balance text-white sm:text-5xl lg:text-6xl xl:text-7xl">
                Let’s talk about <em className="block text-orange-500">your project.</em>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-pretty text-white/80 lg:text-lg lg:leading-8">
                Building a website or app? Send me a brief. If you’re already getting
                LinkedIn visits but too few enquiries, I’ll review the path and email
                you one fix to try.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={projectBriefUrl} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-background hover:bg-white motion-safe:transition-colors">
                  Send a project brief <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <Link href={CTA.freeReview.href} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg border border-white/30 bg-white/5 px-5 py-3 font-semibold text-white hover:border-orange-500 hover:text-orange-500 motion-safe:transition-colors">
                  {CTA.freeReview.label} <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-7 flex max-w-xl flex-wrap items-center gap-x-6 gap-y-1 border-t border-white/15 pt-4">
                <div className="flex min-w-0 items-center gap-1">
                  <a href={`mailto:${contactEmail}`} className="inline-flex min-h-11 min-w-0 items-center gap-2 text-sm text-white/85 hover:text-orange-500 sm:text-base">
                    <Mail size={17} className="shrink-0 text-orange-500" aria-hidden="true" />
                    <span className="break-all">{contactEmail}</span>
                  </a>
                  <CopyEmail />
                </div>
                <a
                  href={socialLinks.find(link => link.id === 'linkedin')?.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-white/85 hover:text-orange-500 sm:text-base"
                >
                  <Linkedin size={17} className="text-orange-500" aria-hidden="true" />
                  LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
            <Image
              src={portrait}
              alt="Ghufran Hasan"
              loading="eager"
              sizes="(min-width: 1280px) 420px, (min-width: 768px) 36vw, 240px"
              className="mx-auto h-auto w-full max-w-60 self-end object-contain [mask-image:linear-gradient(to_bottom,var(--color-background)_80%,transparent)] md:max-w-[26.25rem] md:self-center xl:self-end"
            />
          </div>
        </div>
      </header>

      <section aria-labelledby="contact-options" className="texture-dots neon-purple border-b border-white/10 py-14 md:py-20">
        <div className="container-custom grid items-start gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 id="contact-options" className="font-bebas text-3xl leading-tight text-balance text-white md:text-4xl xl:text-5xl">
              Where to <em className="text-orange-500">start.</em>
            </h2>
            <p className="mt-4 max-w-md leading-7 text-white/75">
              A few details help me understand the decision you want your visitors to make.
            </p>
            <Link href="/privacy" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-orange-500 hover:underline">
              Privacy and data handling <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="divide-y divide-white/15 border-y border-white/15">
            {options.map(({ id, icon: Icon, title, text, href, label }) => (
              <section key={id} id={id} className="grid scroll-mt-28 grid-cols-[auto_1fr] items-start gap-x-4 gap-y-2 py-6 target:border-l-2 target:border-orange-500 target:pl-4 sm:grid-cols-[auto_1fr_auto] sm:gap-x-6">
                <span className="grid size-11 place-items-center rounded-full border border-orange-500/40 bg-orange-500/10 text-orange-500">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bebas text-xl leading-snug font-medium text-white md:text-2xl">{title}</h3>
                  <p className="mt-2 max-w-lg leading-7 text-pretty text-white/75">{text}</p>
                </div>
                <div className="col-start-2 flex flex-wrap gap-x-5 sm:col-start-3 sm:flex-col sm:self-center">
                  <Link href={href} className="inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline">
                    {label} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  {id === 'development' && (
                    <a href={projectBriefUrl} className="inline-flex min-h-11 items-center gap-2 text-white/85 hover:text-orange-500">
                      Email my brief <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
      <ContactScheduler branded={process.env.CALENDLY_BRANDED_EMBED === 'true'} />
    </article>
  )
}
