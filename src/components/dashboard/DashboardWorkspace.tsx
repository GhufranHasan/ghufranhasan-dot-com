'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Activity, ArrowUpRight, Database, Gauge, Inbox, LineChart, LockKeyhole, Mail, Menu, RefreshCw, Settings2, ShieldCheck, X } from 'lucide-react'
import type { DashboardData } from '@/lib/supabase/dashboard'
import type { SocialSettingsState } from '@/lib/supabase/socialSettings'
import { dashboardHref, dashboardViewLabels, type DashboardViewName } from '@/lib/dashboard/navigation'
import DashboardView from '@/components/dashboard/DashboardView'
import SocialSettingsView from '@/components/dashboard/SocialSettingsView'
import { DashboardSessionContext, type DashboardSessionActions } from '@/components/dashboard/DashboardSession'

const groups = [
  { label: 'Workspace', items: [{ view: 'overview', icon: Gauge }, { view: 'analytics', icon: LineChart }] },
  { label: 'Audience', items: [{ view: 'leads', icon: Inbox }, { view: 'subscribers', icon: Mail }, { view: 'events', icon: Activity }] },
  { label: 'Manage', items: [{ view: 'database', icon: Database }, { view: 'settings', icon: Settings2 }] },
] as const
const periods = [1, 7, 14, 30, 90, 180, 365]

