import Link from 'next/link'
import { ArrowRight, BadgeDollarSign, CheckCircle2 } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import { conversionOffers } from '@/data/offers'

export default function Packages({ detailed = false }: { detailed?: boolean }) {
  return (
    <section
      id="packages"
      className="texture-band neon-magenta border-b border-white/10 py-14 md:py-20"
    >
      <div className="container-custom">
        <div className="mb-9 max-w-3xl">
          <SectionBadge icon={BadgeDollarSign}>Pricing clarity</SectionBadge>
          <h2 className="mt-4 text-3xl font-bebas text-white md:text-4xl">
            Choose a review, a diagnosis or an implementation.
          </h2>
          <p className="mt-4 leading-7 text-white/75">
            Start with the decision you need to make. Each option has a different scope; none
            promises a guaranteed number of leads.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {conversionOffers.map((offer) => (
            <article
              key={offer.id}
              id={detailed ? offer.id : undefined}
              className={`relative flex scroll-mt-28 flex-col rounded-lg border p-6 transition-[border-color,box-shadow] hover:border-orange-400 ${offer.featured ? 'border-orange-500/60 bg-orange-500/10 shadow-glow' : 'border-white/15 bg-purple-950/45'}`}
            >
              <p className="text-xs font-semibold uppercase text-orange-300">
                {offer.featured ? 'Core offer / ' : ''}
                {offer.style}
              </p>
              <h3 className="mt-3 text-2xl font-bebas text-white">{offer.title}</h3>
              <p className="mt-3 text-2xl font-bold text-orange-400">{offer.price}</p>
              <p className="mt-4 flex-1 text-sm leading-7 text-white/75">{offer.description}</p>
              <ul className="mt-5 space-y-3 border-t border-white/10 pt-5">
                {offer.points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm leading-6 text-white/75">
                    <CheckCircle2
                      className="mt-1 shrink-0 text-orange-400"
                      size={15}
                      aria-hidden="true"
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-white/10 pt-5">
                <p className="text-sm font-semibold text-orange-300">{offer.community.label}</p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  {offer.community.description}
                </p>
              </div>
              <Link
                href={offer.href}
                className={`mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-center text-sm font-semibold ${offer.featured ? 'border-orange-500 bg-orange-500 text-purple-950 hover:bg-orange-600' : 'border-orange-500/40 text-white hover:bg-orange-500/10'}`}
              >
                {offer.cta}
                <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
              </Link>
              {offer.communityHref && (
                <Link
                  href={offer.communityHref}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm leading-6 text-orange-300 hover:underline"
                >
                  Apply for free community access{' '}
                  <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
                </Link>
              )}
            </article>
          ))}
        </div>
        {!detailed && (
          <Link
            href="/pricing"
            className="mt-7 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
          >
            Compare scope, inputs and timing <ArrowRight size={17} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  )
}
