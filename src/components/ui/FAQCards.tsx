'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import type { FAQItem } from '@/data/faqs'
import styles from './FAQCards.module.css'

const tabs = ['All', 'General', 'Services', 'Process'] as const
type FAQCardsProps = {
  items: FAQItem[]
  heading: 'h2' | 'h3'
  idPrefix?: string
  label?: string
  openFirst?: boolean
}

export default function FAQCards({
  items, heading, idPrefix = 'faq', label = 'Question categories', openFirst = true,
}: FAQCardsProps) {
  const [active, setActive] = useState(0)
  const tabList = useRef<HTMLDivElement>(null)
  const category = tabs[active]

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    let next = active
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = tabs.length - 1; break
      case 'ArrowLeft': next = (active + tabs.length - 1) % tabs.length; break
      case 'ArrowRight': next = (active + 1) % tabs.length; break
      default: return
    }
    event.preventDefault()
    setActive(next)
    tabList.current?.querySelectorAll('button')[next].focus()
  }

  return (
    <div className="min-w-0">
      <div
        ref={tabList}
        role="tablist"
        aria-label={label}
        className={styles.tabs}
      >
        <span aria-hidden="true" className={styles.indicator} style={{ transform: `translateX(${active * 100}%)` }} />
        {tabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            id={`${idPrefix}-tab-${tab}`}
            role="tab"
            aria-controls={`${idPrefix}-panel`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={navigate}
          >
            {tab}
          </button>
        ))}
      </div>
      <div
        id={`${idPrefix}-panel`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-${category}`}
        className="mt-5 space-y-4 sm:mt-7"
      >
        {items.map((faq, index) => (
          <Question
            key={faq.question}
            faq={faq}
            index={index}
            idPrefix={idPrefix}
            initiallyOpen={openFirst && index === 0}
            heading={heading}
            hidden={category !== 'All' && category !== faq.category}
          />
        ))}
      </div>
    </div>
  )
}

function Question({ faq, index, idPrefix, initiallyOpen, heading: Heading, hidden }: {
  faq: FAQItem
  index: number
  idPrefix: string
  initiallyOpen: boolean
  heading: FAQCardsProps['heading']
  hidden: boolean
}) {
  const [open, setOpen] = useState(initiallyOpen)
  const questionId = `${idPrefix}-question-${index}`
  const answerId = `${idPrefix}-answer-${index}`

  return (
    <div hidden={hidden} className={styles.card} data-open={open}>
      <Heading>
        <button
          type="button"
          id={questionId}
          aria-expanded={open}
          aria-controls={answerId}
          onClick={() => setOpen(!open)}
          className={styles.question}
        >
          <span aria-hidden="true" className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
          <span data-question>{faq.question}</span>
          <span aria-hidden="true" className={styles.icon}><Plus size={18} /></span>
        </button>
      </Heading>
      <div
        id={answerId}
        role="region"
        aria-labelledby={questionId}
        className={styles.answer}
      >
        <div className="overflow-hidden">
          <div className={styles.content}>
            {faq.answer.map((block, i) => block.kind === 'paragraph' ? (
              <p key={i}>{block.text}</p>
            ) : (
              <ul key={i} className="list-disc space-y-2 pl-5 marker:text-orange-400">
                {block.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
