'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useActivity } from '@/components/ActivityTrackerProvider'
import { saveConsent } from '@/lib/consent'
import { cn } from '@/lib/utils'
import { privacy } from '@/data/conversion'

const choiceClass =
  'min-h-11 rounded-md border border-orange-400/60 px-3 py-2 text-sm font-semibold text-orange-200 hover:bg-orange-500/10 disabled:opacity-50'
const off = { analytics: false, marketing: false }

export default function CookieBanner({
  contained = false,
  compact = false,
}: {
  contained?: boolean
  compact?: boolean
}) {
  const { ready, consent, restricted, unavailable, preferencesOpen, openPreferences, closePreferences } =
    useActivity()
  const [failed, setFailed] = useState(false)
  const preferences = useRef<HTMLFieldSetElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!preferencesOpen) return
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const panel = preferences.current
    panel?.focus({ preventScroll: true })
    panel?.scrollIntoView({ block: 'center' })
  }, [preferencesOpen])

  function close() {
    closePreferences()
    setFailed(false)
    if (opener.current?.isConnected) opener.current.focus()
  }

  function save(choices: typeof off) {
    try {
      saveConsent(choices, preferencesOpen ? 'preferences' : 'banner')
      setFailed(false)
      if (preferencesOpen) close()
    } catch {
      setFailed(true)
    }
  }

  if (!ready || (consent && !preferencesOpen)) return null
  return (
    <aside
      id="cookie-choices"
      aria-label="Cookie consent"
      data-no-track
      className={cn(
        'site-cookie-banner my-5 w-full scroll-mt-24 pb-[env(safe-area-inset-bottom)] print:hidden',
        !contained && 'container-custom',
        compact && 'max-sm:my-3'
      )}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && preferencesOpen) close()
      }}
    >
      <div className={cn('rounded-lg border border-white/15 bg-purple-950 p-4 sm:px-6', compact && 'max-sm:p-3')}>
        <div className={cn('flex flex-wrap items-center justify-between gap-4', compact && 'max-sm:gap-3')}>
          <div>
            <h2 className="font-semibold text-white">{privacy.title}</h2>
            <p className={cn('mt-1 text-sm leading-6 text-white/75', compact && 'max-sm:leading-5')}>
              {privacy.body}{' '}
              <Link
                href="/privacy"
                prefetch={false}
                className="text-orange-300 underline underline-offset-4"
              >
                Privacy notice
              </Link>
            </p>
            {restricted && (
              <p className="mt-1 text-sm text-orange-200">
                {unavailable ? 'Privacy check unavailable. Optional tracking stays off.' : 'Your browser privacy signal keeps optional tracking off.'}
              </p>
            )}
          </div>
          <div className={cn('flex flex-wrap gap-2', compact && 'max-sm:w-full max-sm:[&>button]:flex-auto max-sm:[&>button]:px-2')}>
            <button type="button" className={choiceClass} onClick={() => save(off)}>
              {privacy.reject}
            </button>
            <button
              type="button"
              className={choiceClass}
              disabled={restricted}
              onClick={() => save({ analytics: true, marketing: true })}
            >
              {privacy.accept}
            </button>
            <button
              type="button"
              className={choiceClass}
              aria-expanded={preferencesOpen}
              aria-controls={preferencesOpen ? 'cookie-preferences' : undefined}
              onClick={() => {
                if (preferencesOpen) close()
                else {
                  setFailed(false)
                  openPreferences()
                }
              }}
            >
              {privacy.edit}
            </button>
          </div>
        </div>
        {preferencesOpen && (
          <Preferences
            key={consent?.updatedAt ?? 'new'}
            panel={preferences}
            initial={consent ?? off}
            restricted={restricted}
            save={save}
            close={close}
          />
        )}
        {failed && (
          <p role="alert" className="mt-3 text-orange-500">
            {privacy.error}
          </p>
        )}
      </div>
    </aside>
  )
}

function Preferences({
  panel,
  initial,
  restricted,
  save,
  close,
}: {
  panel: React.RefObject<HTMLFieldSetElement | null>
  initial: typeof off
  restricted: boolean
  save: (choice: typeof off) => void
  close: () => void
}) {
  const [analytics, setAnalytics] = useState(initial.analytics)
  const [marketing, setMarketing] = useState(initial.marketing)
  return (
    <fieldset
      id="cookie-preferences"
      ref={panel}
      tabIndex={-1}
      className="mt-5 min-w-0 scroll-mt-24 border-t border-white/15 text-sm leading-6"
    >
      <legend className="pr-3 font-semibold">Cookie preferences</legend>
      <p className="my-2 text-white/75">{privacy.necessary} Your choice lasts up to 180 days.</p>
      <label className="flex min-h-11 items-center gap-3 py-2">
        <input
          type="checkbox"
          name="analytics"
          className="size-5 shrink-0 accent-orange-500"
          disabled={restricted}
          checked={!restricted && analytics}
          onChange={(event) => {
            setAnalytics(event.target.checked)
            if (!event.target.checked) setMarketing(false)
          }}
        />
        <span>
          <strong>{privacy.analytics}</strong> · {privacy.analyticsHelp}
        </span>
      </label>
      <label className="flex min-h-11 items-center gap-3 py-2">
        <input
          type="checkbox"
          name="marketing"
          className="size-5 shrink-0 accent-orange-500"
          disabled={restricted || !analytics}
          checked={!restricted && analytics && marketing}
          onChange={(event) => setMarketing(event.target.checked)}
        />
        <span>
          <strong>{privacy.marketing}</strong> · {privacy.marketingHelp}
        </span>
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          className="min-h-11 rounded-md bg-orange-500 px-4 font-semibold text-purple-950"
          onClick={() => save({ analytics, marketing })}
        >
          {privacy.save}
        </button>
        <button
          type="button"
          className={choiceClass}
          aria-label="Close cookie preferences"
          onClick={close}
        >
          Cancel
        </button>
      </div>
    </fieldset>
  )
}

export function CookieSettingsButton() {
  const { openPreferences } = useActivity()
  return (
    <button
      type="button"
      onClick={openPreferences}
      data-no-track
      className="min-h-11 text-left text-orange-300 underline-offset-4 hover:underline"
    >
      {privacy.settings}
    </button>
  )
}
