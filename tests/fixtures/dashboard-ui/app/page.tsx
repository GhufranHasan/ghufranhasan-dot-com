import DashboardWorkspace from '../../../../src/components/dashboard/DashboardWorkspace'
import { DEFAULT_SOCIAL_SETTINGS } from '../../../../src/data/socialLinks'
import { normalizeDashboardView } from '../../../../src/lib/dashboard/navigation'
import type { DashboardData } from '../../../../src/lib/supabase/dashboard'

// Isolated, empty UI fixture. No auth bypass, API handler, live data, or production import.
export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string; period?: string; unavailable?: string }> }) {
  const params = await searchParams
  const view = normalizeDashboardView(params.view)
  const period = Number(params.period) || 30
  const timestamp = '2026-12-26T12:00:00.000Z'
  const data: DashboardData = {
    lastUpdated: timestamp, windowLabel: `Last ${period} days`, periodDays: period as DashboardData['periodDays'], bucketLabel: 'Daily',
    metrics: ['Visits', 'Unique visitors', 'Audit applications', 'Checklist downloads', 'CTA clicks', 'Newsletter subscribers', 'Section views'].map((label) => ({ label, value: 0, note: 'No activity in this period.' })),
    auditRequests: [], newsletterSubscribers: [], recentEvents: [], timeSeries: [], leadStatuses: [], topPages: [], topSections: [], ctaClicks: [], downloads: [],
    databaseStatus: [{ label: 'Isolated test storage', status: 'connected', message: 'Test fixture only.' }],
  }
  return <DashboardWorkspace view={view} period={period} data={view === 'settings' ? undefined : data}
    socialSettings={view === 'settings' ? { available: params.unavailable !== 'true', checkedAt: timestamp,
      record: params.unavailable === 'true' ? null : { settings: DEFAULT_SOCIAL_SETTINGS, version: 1, updatedAt: timestamp } } : undefined} />
}
