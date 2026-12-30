import type { ReactNode } from 'react'
import { MessageCircle } from 'lucide-react'
import FAQCards from '@/components/ui/FAQCards'
import SectionBadge from '@/components/ui/SectionBadge'
import type { FAQItem } from '@/data/faqs'

export default function ServiceQuestions({ title, items, children }: {
  title: string
  items: FAQItem[]
  children: ReactNode
}) {
  return (
    <section id="faqs" aria-labelledby="faq-title" className="texture-dots neon-purple scroll-mt-20 border-y border-white/10 py-16 lg:py-24">
      <div className="container-custom grid items-start gap-7 lg:grid-cols-[1fr_1.8fr] lg:gap-12 xl:gap-20">
        <div className="lg:sticky lg:top-28">
          <SectionBadge icon={MessageCircle}>Common questions</SectionBadge>
          <h2 id="faq-title" className="mt-5 max-w-xl font-bebas text-3xl leading-tight text-balance text-white md:text-4xl xl:text-5xl">
            {title}
          </h2>
          {children}
        </div>
        <FAQCards items={items} heading="h3" />
      </div>
    </section>
  )
}
