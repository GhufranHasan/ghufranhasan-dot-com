'use client'

import { useEffect, useId, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { Check, Database, Eye, RefreshCw, RotateCcw, Save, Settings2 } from 'lucide-react'
import { DEFAULT_SOCIAL_SETTINGS, getVisibleSocialLinks, isSocialSettings, socialLinks, type SocialSettings } from '@/data/socialLinks'
import type { SocialSettingsRecord, SocialSettingsState } from '@/lib/supabase/socialSettings'
import SocialIcon from '@/components/ui/SocialIcon'
import SocialLinks from '@/components/layout/SocialLinks'
import { useDashboardSession } from '@/components/dashboard/DashboardSession'

function Toggle({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center">
      <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(event) => onChange(event.target.checked)} disabled={disabled} className="peer sr-only" />
      <span className="relative h-6 w-11 rounded-full border border-white/20 bg-white/10 transition-colors peer-checked:border-orange-400 peer-checked:bg-orange-500 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-300 peer-focus-visible:ring-offset-4 peer-focus-visible:ring-offset-[#121026] peer-disabled:cursor-not-allowed peer-disabled:opacity-50">
        <span className={`absolute top-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white text-[#121026] shadow-sm transition-transform motion-reduce:transition-none ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`}>{checked && <Check size={12} aria-hidden="true" />}</span>
      </span>
    </label>
  )
}

