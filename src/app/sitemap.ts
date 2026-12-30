import type { MetadataRoute } from 'next'
import { resourceGuides, resourceUpdatedDate } from '@/data/resourceGuides'
import { rankingUpdatedIsoDate } from '@/data/linkedinWebsiteExamples'
import { siteUrl } from '@/lib/seo/metadata'
import { personalRebuild } from '@/data/personalRebuild'

export default function sitemap(): MetadataRoute.Sitemap {
  // These pages received substantive scope, intake, architecture or identity changes.
  const pages = [
    { path: '/', modified: '2026-12-28', priority: 1 },
    { path: '/services', modified: '2026-12-27', priority: 0.9 },
    { path: '/nextjs-developer', modified: '2026-12-27', priority: 0.9 },
    { path: '/linkedin-lead-generation', modified: '2026-12-27', priority: 0.9 },
    { path: '/linkedin-website-funnel', modified: '2026-12-27', priority: 0.85 },
    { path: '/free-audit', modified: '2026-12-28', priority: 0.9 },
    { path: '/pricing', modified: '2026-12-28', priority: 0.85 },
    { path: '/process', modified: '2026-12-27', priority: 0.8 },
    { path: '/work', modified: '2026-12-28', priority: 0.8 },
    { path: '/proof', modified: personalRebuild.updated, priority: 0.8 },
    { path: '/about', modified: '2026-12-27', priority: 0.8 },
    { path: '/contact', modified: '2026-12-27', priority: 0.8 },
    { path: '/faq', modified: '2026-12-28', priority: 0.75 },
    { path: '/resources', modified: '2026-12-27', priority: 0.75 },
    { path: '/blog', modified: '2026-12-27', priority: 0.7 },
    { path: '/resources/linkedin-website-funnel-checklist', modified: '2026-12-27', priority: 0.8 },
    { path: '/privacy', modified: '2026-12-28', priority: 0.4 },
    // Retain the research edition date; this release does not re-score the websites.
    { path: '/linkedin-website-examples', modified: rankingUpdatedIsoDate, priority: 0.7 },
  ]
  return [
    ...pages.map((page) => ({
      url: new URL(page.path, siteUrl).href,
      lastModified: page.modified,
      changeFrequency: 'monthly' as const,
      priority: page.priority,
    })),
    // Guide body editions are unchanged; new navigation links do not reset their dates.
    ...resourceGuides.map((guide) => ({
      url: `${siteUrl}${guide.href}`,
      lastModified: resourceUpdatedDate,
      images: [`${siteUrl}${guide.image}`],
      changeFrequency: 'monthly' as const,
      priority: 0.74,
    })),
  ]
}
