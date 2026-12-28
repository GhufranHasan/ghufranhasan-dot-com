import {
  ArrowRight,
  BookOpenCheck,
  Mail,
  MessageSquareText,
  Route,
  Users,
} from 'lucide-react'
import SkoolLogo from '@/components/ui/SkoolLogo'
import { SKOOL_COMMUNITY_URL } from '@/data/community'

const benefits = [
  {
    icon: MessageSquareText,
    title: 'Feedback, not a dead end',
    text: 'Direct feedback and Q&A during the sprint, with an ongoing place to ask about your conversion path after launch.',
  },
  {
    icon: BookOpenCheck,
    title: 'Useful assets you can reuse',
    text: 'LinkedIn-to-website templates, checklists, and a teardown archive to support your next improvements.',
  },
  {
    icon: Route,
    title: 'A clear community bridge',
    text: 'Step-by-step guidance for LinkedIn traffic, a focused website bridge page, and Skool onboarding when that path fits your offer.',
  },
  {
    icon: Users,
    title: 'Keep making progress',
    text: 'Peer accountability and practical conversion tips, without a constant content schedule or a course portal to manage.',
  },
]

export default function SkoolCommunity() {
  const communityIsConfigured = SKOOL_COMMUNITY_URL !== '/#skool-community-link'
  const AccessIcon = communityIsConfigured ? ArrowRight : Mail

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
              <span className="text-sm font-semibold text-orange-300">Why Skool is included</span>
            </div>
            <h2 id="skool-community-title" className="text-3xl font-bebas leading-tight text-white md:text-5xl">
              A clearer path should keep working after launch.
            </h2>
            <p className="mt-5 leading-relaxed text-white/74">
              A useful next step for interested visitors who are not ready to apply,
              and a support hub for clients who want to keep improving. Skool keeps
              the conversation going instead of leaving you stranded after the build.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/68">
              Your website sprint stands on its own. Community participation is
              optional, and you do not need to run a community of your own.
            </p>
          </div>

          <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="border-t border-orange-500/25 pt-5">
                <benefit.icon size={23} aria-hidden="true" className="mb-4 text-orange-400" />
                <h3 className="text-lg font-semibold text-white">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/72">{benefit.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-white/68">
            Free access by application. Starter resources with the $300 audit.
            Full access with the sprint. Support scope and response expectations
            are agreed before kickoff, not an unlimited implementation retainer.
          </p>
          <a
            href="/free-audit#request-audit"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-linear-to-r from-orange-500 to-orange-600 px-6 py-3 font-semibold text-white transition-shadow hover:shadow-glow-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
          >
            Request Free Review <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>

        <aside
          id="skool-community-link"
          aria-labelledby="skool-access-title"
          className="mt-7 flex scroll-mt-28 flex-col gap-4 border-l-2 border-orange-500/60 bg-orange-500/5 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h3 id="skool-access-title" className="font-semibold text-white">Interested in the Skool community?</h3>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-white/72">
              Ask about access to the free community or the resources included with
              your package. You do not need to request a website review just to ask.
            </p>
          </div>
          <a
            href={communityIsConfigured
              ? SKOOL_COMMUNITY_URL
              : 'mailto:ghufran@ghufranhasan.com?subject=Skool%20community%20access'}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg border border-orange-500/40 px-5 py-3 text-sm font-semibold text-orange-300 transition-colors hover:bg-orange-500/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
          >
            {communityIsConfigured ? 'Join the Skool Community' : 'Ask about community access'}
            <AccessIcon size={17} aria-hidden="true" />
          </a>
        </aside>
      </div>
    </section>
  )
}
