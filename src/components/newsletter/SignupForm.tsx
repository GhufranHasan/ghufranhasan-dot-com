'use client'

import Link from 'next/link'
import { CircleCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { submit, validEmail } from '@/lib/newsletter/shared'
import { trackSiteEvent } from '@/lib/siteEventClient'

export default function SignupForm() {
  const [state, setState] = useState('idle')
  const pending = state === 'pending'
  const error = state === 'invalid' ? 'Enter a valid email address.'
    : state === 'limited' ? 'Too many attempts. Please try again in an hour.'
    : state === 'unavailable' ? 'Email signup is temporarily unavailable.'
    : state === 'retry' ? 'I couldn’t send the confirmation. Please try again.'
    : ''

  async function signup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    if (!validEmail(email)) {
      setState('invalid')
      event.currentTarget.querySelector<HTMLInputElement>('input[type=email]')?.focus()
      return
    }
    setState('pending')
    const result = await submit({ action: 'subscribe', email, website: String(data.get('website') || '') })
    setState(result)
    if (result === 'check_email') {
      trackSiteEvent({
        eventType: 'form_submission',
        eventName: 'Newsletter signup submitted',
        sectionId: 'newsletter',
        metadata: { form: 'newsletter' },
      })
    }
  }

  if (state === 'check_email') return (
    <div>
      <p role="status" className="flex items-start gap-3 text-white">
        <CircleCheck size={21} className="mt-0.5 shrink-0 text-orange-500" aria-hidden="true" />
        Check your inbox for a confirmation link. It expires in one hour.
      </p>
      <button type="button" className="mt-1 min-h-11 text-orange-500 hover:underline" onClick={() => setState('reset')}>Use a different email</button>
    </div>
  )

  return (
    <form method="post" action="/api/newsletter/subscribe" data-form-kind="newsletter" onSubmit={signup} noValidate aria-busy={pending}>
      <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
      <div className="flex flex-col gap-3 sm:max-md:flex-row lg:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">Email address for Conversion Notes</label>
        <input id="newsletter-email" name="email" required type="email" autoComplete="email" maxLength={254}
          placeholder="Your email address" readOnly={pending} autoFocus={state === 'reset'}
          aria-invalid={state === 'invalid'} aria-describedby="newsletter-status newsletter-privacy"
          onChange={() => { if (error) setState('idle') }}
          className="min-h-12 min-w-0 flex-auto rounded-lg border border-white/45 bg-background/40 px-4 text-white placeholder:text-white/70 focus:border-orange-500 aria-invalid:border-orange-500" />
        <button type="submit" disabled={pending} className="min-h-12 shrink-0 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-background hover:bg-white disabled:cursor-progress motion-safe:transition-colors">
          {pending ? 'Sending…' : 'Subscribe by email'}
        </button>
      </div>
      <p id="newsletter-status" role="status" className="mt-3 text-sm font-semibold text-white empty:hidden">{error}</p>
      <p id="newsletter-privacy" className="mt-3 text-sm leading-6 text-white/75">
        Confirm by email. Unsubscribe anytime. <Link className="text-white underline decoration-orange-500 underline-offset-4" href="/privacy">Privacy</Link>
      </p>
    </form>
  )
}
