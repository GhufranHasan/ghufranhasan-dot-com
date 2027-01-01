'use client'

import { usePathname } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import StickyCTA from '@/components/layout/StickyCTA'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'
import SiteAnalyticsTracker from '@/components/analytics/SiteAnalyticsTracker'
import ActivityTrackerProvider from '@/components/ActivityTrackerProvider'
import CookieBanner from '@/components/CookieBanner'
import AdaptiveConversionPrompt from '@/components/AdaptiveConversionPrompt'

export default function AppShell({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const pathname = usePathname()
  const isDashboard = pathname?.startsWith('/dashboard')

  // The confirmation link contains a one-time fragment. Keep all trackers off this page.
  if (pathname === '/newsletter/confirm') return <main>{children}</main>

  if (isDashboard) {
    return <>{children}</>
  }

  return (
    <ActivityTrackerProvider>
      <Navigation />
      <main className="overflow-x-clip">{children}</main>
      {!['/', '/pricing', '/work', '/free-audit'].includes(pathname) && <CookieBanner />}
      <AdaptiveConversionPrompt />
      {footer}
      <StickyCTA />
      <SiteAnalyticsTracker />
      <GoogleAnalytics />
    </ActivityTrackerProvider>
  )
}
