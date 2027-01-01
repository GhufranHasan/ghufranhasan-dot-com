'use client'

import { useEffect, useRef, useState } from 'react'
import { contactEmail } from '@/data/enquiries'
import { submit, tokenPattern } from '@/lib/newsletter/shared'

const actionClass = 'mt-7 inline-flex min-h-12 items-center justify-center rounded-lg bg-orange-500 px-6 py-3 font-semibold text-background hover:bg-white disabled:cursor-progress'

export default function Confirm() {
  const token = useRef('')
  const [state, setState] = useState('loading')
  useEffect(() => {
    if (token.current) return
    const value = window.location.hash.slice(1)
    window.history.replaceState(window.history.state, '', window.location.pathname)
    if (tokenPattern.test(value)) token.current = value
    setState(token.current ? 'ready' : 'expired')
  }, [])

  async function confirm() {
    if (!token.current || state === 'pending') return
    setState('pending')
    const result = await submit({ action: 'confirm', token: token.current })
    if (['confirmed', 'suppressed', 'expired'].includes(result)) token.current = ''
    setState(result)
  }

  const done = state === 'confirmed'
  const expired = state === 'expired' || state === 'invalid'
  const suppressed = state === 'suppressed'

  return (
    <>
      <h1 aria-live="polite" className="mt-4 font-bebas text-4xl leading-tight text-balance md:text-5xl">
        {done ? 'You’re subscribed.' : expired ? 'This link is invalid or has expired.'
          : suppressed ? 'Email delivery is turned off.' : 'Confirm your subscription'}
      </h1>
      <p className="mt-5 leading-7 text-pretty text-white/80">
        {done ? 'Look for a welcome note from Ghufran Hasan.'
          : expired ? 'If you’ve already confirmed, you’re all set. Otherwise, request a fresh link.'
          : suppressed ? 'Your previous opt-out is still in place. Contact me if you’d like help changing it.'
          : 'Get two emails a month about improving your LinkedIn profile and website. You can unsubscribe at any time.'}
      </p>
      {suppressed ? (
        <a href={'mailto:' + contactEmail} className={actionClass}>Email Ghufran Hasan</a>
      ) : done || expired ? (
        <a href={done ? '/' : '/#newsletters'} className={actionClass}>{done ? 'Back to the homepage' : 'Request a new link'}</a>
      ) : (
        <button type="button" className={actionClass} disabled={state === 'loading' || state === 'pending'} onClick={confirm}>
          {state === 'pending' ? 'Confirming…' : 'Confirm subscription'}
        </button>
      )}
      <p role="status" className="mt-4 text-white empty:hidden">
        {state === 'limited' ? 'Too many attempts. Please try again in a minute.' :
          ['retry', 'unavailable'].includes(state) ? 'I couldn’t confirm your subscription. Please try again.' : ''}
      </p>
    </>
  )
}
