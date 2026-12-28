export const dashboardViews = ['overview', 'analytics', 'leads', 'subscribers', 'events', 'database', 'settings'] as const
export type DashboardViewName = (typeof dashboardViews)[number]

export const dashboardViewLabels: Record<DashboardViewName, string> = {
  overview: 'Overview', analytics: 'Analytics', leads: 'Leads', subscribers: 'Subscribers',
  events: 'Events', database: 'Database', settings: 'Settings',
}

export function normalizeDashboardView(value: unknown): DashboardViewName {
  return typeof value === 'string' && dashboardViews.includes(value as DashboardViewName)
    ? value as DashboardViewName : 'overview'
}

export function dashboardHref(view: DashboardViewName, period: number) {
  return `/dashboard?${new URLSearchParams({ view, period: String(period) })}`
}
