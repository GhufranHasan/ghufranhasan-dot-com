import 'server-only'
import {
  DEFAULT_SOCIAL_SETTINGS,
  HIDDEN_SOCIAL_SETTINGS,
  isSocialSettings,
  type SocialSettings,
} from '@/data/socialLinks'
import { supabaseAdminRequest } from '@/lib/supabase/admin'

export const SOCIAL_SETTINGS_CACHE_TAG = 'site-social-settings'
export const SOCIAL_SETTINGS_MIGRATION = 'supabase/migrations/20261226000000_add_site_social_settings.sql'

export type SocialSettingsRecord = {
  settings: SocialSettings
  version: number
  updatedAt: string
}
export type SocialSettingsState = {
  available: boolean
  record: SocialSettingsRecord | null
  checkedAt: string
}
type StoredSettings = {
  id: string
  show_social_links: boolean
  show_more_links: boolean
  visibility: unknown
  version: number
  updated_at: string
}

const selectFields = 'id,show_social_links,show_more_links,visibility,version,updated_at'

function readRecord(row?: StoredSettings): SocialSettingsRecord {
  const settings = row && {
    showSocialLinks: row.show_social_links,
    showMoreLinks: row.show_more_links,
    visibility: row.visibility,
  }
  if (!row || row.id !== 'global' || !isSocialSettings(settings)
    || !Number.isInteger(row.version) || row.version < 1
    || !Number.isFinite(Date.parse(row.updated_at))) {
    throw new Error('Site social settings are missing or invalid')
  }
  return { settings, version: row.version, updatedAt: row.updated_at }
}

export async function getSocialSettings(cached = false): Promise<SocialSettingsRecord> {
  const rows = await supabaseAdminRequest<StoredSettings[]>('site_social_settings', {
    query: new URLSearchParams({ id: 'eq.global', select: selectFields, limit: '1' }).toString(),
    ...(cached ? { cache: { revalidate: 300, tags: [SOCIAL_SETTINGS_CACHE_TAG] } } : {}),
  })
  return readRecord(rows[0])
}

export async function getSocialSettingsState(): Promise<SocialSettingsState> {
  try {
    return { available: true, record: await getSocialSettings(), checkedAt: new Date().toISOString() }
  } catch {
    return { available: false, record: null, checkedAt: new Date().toISOString() }
  }
}

export async function getPublicSocialSettings(): Promise<SocialSettings> {
  try {
    return (await getSocialSettings(true)).settings
  } catch (error) {
    // Preserve the existing links before the additive migration is installed.
    // Other cold-cache failures hide links; cached successful reads retain their preferences.
    if (error instanceof Error && error.message.includes('PGRST205')) return DEFAULT_SOCIAL_SETTINGS
    console.error('Public social settings unavailable; no credentials or records were exposed.')
    return HIDDEN_SOCIAL_SETTINGS
  }
}

export async function updateSocialSettings(settings: SocialSettings, version: number): Promise<SocialSettingsRecord | null> {
  if (!isSocialSettings(settings) || !Number.isInteger(version) || version < 1 || version >= 2_147_483_647) {
    throw new Error('Invalid social settings update')
  }
  const rows = await supabaseAdminRequest<StoredSettings[]>('site_social_settings', {
    method: 'PATCH',
    query: new URLSearchParams({ id: 'eq.global', version: `eq.${version}`, select: selectFields }).toString(),
    prefer: 'return=representation',
    body: {
      show_social_links: settings.showSocialLinks,
      show_more_links: settings.showMoreLinks,
      visibility: settings.visibility,
      version: version + 1,
      updated_at: new Date().toISOString(),
    },
  })
  return rows.length ? readRecord(rows[0]) : null
}
