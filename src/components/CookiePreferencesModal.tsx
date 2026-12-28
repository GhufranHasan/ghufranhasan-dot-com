'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { useActivity } from '@/components/ActivityTrackerProvider'
import { saveConsent } from '@/lib/consent'

function Preferences({ close }: { close: () => void }) {
  const { consent, restricted } = useActivity()
  const dialog = useRef<HTMLDialogElement>(null)
  const [analytics, setAnalytics] = useState(!!consent?.analytics)
  const [marketing, setMarketing] = useState(!!consent?.marketing)
  useEffect(() => {
    const node = dialog.current!
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    node.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = overflow
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  const save = () => {
    saveConsent({ analytics, marketing })
    close()
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="cookie-preferences-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      data-no-track
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-orange-400/35 bg-purple-950 p-5 text-white shadow-2xl backdrop:bg-black/75 sm:p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="cookie-preferences-title" className="text-xl font-semibold">
          Cookie preferences
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close cookie preferences"
          title="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/20"
        >
          <X size={20} />
        </button>
      </div>
      <p className="mt-3 text-sm leading-6 text-white/75">
        Your choice lasts up to 180 days. You can change it here at any time.{' '}
        <Link href="/privacy" className="text-orange-300 underline">
          Privacy notice
        </Link>
      </p>
      {restricted && (
        <p className="mt-4 text-sm leading-6 text-orange-200">
          Do Not Track or Global Privacy Control is enabled. Optional categories remain off.
        </p>
      )}
      <div className="mt-5 divide-y divide-white/15">
        <label className="flex items-start justify-between gap-4 py-4">
          <span>
            <span className="block font-semibold">Necessary (always on)</span>
            <span className="mt-1 block text-sm leading-6 text-white/70">
              Remembers privacy choices. Forms and secure owner sign-in work without analytics.
            </span>
          </span>
          <input
            type="checkbox"
            checked
            disabled
            className="mt-1 h-5 w-5 shrink-0 accent-orange-500"
          />
        </label>
        <label className="flex items-start justify-between gap-4 py-4">
          <span>
            <span className="block font-semibold">Analytics</span>
            <span className="mt-1 block text-sm leading-6 text-white/70">
              First-party activity, optional Google Analytics and next-step suggestions. No contact
              fields or form answers.
            </span>
          </span>
          <input
            type="checkbox"
            checked={analytics && !restricted}
            disabled={restricted}
            onChange={(event) => setAnalytics(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-orange-500"
          />
        </label>
        <label className="flex items-start justify-between gap-4 py-4">
          <span>
            <span className="block font-semibold">Marketing</span>
            <span className="mt-1 block text-sm leading-6 text-white/70">
              Limited campaign codes and referring host, only when analytics is also enabled. No
              advertising or retargeting pixels are installed.
            </span>
          </span>
          <input
            type="checkbox"
            checked={marketing && !restricted}
            disabled={restricted}
            onChange={(event) => setMarketing(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-orange-500"
          />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={save}
          className="min-h-11 rounded-md bg-orange-500 px-5 py-3 font-semibold text-purple-950"
        >
          Save Preferences
        </button>
        <button
          type="button"
          onClick={() => {
            saveConsent({ analytics: false, marketing: false })
            close()
          }}
          className="min-h-11 rounded-md border border-orange-400 px-5 py-3 font-semibold text-orange-200"
        >
          Essential Only
        </button>
      </div>
    </dialog>
  )
}
export default function CookiePreferencesModal() {
  const { preferencesOpen, closePreferences } = useActivity()
  return preferencesOpen ? <Preferences close={closePreferences} /> : null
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
      Cookie settings
    </button>
  )
}