export default function DashboardWorkspace({ view, period, data, socialSettings }: {
  view: DashboardViewName
  period: number
  data?: DashboardData
  socialSettings?: SocialSettingsState
}) {
  const router = useRouter()
  const [isLocked, setIsLocked] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isRefreshing, startRefresh] = useTransition()
  const dirty = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  const lock = useCallback(async () => {
    setMenuOpen(false)
    setIsLocked(true)
    try {
      await fetch('/api/dashboard/logout', { method: 'POST' })
    } catch {
      // Conceal records immediately even when the network is unavailable.
    } finally {
      router.refresh()
    }
  }, [router])

  useEffect(() => {
    const idleMs = 30 * 60_000
    let lastActivity = Date.now()
    let locked = false
    let timer: ReturnType<typeof setTimeout>
    const expire = () => { if (!locked) { locked = true; void lock() } }
    const onActivity = () => {
      if (locked) return
      lastActivity = Date.now()
      clearTimeout(timer)
      timer = setTimeout(expire, idleMs)
    }
    const onReturn = () => { if (Date.now() - lastActivity >= idleMs) expire() }
    const events = ['pointerdown', 'keydown', 'scroll'] as const
    events.forEach((name) => window.addEventListener(name, onActivity, { passive: true }))
    document.addEventListener('visibilitychange', onReturn)
    window.addEventListener('pageshow', onReturn)
    const absoluteTimer = setTimeout(expire, 2 * 60 * 60_000)
    onActivity()
    return () => {
      clearTimeout(timer)
      clearTimeout(absoluteTimer)
      events.forEach((name) => window.removeEventListener(name, onActivity))
      document.removeEventListener('visibilitychange', onReturn)
      window.removeEventListener('pageshow', onReturn)
    }
  }, [lock])

  useEffect(() => {
    if (!menuOpen) return
    const element = dialog.current
    const previousFocus = menuButton.current
    const overflow = document.body.style.overflow
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onResize = () => { if (desktop.matches) setMenuOpen(false) }
    element?.showModal()
    document.body.style.overflow = 'hidden'
    desktop.addEventListener('change', onResize)
    return () => {
      element?.close()
      document.body.style.overflow = overflow
      desktop.removeEventListener('change', onResize)
      previousFocus?.focus()
    }
  }, [menuOpen])

  const request: DashboardSessionActions['request'] = async (url, options) => {
    const response = await fetch(url, options)
    if (response.status === 401) {
      setMenuOpen(false)
      setIsLocked(true)
      router.refresh()
      throw new Error('Your dashboard session expired. Sign in again.')
    }
    return response
  }
  const canLeave = () => !dirty.current || window.confirm('Discard your unsaved social link changes?')
  const onDirtyChange = useCallback((value: boolean) => { dirty.current = value }, [])
  const refresh = () => { if (canLeave()) startRefresh(() => router.refresh()) }
  const connected = data ? data.databaseStatus.length > 0 && data.databaseStatus.every((item) => item.status === 'connected') : socialSettings?.available

  const sidebar = (
    <>
      <Link href={dashboardHref('overview', period)} onNavigate={(event) => {
        if (!canLeave()) event.preventDefault()
        else setMenuOpen(false)
      }} className="flex items-center gap-3 px-3 py-5 text-white">
        <Image src="/images/brand-logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full border border-orange-500/40" />
        <span><span className="block text-xl font-bebas">Ghufran<span className="text-orange-400">.</span></span><span className="block text-xs text-white/50">Website admin</span></span>
      </Link>
      <nav aria-label="Dashboard" className="flex-1 space-y-6 px-2 py-4">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase text-white/55">{group.label}</p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.view}>
                  <Link href={dashboardHref(item.view, period)} prefetch={false}
                    aria-current={view === item.view ? 'page' : undefined}
                    onNavigate={(event) => { if (!canLeave()) event.preventDefault(); else setMenuOpen(false) }}
                    className={`flex min-h-11 items-center gap-3 rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-orange-400 ${view === item.view ? 'border-orange-400 bg-orange-500/12 text-orange-200' : 'border-transparent text-white/65 hover:bg-white/5 hover:text-white'}`}>
                    <item.icon size={18} aria-hidden="true" />{dashboardViewLabels[item.view]}
                    {item.view === 'leads' && data && <span className="ml-auto text-xs tabular-nums text-white/50">{data.auditRequests.length}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/8 p-4">
        <span className="mb-3 flex items-center gap-2 text-xs text-white/50"><ShieldCheck size={15} className="text-orange-400" /> Private owner session</span>
        <button type="button" onClick={() => void lock()} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/70 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-orange-400"><LockKeyhole size={17} />Lock dashboard</button>
      </div>
    </>
  )

  if (isLocked) return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0b1c] px-4 text-center">
      <div><LockKeyhole size={28} className="mx-auto mb-5 text-orange-400" /><h1 className="text-3xl font-bebas text-white">Dashboard locked</h1><Link href="/dashboard" className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-orange-500 px-6 py-3 text-white">Sign in again</Link></div>
    </main>
  )

  return (
    <DashboardSessionContext.Provider value={{ request }}>
      <main className="dashboard-workspace min-h-screen bg-[#0a0b1c] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]" data-dashboard-view={view}>
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-white/8 bg-[#121026] lg:flex">{sidebar}</aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex min-h-18 flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-[#100f24]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button ref={menuButton} type="button" onClick={() => setMenuOpen(true)} aria-label="Open dashboard navigation" aria-expanded={menuOpen} aria-controls="dashboard-navigation-dialog" title="Open navigation" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white/75 lg:hidden"><Menu size={20} /></button>
              <div><p className="text-[11px] text-white/55">Workspace / {dashboardViewLabels[view]}</p><h1 className="text-xl font-semibold text-white sm:text-2xl">{view === 'settings' ? 'Website settings' : dashboardViewLabels[view]}</h1></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {view !== 'settings' && (
                <label className="inline-flex min-h-11 items-center rounded-lg border border-white/12 bg-white/4 px-3 text-sm text-white/80">
                  <span className="sr-only">Reporting period</span>
                  <select value={period} onChange={(event) => { if (canLeave()) router.push(dashboardHref(view, Number(event.target.value))) }} className="max-w-32 bg-transparent py-2 text-sm text-white outline-none [color-scheme:dark]">
                    {periods.map((value) => <option key={value} value={value} className="bg-[#121026]">{value === 1 ? 'Last 24 hours' : `Last ${value} days`}</option>)}
                  </select>
                </label>
              )}
              <button type="button" onClick={refresh} disabled={isRefreshing} aria-label="Refresh dashboard" title="Refresh dashboard" className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 text-white/70 hover:bg-white/5 disabled:opacity-50"><RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} /></button>
              <Link href="/" target="_blank" rel="noopener noreferrer" title="View website in a new tab" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-orange-500/30 px-3 text-sm font-medium text-orange-300 hover:bg-orange-500/10">View site<ArrowUpRight size={16} /></Link>
            </div>
          </header>
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-busy={isRefreshing}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/50">
              <span>{view === 'settings' ? 'Settings / Social links' : data?.windowLabel}</span>
              <Link href={dashboardHref('database', period)} onNavigate={(event) => { if (!canLeave()) event.preventDefault() }} className={`inline-flex min-h-8 items-center gap-2 rounded-sm ${connected ? 'text-emerald-300' : 'text-amber-300'}`}><span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />{connected ? 'Database connected' : 'Connection needs attention'}</Link>
            </div>
            {data && (data.auditRequests.length >= 200 || data.newsletterSubscribers.length >= 200 || data.recentEvents.length >= 1500) && <p role="status" className="mb-6 rounded-lg border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-xs leading-relaxed text-amber-200">This snapshot reached a record limit: up to 200 applications, 200 subscribers, and 1,500 events per period. Totals may be partial.</p>}
            {view === 'settings' && socialSettings ? <SocialSettingsView key={socialSettings.checkedAt} state={socialSettings} onDirtyChange={onDirtyChange} onRefresh={refresh} />
              : data && view !== 'settings' ? <DashboardView key={data.lastUpdated} data={data} view={view} /> : null}
          </div>
        </div>
      </main>
      {menuOpen && (
        <dialog ref={dialog} id="dashboard-navigation-dialog" aria-label="Dashboard navigation" onCancel={() => setMenuOpen(false)}
          className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-68 max-w-[calc(100vw-2rem)] overflow-y-auto border-r border-white/15 bg-[#121026] p-0 text-white shadow-2xl backdrop:bg-black/65">
          <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close dashboard navigation" title="Close navigation" className="absolute right-2 top-4 flex h-10 w-10 items-center justify-center rounded-lg text-white/65 hover:bg-white/5"><X size={20} /></button>
          <div className="flex min-h-full flex-col">{sidebar}</div>
        </dialog>
      )}
    </DashboardSessionContext.Provider>
  )
}
