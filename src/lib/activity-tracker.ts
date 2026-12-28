import { currentConsent } from '@/lib/consent'
import { projectBriefUrl } from '@/data/enquiries'

export const SIGNAL_KEY = 'gh_visitor_signal'
export const SIGNAL_CHANGED = 'gh:signal-change'
export const ACTIVITY_EVENT = 'gh:activity-event'
export const SIGNAL_TTL = 30 * 24 * 60 * 60 * 1000
export const scoreKeys = [
  'development',
  'linkedin_funnel',
  'audit_300',
  'sprint_1200',
  'community',
] as const
export type IntentScores = Record<(typeof scoreKeys)[number], number>
export type Attribution = {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  referrerHost?: string
  landingPath?: string
}
export type VisitorSignal = {
  version: 1
  visitorId: string
  createdAt: number
  expiresAt: number
  visitedRoutes: string[]
  routeCounts: Record<string, number>
  intentScores: IntentScores
  engagementMetrics: {
    pageCount: number
    scrollDepthMax: number
    ctaClicks: number
    checklistCompleted: boolean
    pricingViewed: boolean
    lastSeenAt: number
    formStarted: boolean
    leadSubmitted: boolean
  }
  attribution?: Attribution
  lastEnquiryIntent?: 'review' | 'audit' | 'sprint' | 'dev'
}

