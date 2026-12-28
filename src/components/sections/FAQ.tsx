'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import { homepageFaqs } from '@/data/faqs'

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  return (
    <section id="faqs" className="texture-dots neon-purple border-b border-white/10 py-14 md:py-20">
      <div className="container-custom max-w-4xl">
        <SectionBadge icon={MessageCircle}>Common questions</SectionBadge>
        <h2 className="mt-4 text-3xl font-bebas text-white md:text-4xl">
          Questions founders ask before fixing the funnel
        </h2>
        <div className="mt-8 divide-y divide-white/15 border-y border-white/15">
          {homepageFaqs.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <div key={faq.question}>
                <h3>
                  <button
                    id={`faq-question-${index}`}
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    className="flex w-full items-start justify-between gap-5 py-5 text-left text-white focus-visible:outline-2 focus-visible:outline-orange-400"
                  >
                    <span>
                      <span className="text-xs font-semibold text-orange-300">{faq.category}</span>
                      <span className="mt-2 block font-semibold leading-7">{faq.question}</span>
                    </span>
                    <ChevronDown
                      size={20}
                      aria-hidden="true"
                      className={`mt-3 shrink-0 text-orange-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </h3>
                <div
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  aria-hidden={!isOpen}
                  hidden={!isOpen}
                  className="space-y-4 pb-6 text-sm leading-7 text-white/75"
                >
                  {faq.answer.map((block, blockIndex) =>
                    block.kind === 'paragraph' ? (
                      <p key={blockIndex}>{block.text}</p>
                    ) : (
                      <ul
                        key={blockIndex}
                        className="list-disc space-y-2 pl-5 marker:text-orange-400"
                      >
                        {block.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <Link
          href="/faq"
          className="mt-6 inline-flex min-h-11 items-center gap-2 text-orange-300 hover:underline"
        >
          All development, review, audit and sprint questions{' '}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
