'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Copy, Mail } from 'lucide-react'
import { createBriefEmail, formatMvpBrief, mvpBriefPrompts as prompts } from '@/data/mvpBrief'

export default function MvpBrief() {
  const [answers, setAnswers] = useState<string[]>(prompts.map(() => ''))
  const [message, setMessage] = useState('')
  const brief = formatMvpBrief(answers)
  function sendBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      window.location.href = createBriefEmail(answers)
      setMessage(
        'Your email app can send this brief. No project answers have been stored on this website.'
      )
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Please complete all five prompts.')
    }
  }
  return (
    <section id="mvp-brief" className="texture-grid neon-deep scroll-mt-28 py-14 md:py-20">
      <div className="container-custom grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold text-orange-300">Development enquiry</p>
          <h2 className="mt-3 text-3xl font-bebas text-white md:text-4xl">
            A five-prompt MVP brief
          </h2>
          <p className="mt-4 leading-7 text-white/70">
            Define the smallest useful release. No LinkedIn account is needed. These answers stay in
            this page until you copy them or open your email app; please do not include passwords or
            confidential client data.
          </p>
          <Link
            href="/contact#development"
            className="mt-5 inline-flex min-h-11 items-center text-orange-300 hover:underline"
          >
            Prefer a direct project conversation?
          </Link>
        </div>
        <form onSubmit={sendBrief} data-form-kind="mvp_brief" className="grid gap-5">
          {prompts.map((prompt, i) => (
            <label key={prompt} className="text-sm font-semibold text-white">
              {prompt}
              <textarea
                required
                maxLength={400}
                rows={3}
                value={answers[i]}
                onChange={(event) =>
                  setAnswers((current) =>
                    current.map((value, index) => (index === i ? event.target.value : value))
                  )
                }
                className="mt-2 block w-full resize-y rounded-lg border border-orange-500/25 bg-purple-950/60 px-4 py-3 font-normal leading-6 text-white outline-none focus:border-orange-400"
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-semibold text-purple-950 hover:bg-orange-600"
            >
              <Mail size={18} aria-hidden="true" />
              Email my project brief
            </button>
            <button
              type="button"
              title="Copy project brief"
              disabled={answers.some((answer) => !answer.trim())}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(brief)
                  setMessage('Project brief copied.')
                } catch {
                  setMessage('Copy is unavailable. You can still open the brief in your email app.')
                }
              }}
              className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-orange-500/35 text-orange-300 disabled:opacity-40"
              aria-label="Copy project brief"
            >
              <Copy size={19} aria-hidden="true" />
            </button>
          </div>
          <p role="status" className="text-sm leading-6 text-white/70">
            {message}
          </p>
        </form>
      </div>
    </section>
  )
}
