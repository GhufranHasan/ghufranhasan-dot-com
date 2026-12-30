'use client'

import { useEffect, useRef, useState } from 'react'
import { ChartLine, Check, ClipboardList, Clock, PenLine, Rocket, Route } from 'lucide-react'
import SectionBadge from '@/components/ui/SectionBadge'
import FunnelDiagrams from './FunnelDiagrams'

const steps = [
  {
    label: 'Audit',
    id: 'diagnosis',
    icon: ClipboardList,
    timeline: '1 day',
    title: 'Find where buyers hesitate',
    description: 'I follow your LinkedIn profile link, compare the promise with the landing page and test the enquiry form on mobile.',
    output: 'A diagnosis of the first point of friction and a list of priority fixes.',
  },
  {
    label: 'Map',
    id: 'strategy',
    icon: ChartLine,
    timeline: '1–2 days',
    title: 'Agree on one clear next step',
    description: 'We pick one goal for your page. A buyer needs to see your work before sending a brief. A future member needs to see what they can learn before joining.',
    output: 'A proposed headline, page outline and funnel map for your approval.',
  },
  {
    label: 'Build',
    id: 'implementation',
    icon: PenLine,
    timeline: '5–7 days',
    title: 'Write, design and build the page',
    description: 'I turn the outline into copy, a responsive page and a working form or booking flow. You can try the complete journey before it goes live.',
    output: 'A working preview of your conversion page on desktop and mobile.',
  },
  {
    label: 'Launch',
    id: 'launch',
    icon: Rocket,
    timeline: '1–2 days',
    title: 'Test the handoff and go live',
    description: 'I check the links, form delivery and tracking, then walk you through where enquiries arrive and how to spot drop-offs.',
    output: 'A live page, launch checklist and walkthrough.',
  },
]

export default function Process({ detailed = false }: { detailed?: boolean }) {
  const phases = useRef<HTMLOListElement>(null)
  const rail = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const Heading = detailed ? 'h2' : 'h3'

  useEffect(() => {
    const list = phases.current
    const nav = rail.current
    if (!list || !nav) return

    // Only inspect the four rows while the timeline is in view, once per frame.
    let frame = 0
    const update = () => {
      frame = 0
      const threshold = nav.getBoundingClientRect().bottom + Math.min(130, Math.max(56, innerHeight * 0.14))
      let current = 0
      for (const [index, row] of Array.from(list.children).entries()) {
        if (row.getBoundingClientRect().top > threshold) break
        current = index
      }
      setActive(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        schedule()
        window.addEventListener('scroll', schedule, { passive: true })
      } else {
        window.removeEventListener('scroll', schedule)
      }
    })
    observer.observe(list)
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section id="process" aria-label="Conversion sprint process" className="scroll-mt-20 bg-background pb-16 md:pb-20">
      <div className="container-custom">
        {!detailed && (
          <div className="grid gap-6 pt-16 md:pt-24 lg:grid-cols-2 lg:items-end">
            <div>
              <SectionBadge icon={Route}>My process</SectionBadge>
              <h2 className="mt-5 font-bebas text-4xl leading-tight text-white md:text-5xl">From audit to launch.</h2>
            </div>
            <p className="max-w-lg leading-7 text-white/75 lg:justify-self-end">
              A sprint takes about 10 business days once scope, access and materials are ready.
              These estimates show how that time is spent.
            </p>
          </div>
        )}
        <nav
          ref={rail}
          aria-label="Sprint phases"
          className="sticky top-20 z-20 mt-5 border-b border-white/15 bg-background py-4 md:py-6"
        >
          <div className="relative grid grid-cols-4">
            <div aria-hidden="true" className="absolute inset-x-[12.5%] top-[22px] h-px bg-white/30">
              <div
                className="h-0.5 origin-left bg-orange-500 motion-safe:transition-transform motion-safe:duration-300"
                style={{ transform: `scaleX(${active / (steps.length - 1)})` }}
              />
            </div>
            {steps.map(({ id, label }, index) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === index ? 'step' : undefined}
                className="group relative flex flex-col items-center gap-2 text-sm font-medium text-white hover:text-orange-500 focus-visible:outline-orange-500 sm:text-base"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-11 place-items-center rounded-full border font-semibold tabular-nums motion-safe:transition-colors ${index === active
                    ? 'border-orange-500 bg-orange-500 text-background ring-1 ring-orange-500 ring-offset-4 ring-offset-background'
                    : index < active
                      ? 'border-orange-500 bg-background text-orange-500'
                      : 'border-white/70 bg-background group-hover:border-orange-500'}`}
                >
                  {index < active ? <Check size={21} /> : `0${index + 1}`}
                </span>
                <span className={index <= active ? 'text-orange-500' : ''}>{label}</span>
              </a>
            ))}
          </div>
        </nav>
        <ol ref={phases}>
          {steps.map(({ id, icon: Icon, title, description, output, timeline, label }, index) => (
            <li key={id} id={id} tabIndex={-1} className="scroll-mt-52 border-b border-white/15 focus-visible:outline-orange-500 md:scroll-mt-56">
              <article className="grid gap-5 py-9 md:grid-cols-[1fr_2fr] md:gap-10 md:py-12">
                <div className="flex items-center gap-3 self-start md:gap-4">
                  <Icon aria-hidden="true" size={32} strokeWidth={1.5} className={index === active ? 'text-orange-500' : 'text-white/70'} />
                  <div className="flex flex-1 items-center justify-between md:block">
                    <p className="font-bebas text-xl font-medium">0{index + 1} / {label}</p>
                    <p className="flex items-center gap-1.5 text-sm text-white/75 md:mt-1">
                      <Clock size={14} aria-hidden="true" /> {timeline}
                    </p>
                  </div>
                </div>
                <div className="max-w-2xl">
                  <Heading className="font-bebas text-2xl leading-tight text-balance md:text-3xl">{title}</Heading>
                  <p className="mt-3 leading-7 text-white/75">{description}</p>
                  <p className="mt-4 leading-7">
                    <span className="font-semibold text-orange-500">You get: </span>{output}
                  </p>
                </div>
                {id === 'strategy' && <FunnelDiagrams />}
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