export const routeWeights: Record<string, Partial<IntentScores>> = {
  '/': {},
  '/services': {},
  '/about': {},
  '/process': { linkedin_funnel: 2 },
  '/nextjs-developer': { development: 4 },
  '/work': { development: 2 },
  '/linkedin-lead-generation': { linkedin_funnel: 4, audit_300: 1 },
  '/linkedin-website-funnel': { linkedin_funnel: 4, sprint_1200: 5 },
  '/pricing': { audit_300: 3, sprint_1200: 3, linkedin_funnel: 2 },
  '/proof': { development: 1, linkedin_funnel: 2 },
  '/resources': { community: 1 },
  '/blog': { community: 1 },
  '/linkedin-profile-optimization': { linkedin_funnel: 2 },
  '/website-conversion-strategy': { linkedin_funnel: 2, audit_300: 1 },
  '/cta-funnel-clarity': { linkedin_funnel: 2, audit_300: 2 },
  '/linkedin-website-examples': { community: 3, linkedin_funnel: 1 },
  '/resources/linkedin-website-funnel-checklist': { linkedin_funnel: 1, audit_300: 2 },
  '/faq': {},
  '/contact': {},
  '/free-audit': {},
}
export const signalPath = (value: unknown) =>
  typeof value === 'string' && Object.hasOwn(routeWeights, value.split(/[?#]/)[0])
    ? value.split(/[?#]/)[0]
    : ''

const bounded = (value: unknown, max: number) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(0, Math.floor(value)))
    : 0
export function sanitizeScores(value: unknown): IntentScores {
  const scores = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  return Object.fromEntries(
    scoreKeys.map((key) => [key, bounded(scores[key], 100)])
  ) as IntentScores
}
export function sanitizeAttribution(value: unknown): Attribution {
  const data = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const output: Attribution = {}
  if (
    typeof data.utm_source === 'string' &&
    /^(linkedin|google|bing|facebook|instagram|skool|newsletter|substack|medium|x|youtube|threads|tiktok|direct)$/.test(
      data.utm_source
    )
  )
    output.utm_source = data.utm_source
  if (
    typeof data.utm_medium === 'string' &&
    /^(organic|social|email|referral|cpc|paid_social|community)$/.test(data.utm_medium)
  )
    output.utm_medium = data.utm_medium
  // Only published campaign codes, optionally followed by a numeric edition. Never arbitrary text.
  if (
    typeof data.utm_campaign === 'string' &&
    /^(profile|featured|website|newsletter|community|launch|sprint|audit|development)(-\d{1,8})?$/.test(
      data.utm_campaign
    )
  )
    output.utm_campaign = data.utm_campaign
  if (typeof data.referrerHost === 'string') {
    const host = data.referrerHost.toLowerCase().replace(/^www\./, '')
    if (host.length <= 120 && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(host))
      output.referrerHost = host
  }
  const path = signalPath(data.landingPath)
  if (path) output.landingPath = path
  return output
}
export function captureAttribution(search: string, referrer: string, path: string): Attribution {
  const query = new URLSearchParams(search)
  let referrerHost = ''
  try {
    referrerHost = new URL(referrer).hostname
  } catch {
    /* No external referrer. */
  }
  return sanitizeAttribution({
    utm_source: query.get('utm_source'),
    utm_medium: query.get('utm_medium'),
    utm_campaign: query.get('utm_campaign'),
    referrerHost,
    landingPath: path,
  })
}
export function emptySignal(visitorId: string, now = Date.now()): VisitorSignal {
  return {
    version: 1,
    visitorId,
    createdAt: now,
    expiresAt: now + SIGNAL_TTL,
    visitedRoutes: [],
    routeCounts: {},
    intentScores: sanitizeScores(null),
    engagementMetrics: {
      pageCount: 0,
      scrollDepthMax: 0,
      ctaClicks: 0,
      checklistCompleted: false,
      pricingViewed: false,
      lastSeenAt: now,
      formStarted: false,
      leadSubmitted: false,
    },
  }
}
export function parseSignal(raw: string | null, now = Date.now()): VisitorSignal | null {
  try {
    if (!raw || raw.length > 12_000) return null
    const data = JSON.parse(raw)
    if (
      data.version !== 1 ||
      !/^visitor_[a-f0-9-]{36}$/.test(data.visitorId) ||
      !Number.isFinite(data.createdAt) ||
      data.createdAt > now ||
      data.expiresAt !== data.createdAt + SIGNAL_TTL ||
      data.expiresAt <= now
    )
      return null
    const profile = emptySignal(data.visitorId, data.createdAt)
    profile.visitedRoutes = Array.isArray(data.visitedRoutes)
      ? [...new Set<string>(data.visitedRoutes.map(signalPath).filter(Boolean))].slice(0, 24)
      : []
    for (const path of profile.visitedRoutes)
      profile.routeCounts[path] = bounded(data.routeCounts?.[path], 5)
    profile.intentScores = sanitizeScores(data.intentScores)
    const metrics = data.engagementMetrics || {}
    profile.engagementMetrics = {
      pageCount: bounded(metrics.pageCount, 500),
      scrollDepthMax: bounded(metrics.scrollDepthMax, 100),
      ctaClicks: bounded(metrics.ctaClicks, 500),
      checklistCompleted: metrics.checklistCompleted === true,
      pricingViewed: metrics.pricingViewed === true,
      formStarted: metrics.formStarted === true,
      leadSubmitted: metrics.leadSubmitted === true,
      lastSeenAt: Math.min(now, bounded(metrics.lastSeenAt, now)),
    }
    if (data.attribution) profile.attribution = sanitizeAttribution(data.attribution)
    if (['review', 'audit', 'sprint', 'dev'].includes(data.lastEnquiryIntent))
      profile.lastEnquiryIntent = data.lastEnquiryIntent
    return profile
  } catch {
    return null
  }
}
export function readSignal() {
  if (typeof window === 'undefined' || !currentConsent()?.analytics) return null
  try {
    return parseSignal(localStorage.getItem(SIGNAL_KEY))
  } catch {
    return null
  }
}
export function consentedLeadContext() {
  const profile = readSignal()
  if (!profile) return undefined
  return {
    intentScores: profile.intentScores,
    ...(currentConsent()?.marketing ? { attribution: profile.attribution } : {}),
  }
}
export function saveSignal(profile: VisitorSignal) {
  if (!currentConsent()?.analytics) return
  const safe = parseSignal(JSON.stringify(profile))
  if (!safe) return
  if (!currentConsent()?.marketing) delete safe.attribution
  try {
    localStorage.setItem(SIGNAL_KEY, JSON.stringify(safe))
  } catch {
    /* Tracking is optional. */
  }
  window.dispatchEvent(new Event(SIGNAL_CHANGED))
}
export function addScores(profile: VisitorSignal, weights: Partial<IntentScores>) {
  for (const key of scoreKeys)
    profile.intentScores[key] = bounded(profile.intentScores[key] + (weights[key] || 0), 100)
}
export function recordRoute(profile: VisitorSignal, path: string, now = Date.now()) {
  if (!signalPath(path)) return profile
  const previous = profile.routeCounts[path] || 0
  if (previous < 5) addScores(profile, routeWeights[path])
  profile.routeCounts[path] = Math.min(5, previous + 1)
  if (!profile.visitedRoutes.includes(path)) profile.visitedRoutes.push(path)
  profile.engagementMetrics.pageCount = Math.min(500, profile.engagementMetrics.pageCount + 1)
  profile.engagementMetrics.pricingViewed ||= path === '/pricing'
  profile.engagementMetrics.lastSeenAt = now
  return profile
}
export function recordActivity(profile: VisitorSignal, event: string, href = '') {
  const metrics = profile.engagementMetrics
  if (event === 'cta_click') {
    metrics.ctaClicks = Math.min(500, metrics.ctaClicks + 1)
    if (href.startsWith(projectBriefUrl)) {
      addScores(profile, { development: 6 })
      profile.lastEnquiryIntent = 'dev'
    } else if (href.includes('intent=sprint')) {
      addScores(profile, { sprint_1200: 6 })
      profile.lastEnquiryIntent = 'sprint'
    } else if (href.includes('intent=audit')) {
      addScores(profile, { audit_300: 5 })
      profile.lastEnquiryIntent = 'audit'
    } else if (href === '/free-audit' || href.startsWith('/free-audit#'))
      profile.lastEnquiryIntent = 'review'
    else if (href.includes('skool-community') || href.includes('skool.com'))
      addScores(profile, { community: 5 })
  }
  if (event === 'checklist_completed' && !metrics.checklistCompleted) {
    metrics.checklistCompleted = true
    addScores(profile, { audit_300: 6, sprint_1200: 2 })
  }
  if (event === 'form_start') metrics.formStarted = true
  if (event === 'generate_lead') metrics.leadSubmitted = true
  metrics.lastSeenAt = Date.now()
  return profile
}
