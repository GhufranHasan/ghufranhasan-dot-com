'use client'

import { usePathname } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import SkipLinks from '@/components/layout/SkipLinks'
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
      <SkipLinks />
      <Navigation />
      <main
        id="main-content"
        tabIndex={-1}
        className="overflow-x-clip focus-visible:outline-none focus-visible:[&_h1]:outline-2 focus-visible:[&_h1]:outline-offset-4 focus-visible:[&_h1]:outline-orange-500"
      >
        {children}
      </main>
      {!['/', '/pricing', '/work', '/free-audit'].includes(pathname) && <CookieBanner />}
      <AdaptiveConversionPrompt />
      {footer}
      <StickyCTA />
      <SiteAnalyticsTracker />
      <GoogleAnalytics />
    </ActivityTrackerProvider>
  )
}
