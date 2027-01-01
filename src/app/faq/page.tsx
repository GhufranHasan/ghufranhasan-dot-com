import { CTA } from '@/config/cta'
import { createPageMetadata } from '@/lib/seo/metadata'
import Link from 'next/link'
import { ArrowRight, HelpCircle, MessageCircle } from 'lucide-react'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import FAQCards from '@/components/ui/FAQCards'
import SectionBadge from '@/components/ui/SectionBadge'
import { faqs, getFaqPlainAnswer } from '@/data/faqs'
import JsonLd from '@/components/JsonLd'

export const metadata = createPageMetadata({
  title: 'Web Development & LinkedIn FAQs',
  description: 'Answers about web development, inbound LinkedIn enquiries, the free review, $300 audit, website sprint and growth services for your Skool community.',
  path: "/faq",
})

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: getFaqPlainAnswer(faq),
    },
  })),
}

export default function FAQPage() {
  return (
    <>
      <JsonLd data={faqSchema} />

      <article className="pt-20">
        <header className="texture-grid neon-deep border-b border-orange-500/20 py-10 md:py-14">
          <div className="container-custom">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/#home' },
                { label: 'FAQ', href: '/faq' },
              ]}
            />
            <div className="mx-auto max-w-4xl text-center">
              <SectionBadge icon={HelpCircle} className="mb-6">
                Full FAQ
              </SectionBadge>
              <h1 className="text-4xl font-bebas leading-tight text-balance text-white md:text-6xl">
                Questions about development and LinkedIn conversion
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-white/70">
                Compare scope, timing and pricing for a website, a LinkedIn funnel
                or a plan to grow your free or paid Skool community.
              </p>
            </div>
          </div>
        </header>

        <section id="faqs" aria-label="Frequently asked questions" className="texture-dots neon-purple scroll-mt-20 py-10 md:py-16">
          <div className="container-custom max-w-4xl">
            <FAQCards items={faqs} heading="h2" />
          </div>
        </section>

        <div className="neon-deep py-7"><div className="container-custom flex flex-wrap gap-6"><Link href="/pricing#compare" className="inline-flex min-h-11 items-center text-orange-300 hover:underline">Compare the free review, $300 audit and sprint</Link><Link href="/contact#development" className="inline-flex min-h-11 items-center text-orange-300 hover:underline">Send a development brief without LinkedIn</Link></div></div>
        <section className="texture-band neon-deep py-16 md:py-20">
          <div className="container-custom">
            <div className="mx-auto max-w-3xl rounded-2xl border border-orange-500/25 bg-purple-950/55 p-7 text-center md:p-10">
              <MessageCircle size={26} className="mx-auto text-orange-400" />
              <h2 className="mt-5 text-3xl font-bebas text-white md:text-5xl">
                Still want a direct read on your own path?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-white/68">
                I’ll review your LinkedIn profile and, if you have one, your website.
                You’ll get one practical fix by email.
              </p>
              <Link
                href={CTA.freeReview.href}
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-7 py-4 font-bold text-background hover:bg-white transition-all hover:shadow-glow-hover"
              >
                {CTA.freeReview.label}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </article>
    </>
  )
}
