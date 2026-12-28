'use client'

import Link from 'next/link'
import { SlidersHorizontal } from 'lucide-react'
import { useActivity } from '@/components/ActivityTrackerProvider'
import { saveConsent } from '@/lib/consent'

export default function CookieBanner() {
  const { ready, consent, restricted, openPreferences } = useActivity()
  if (!ready || consent) return null
  return (
    <aside
      aria-label="Cookie consent"
      data-no-track
      className="site-cookie-banner fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-6xl rounded-lg border border-orange-400/40 bg-purple-950 p-4 shadow-2xl sm:inset-x-4 sm:bottom-4 sm:p-5 print:hidden"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 className="text-base font-semibold text-white">Your privacy, your choice</h2>
          <p className="mt-1 text-sm leading-6 text-white/75">
            Optional analytics help understand visits and suggest a next step. Marketing stores
            limited campaign attribution. Both stay off until you choose.{' '}
            <Link
              href="/privacy"
              prefetch={false}
              className="text-orange-300 underline underline-offset-4"
            >
              Privacy notice
            </Link>
          </p>
          {restricted && (
            <p className="mt-2 text-sm text-orange-200">
              Your browser privacy signal keeps optional tracking off.
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveConsent({ analytics: false, marketing: false })}
            className="min-h-11 rounded-md border border-orange-400 px-4 py-2 text-sm font-semibold text-orange-200"
          >
            Essential Only
          </button>
          <button
            type="button"
            disabled={restricted}
            onClick={() => saveConsent({ analytics: true, marketing: true })}
            className="min-h-11 rounded-md border border-orange-400 px-4 py-2 text-sm font-semibold text-orange-200 disabled:opacity-45"
          >
            Accept All
          </button>
          <button
            type="button"
            onClick={openPreferences}
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 py-2 text-sm text-white underline underline-offset-4"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Customize Preferences
          </button>
        </div>
      </div>
    </aside>
  )
}
