import { CTA } from '@/config/cta'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarCheck,
  LogIn,
  Sparkles,
  Users,
} from 'lucide-react'
import SkoolLogo from '@/components/ui/SkoolLogo'

const benefits = [
  {
    icon: Users,
    title: 'Promote your community',
    text: 'I pair your LinkedIn headline and Featured link with a page that previews a real lesson, discussion or event from your community.',
  },
  {
    icon: LogIn,
    title: 'Onboard new members',
    text: 'I connect sign-up to a welcome message and one first activity, like sharing a project for feedback. New members know where to start.',
  },
  {
    icon: Sparkles,
    title: 'Grow paid memberships',
    text: 'I show what’s free, what your paid tier adds and what it costs. Members see an upgrade invitation when the extra support is relevant.',
  },
  {
    icon: CalendarCheck,
    title: 'Keep members active',
    text: 'I plan follow-ups around milestones and recurring events. We use sign-ups, first contributions, upgrades and renewals to decide what to improve.',
  },
]

export default function SkoolCommunity() {
  return (
    <section
      id="skool-community"
      aria-labelledby="skool-community-title"
      className="texture-grid neon-deep scroll-mt-28 border-b border-white/[0.06] section-padding"
    >
      <div className="container-custom">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <SkoolLogo decorative />
              <span className="text-sm font-semibold text-orange-500">Membership growth services</span>
            </div>
            <h2 id="skool-community-title" className="text-3xl font-bebas leading-tight text-white md:text-5xl">
              Grow <em className="text-orange-500">your Skool community</em> from LinkedIn.
            </h2>
            <p className="mt-5 leading-relaxed text-white/74">
              I help you attract the right people to your free or paid community, guide
              them through sign-up and give them a reason to come back.
            </p>
            <p className="mt-4 leading-relaxed text-white/80">
              You run the community. I build the page and the onboarding steps that
              help you scale membership without relying on one-to-one introductions.
            </p>
          </div>

          <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="border-t border-orange-500/25 pt-5">
                <benefit.icon size={23} aria-hidden="true" className="mb-4 text-orange-500" />
                <h3 className="text-lg font-semibold text-white">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/72">{benefit.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div id="skool-community-link" className="mt-10 flex scroll-mt-28 flex-col gap-5 border-t border-white/10 pt-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-white/68">
            Send your LinkedIn profile and, if you have one, your sign-up page.
            I’ll email one fix to try. Onboarding, upgrades and retention sequences are
            custom add-ons to the website sprint.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href={CTA.freeReview.href}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-background hover:bg-white transition-shadow hover:shadow-glow-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
            >
              {CTA.freeReview.label} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/contact#add-ons" className="inline-flex min-h-11 items-center gap-2 text-orange-500 hover:underline">
              Discuss Skool onboarding <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
