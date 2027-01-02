'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { intake } from '@/data/conversion'
import {
  empty,
  fieldNames,
  limits,
  sendReview,
  validate,
  type Fields,
  type Issues,
} from '@/lib/freeReview'
import { trackSiteEvent } from '@/lib/siteEventClient'

export default function FreeReviewForm() {
  const [values, change] = useState<Fields>(empty)
  const [wait, setWait] = useState(0)
  const [issues, setIssues] = useState<Issues>({})
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const inflight = useRef<AbortController | null>(null)
  const id = useRef('')
  const msg = useRef<HTMLParagraphElement>(null)
  useEffect(
    () => () => {
      inflight.current?.abort()
      inflight.current = null
    },
    []
  )
  useEffect(() => {
    if (state === 'saved') msg.current?.focus()
  }, [state])
  function edit(name: keyof Fields, value: string) {
    change({ ...values, [name]: value })
    setIssues({ ...issues, [name]: undefined })
    id.current = ''
    setState('idle')
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (inflight.current || state === 'saved') return
    setWait(0)
    const form = e.currentTarget
    function mark(fields: Issues) {
      setIssues(fields)
      setState('error')
      const first = fieldNames.find((k) => fields[k])
      if (first) (form.elements.namedItem(first) as HTMLInputElement)?.focus()
    }
    const { fields, data } = validate(values)
    if (Object.keys(fields).length) {
      mark(fields)
      return
    }
    if (new FormData(form).get('company')) {
      setState('error')
      return
    }
    const controller = new AbortController()
    inflight.current = controller
    setState('saving')
    setIssues({})
    const timer = window.setTimeout(() => {
      controller.abort()
      if (inflight.current === controller) {
        inflight.current = null
        setState('error')
      }
    }, 20000)
    try {
      id.current ||= crypto.randomUUID()
      const result = await sendReview(data, id.current, controller.signal)
      if (controller.signal.aborted) return
      if (result.status === 'saved') {
        change({ ...empty })
        setState('saved')
        trackSiteEvent({
          eventType: 'form_submission',
          eventName: 'generate_lead',
          sectionId: 'request-audit',
          metadata: { form: 'audit_request', intent: 'review' },
        })
      } else {
        setWait(result.retryAfter || 0)
        mark(result.fields ?? {})
      }
    } catch {
      if (!controller.signal.aborted) setState('error')
    } finally {
      window.clearTimeout(timer)
      if (inflight.current === controller) inflight.current = null
    }
  }
  if (state === 'saved')
    return (
      <p
        className="rounded-lg border border-orange-400/40 bg-purple-950/70 p-6 text-lg font-semibold text-orange-200"
        role="status"
        tabIndex={-1}
        ref={msg}
      >
        {intake.saved}
      </p>
    )
  return (
    <form
      id="gx-free"
      className="min-w-0 space-y-3 rounded-lg border border-orange-400/30 bg-purple-950/65 p-4 sm:space-y-4 sm:p-6"
      data-form-kind="audit_request"
      onSubmit={submit}
      noValidate
      method="post"
      action="/api/reviews/free"
      aria-busy={state === 'saving'}
    >
      <input
        type="text"
        hidden
        tabIndex={-1}
        name="company"
        autoComplete="off"
        aria-hidden="true"
      />
      {fieldNames.map((k) => {
        const note = k === 'websiteUrl' ? 'gx-optional' : ''
        const error = issues[k] ? 'gx-err-' + k : ''
        return (
          <div key={k}>
            <label className="block text-sm font-medium leading-5" htmlFor={'gx-' + k}>
              {intake[k]}
            </label>
            <input
              className="mt-1 min-h-11 w-full scroll-mt-28 rounded-md border border-white/25 bg-background/75 px-3 py-2 text-base text-white placeholder:text-white/50 focus:border-orange-400 focus:outline-2 focus:outline-orange-400 aria-invalid:border-red-300 sm:mt-1.5"
              id={'gx-' + k}
              name={k}
              type={k === 'email' ? 'email' : 'url'}
              inputMode={k === 'email' ? 'email' : 'url'}
              autoComplete={k === 'email' ? 'email' : k === 'websiteUrl' ? 'url' : 'off'}
              autoCapitalize="none"
              spellCheck={false}
              value={values[k]}
              onChange={(e) => edit(k, e.target.value)}
              required={k !== 'websiteUrl'}
              maxLength={limits[k]}
              readOnly={state === 'saving'}
              placeholder={k === 'linkedinUrl' ? 'https://linkedin.com/in/name' : undefined}
              aria-invalid={!!issues[k]}
              aria-describedby={[note, error].filter(Boolean).join(' ') || undefined}
            />
            {note && (
              <p className="mt-2 text-sm leading-5 text-white/70" id={note}>
                {intake.hint}
              </p>
            )}
            {issues[k] && (
              <p className="mt-2 text-sm text-red-200" id={error}>
                {issues[k]}
              </p>
            )}
          </div>
        )
      })}
      {state === 'error' && (
        <p className="mt-2 text-sm text-red-200" role="alert">
          {wait ? `Too many requests. Try again in ${Math.ceil(wait / 60)} min. Your details are still here.` : Object.values(issues).some(Boolean) ? intake.invalid : intake.fail}
        </p>
      )}
      <button
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-orange-500 px-3 py-3 font-semibold text-purple-950 hover:bg-orange-600 disabled:opacity-65"
        type="submit"
        disabled={state === 'saving'}
      >
        {state === 'saving' ? intake.busy : intake.submit}
        <ArrowRight size={17} aria-hidden="true" />
      </button>
      <p className="mt-2 text-sm leading-5 text-white/70">
        {intake.notice} Supabase stores requests. Resend handles email.{' '}
        <Link href="/privacy" className="text-orange-300 underline">
          {intake.privacy}
        </Link>
      </p>
    </form>
  )
}