export default function SocialSettingsView({ state, onDirtyChange, onRefresh }: { state: SocialSettingsState; onDirtyChange: (dirty: boolean) => void; onRefresh: () => void }) {
  const { request } = useDashboardSession()
  const [record, setRecord] = useState(state.record)
  const [draft, setDraft] = useState<SocialSettings>(state.record?.settings ?? DEFAULT_SOCIAL_SETTINGS)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [published, setPublished] = useState(true)
  const titleId = useId()
  const dirty = Boolean(record && JSON.stringify(draft) !== JSON.stringify(record.settings))
  const visibleCount = getVisibleSocialLinks(draft, 'primary').length + getVisibleSocialLinks(draft, 'more').length

  useEffect(() => {
    onDirtyChange(dirty)
    const onUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    if (dirty) window.addEventListener('beforeunload', onUnload)
    return () => { window.removeEventListener('beforeunload', onUnload); onDirtyChange(false) }
  }, [dirty, onDirtyChange])

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!record || !dirty || saving) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await request('/api/dashboard/settings/social', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings: draft, version: record.version }) })
      const result = await response.json() as SocialSettingsRecord & { error?: string; published?: boolean }
      if (!response.ok) throw new Error(result.error || 'Settings could not be saved.')
      if (!isSocialSettings(result.settings) || !Number.isInteger(result.version)) throw new Error('The server returned an invalid settings response. Refresh before retrying.')
      setRecord(result)
      setDraft(result.settings)
      setPublished(result.published !== false)
      setNotice(result.published === false ? 'Settings saved. Public cache refresh needs attention; check the site before publishing again.' : 'Social link settings saved and published.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Settings could not be saved. Your draft has been kept.')
    } finally {
      setSaving(false)
    }
  }

  if (!state.available || !record) return (
    <section className="rounded-lg border border-amber-400/25 bg-amber-400/5 p-6" aria-labelledby={titleId}>
      <Database size={25} className="mb-4 text-amber-300" />
      <h2 id={titleId} className="text-xl font-semibold text-white">Settings storage needs attention</h2>
      <p className="mt-3 text-sm leading-relaxed text-white/65">Apply the social settings migration in Supabase, or restore the database connection, then refresh.</p>
      <code className="mt-4 block wrap-anywhere text-xs text-orange-200">supabase/migrations/20261226000000_add_site_social_settings.sql</code>
      <button type="button" onClick={onRefresh} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-orange-500/40 px-4 text-sm font-semibold text-orange-200"><RefreshCw size={16} />Refresh settings</button>
    </section>
  )

  return (
    <form onSubmit={save} data-settings-dirty={dirty} className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="flex items-center gap-2 text-lg font-semibold text-white"><Settings2 size={19} className="text-orange-400" />Social links</h2><p className="mt-1 text-sm text-white/50">Public website / Footer</p></div>
        <span className={`rounded-md border px-2.5 py-1.5 text-xs ${dirty || !published ? 'border-amber-400/25 bg-amber-400/8 text-amber-200' : 'border-white/10 text-white/55'}`}>{dirty ? 'Unsaved changes' : published ? 'All changes saved' : 'Saved; publishing pending'}</span>
      </div>
      {(error || notice) && <p role={error ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${error ? 'border-red-400/25 bg-red-400/8 text-red-200' : published ? 'border-emerald-400/25 bg-emerald-400/8 text-emerald-200' : 'border-amber-400/25 bg-amber-400/8 text-amber-200'}`}>{error || notice}</p>}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <fieldset disabled={saving} className="min-w-0">
          <legend className="sr-only">Social link visibility</legend>
          <div className="mb-6 flex items-center justify-between gap-4 border-y border-white/10 py-5">
            <div><h3 className="text-sm font-semibold text-white">Display social links</h3><p className="mt-1 text-xs text-white/50">Footer icon row</p></div>
            <Toggle label="Display social links" checked={draft.showSocialLinks} onChange={(value) => setDraft((current) => ({ ...current, showSocialLinks: value }))} />
          </div>
          {(['primary', 'more'] as const).map((placement) => (
            <section key={placement} className="mb-7" aria-label={placement === 'primary' ? 'Main social icons' : 'All Links menu settings'}>
              <h3 className="mb-2 text-xs font-semibold uppercase text-white/50">{placement === 'primary' ? 'Main social icons' : 'All Links menu'}</h3>
              {placement === 'more' && <div className="flex items-center justify-between gap-4 border-b border-white/8 py-4"><span className="text-sm text-white/80">Show All Links button</span><Toggle label="Show All Links button" checked={draft.showMoreLinks} onChange={(value) => setDraft((current) => ({ ...current, showMoreLinks: value }))} /></div>}
              {socialLinks.filter((link) => link.placement === placement).map((link) => (
                <div key={link.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/8 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/4 text-orange-300"><SocialIcon id={link.id} /></span>
                  <div className="min-w-0"><p className="text-sm font-medium text-white">{link.label}</p><p className="mt-1 wrap-anywhere text-xs leading-relaxed text-white/55">{link.href.replace(/^https:\/\//, '')}</p></div>
                  <Toggle label={`Show ${link.label}`} checked={draft.visibility[link.id]} onChange={(value) => setDraft((current) => ({ ...current, visibility: { ...current.visibility, [link.id]: value } }))} />
                </div>
              ))}
            </section>
          ))}
        </fieldset>
        <aside className="self-start rounded-lg border border-white/12 bg-[#121026] p-5 xl:sticky xl:top-28" aria-label="Social links preview">
          <div className="mb-6 flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-semibold text-white"><Eye size={17} className="text-orange-300" />Footer preview</h3><span className="text-xs text-white/55">{dirty ? 'Draft' : published ? 'Published' : 'Saved'}</span></div>
          <div className="border-y border-white/8 py-6">
            <div className="flex items-center gap-3"><Image src="/images/brand-logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full border border-orange-500/30" /><p className="text-2xl font-bebas text-white">Ghufran<span className="text-orange-400">.</span></p></div>
            <SocialLinks settings={draft} />
            {!visibleCount && <p className="mt-5 text-sm text-white/55">Social links hidden</p>}
          </div>
          <dl className="mt-5 space-y-3 text-xs"><div className="flex justify-between gap-3"><dt className="text-white/55">Visible destinations</dt><dd className="font-semibold tabular-nums text-white/80">{visibleCount}</dd></div><div className="flex justify-between gap-3"><dt className="text-white/55">Last saved</dt><dd className="text-right text-white/65">{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(record.updatedAt))} UTC</dd></div></dl>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/15 bg-[#141127] p-4">
        <p className="text-xs text-white/55">{saving ? 'Publishing changes...' : dirty ? 'Changes are not published yet' : published ? 'Website settings are up to date' : 'Saved; website publishing pending'}</p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={!dirty || saving} onClick={() => { setDraft(record.settings); setError(''); setNotice('') }} aria-label="Discard changes" title="Discard changes" className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-white/70 hover:bg-white/5 disabled:opacity-35"><RotateCcw size={18} /></button>
          <button type="submit" disabled={!dirty || saving} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-[#0a0b1c] hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"><Save size={17} />{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </div>
    </form>
  )
}
