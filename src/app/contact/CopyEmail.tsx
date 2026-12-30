'use client'

import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { contactEmail } from '@/data/enquiries'

export default function CopyEmail() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return
    const reset = window.setTimeout(() => setMessage(''), 3000)
    return () => window.clearTimeout(reset)
  }, [message])

  return (
    <span className="group relative inline-flex shrink-0">
      <button
        type="button"
        aria-label="Copy email address"
        className="grid size-11 cursor-pointer place-items-center rounded-lg text-white/75 hover:bg-orange-500/10 hover:text-orange-500"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(contactEmail)
            setMessage('Email copied')
          } catch {
            setMessage('Select the address to copy it')
          }
        }}
      >
        {message === 'Email copied'
          ? <Check size={17} aria-hidden="true" className="text-orange-500" />
          : <Copy size={17} aria-hidden="true" />}
      </button>
      <span role="status" className="sr-only">{message}</span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-full z-10 w-max rounded-md border border-white/15 bg-purple-950 px-3 py-2 text-sm text-white ${message ? '' : 'invisible group-hover:visible group-focus-within:visible'}`}
      >
        {message || 'Copy email address'}
      </span>
    </span>
  )
}
