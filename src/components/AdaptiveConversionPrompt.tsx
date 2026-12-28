'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useActivity } from '@/components/ActivityTrackerProvider'
import { recommendAction } from '@/lib/conversion-engine'

export default function AdaptiveConversionPrompt() {
  const { consent, profile, preferencesOpen } = useActivity()
  const pathname = usePathname()
  const [dismissed, setDismissed] = useState(false)
  const action = recommendAction(profile)
  if (
    !consent?.analytics ||
    preferencesOpen ||
    !action ||
    dismissed ||
    ['/free-audit', '/thank-you', '/contact', '/privacy'].includes(pathname)
  )
    return null
  return (
    <aside
      aria-label="Suggested next step"
      data-adaptive-segment={action.segment}
      className="site-adaptive-prompt fixed bottom-4 left-4 right-4 z-[55] rounded-lg border border-orange-400/35 bg-purple-950 p-5 shadow-2xl sm:left-auto sm:w-96 print:hidden"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs font-semibold text-orange-300">Suggested next step</p>
        <button
          type="button"
          data-no-track
          aria-label="Dismiss suggested next step"
          title="Dismiss"
          onClick={() => setDismissed(true)}
          className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-white/75 hover:bg-white/10"
        >
          <X size={18} />
        </button>
      </div>
      <h2 className="text-lg font-semibold leading-7 text-white">{action.title}</h2>
      <p className="mt-2 text-sm leading-6 text-white/75">{action.description}</p>
      <Link
        href={action.href}
        prefetch={false}
        className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-md bg-orange-500 px-4 py-3 text-sm font-semibold text-purple-950"
      >
        {action.label}
        <ArrowRight size={17} className="shrink-0" aria-hidden="true" />
      </Link>
      <Link
        href={action.secondaryHref}
        prefetch={false}
        className="mt-2 inline-flex min-h-11 items-center text-sm text-orange-300 underline-offset-4 hover:underline"
      >
        {action.secondaryLabel}
      </Link>
    </aside>
  )
}
