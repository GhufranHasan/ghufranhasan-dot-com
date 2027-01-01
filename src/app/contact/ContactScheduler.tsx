'use client'

import { ArrowUpRight, CalendarCheck, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { contactEmail } from '@/data/enquiries'

const eventUrl = 'https://calendly.com/ghufranhasan/1-1-consultation-call'
const embedUrl = eventUrl + '?background_color=0a1332&text_color=fefefe&primary_color=ff8403'

export default function ContactScheduler({ branded }: { branded: boolean }) {
  const [state, setState] = useState<'closed' | 'loading' | 'ready' | 'failed'>('closed')
  const open = state !== 'closed'

  useEffect(() => {
    if (state !== 'loading') return
    const timeout = setTimeout(() => setState('failed'), 20000)
    return () => clearTimeout(timeout)
  }, [state])

  return (
    <section id="book-a-call" aria-labelledby="booking-title" className="neon-deep scroll-mt-24 py-14 md:py-20">
      <div className="container-custom">
        <div className="flex flex-col gap-7 md:flex-row md:items-center md:justify-between md:gap-12">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-sm font-semibold text-orange-500">
              <CalendarCheck size={21} aria-hidden="true" /> 30 minutes with Ghufran Hasan
            </p>
            <h2 id="booking-title" className="mt-4 font-bebas text-3xl leading-tight text-balance text-white md:text-4xl xl:text-5xl">
              Book a free <em className="text-orange-500">audit call.</em>
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-white/80">
              We’ll look at where prospects might hesitate between your LinkedIn profile and your website. Prefer a written review? No call required.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-stretch gap-2 text-center md:max-w-72">
            {branded && (
              <button type="button" aria-expanded={open} aria-controls="booking-panel"
                onClick={() => setState(open ? 'closed' : 'loading')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-background hover:bg-white motion-safe:transition-colors">
                {open ? 'Close calendar' : 'Show available times'}
                <ChevronDown size={18} aria-hidden="true" className={open ? 'rotate-180' : ''} />
              </button>
            )}
            <a target="_blank" rel="noopener noreferrer" href={eventUrl}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold motion-safe:transition-colors ${branded ? 'text-orange-500 hover:underline' : 'bg-orange-500 text-background hover:bg-white'}`}>
              {branded ? 'Open Calendly in a new tab' : 'Choose a time on Calendly'}
              <ArrowUpRight size={18} aria-hidden="true" className="shrink-0" />
            </a>
            {branded && <p className="text-sm text-white/75">Showing times loads Calendly and its cookie settings.</p>}
          </div>
        </div>
        {branded && (
          <div id="booking-panel" hidden={!open} className="mt-8 border-t border-orange-500/40 pt-6">
            <p role="status" className={state === 'ready' ? 'sr-only' : 'text-center text-white/80'}>
              {state === 'failed' ? (
                <>Can’t load the calendar. Open Calendly above or <a className="text-orange-500 underline" href={'mailto:' + contactEmail}>email me</a>.</>
              ) : state === 'loading' ? 'Loading available times…' : 'Calendar loaded.'}
            </p>
            {open && state !== 'failed' && (
              <div className="max-[355px]:-mx-4">
                <iframe title="Choose a time with Ghufran Hasan on Calendly" src={embedUrl}
                  className="block h-[760px] w-full rounded-lg border-0" referrerPolicy="no-referrer"
                  onLoad={() => setState('ready')} onError={() => setState('failed')} />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
