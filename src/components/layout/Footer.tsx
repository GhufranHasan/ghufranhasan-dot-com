import Link from 'next/link'
import Image from 'next/image'
import LeadMagnet from '@/components/sections/LeadMagnet'
import SocialLinks from '@/components/layout/SocialLinks'
import { getPublicSocialSettings } from '@/lib/supabase/socialSettings'
import { SKOOL_COMMUNITY_URL } from '@/data/community'
import { CookieSettingsButton } from '@/components/CookiePreferencesModal'

const services = [
  { label: 'Problem', href: '/#problem' },
  { label: 'Sample Audit', href: '/#audit-examples' },
  { label: 'Proof', href: '/proof' },
  { label: 'Services', href: '/services' },
  { label: 'Development', href: '/nextjs-developer' },
  { label: 'LinkedIn Services', href: '/linkedin-lead-generation' },
  { label: 'Process', href: '/process' },
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
]

const resources = [
  { label: 'All Resources', href: '/resources' },
  { label: 'Blog', href: '/blog' },
  { label: 'Funnel Checklist', href: '/resources/linkedin-website-funnel-checklist' },
  { label: 'Website Strategy', href: '/website-conversion-strategy' },
  { label: 'LinkedIn Profile Optimization', href: '/linkedin-profile-optimization' },
  { label: 'CTA Funnel Clarity', href: '/cta-funnel-clarity' },
  { label: 'Website Comparison Study', href: '/linkedin-website-examples' },
  { label: 'Skool Community', href: SKOOL_COMMUNITY_URL },
  { label: 'Free Funnel Review', href: '/free-audit' },
]

export default async function Footer() {
  const socialSettings = await getPublicSocialSettings()
  return (
    <footer className="site-footer texture-band neon-deep border-t border-orange-500/20 py-12">
      <div className="container-custom">
        <div className="mb-10 grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_1fr_1.25fr]">
          <div>
            <Link href="/#home" prefetch={false} className="mb-4 inline-flex items-center gap-3 text-3xl font-bebas tracking-wider">
              <Image
                src="/images/brand-logo.png"
                alt="Ghufran Hasan logo"
                width={46}
                height={46}
                className="h-11 w-11 rounded-full border border-orange-500/40 object-cover"
              />
              <span>Ghufran<span className="text-orange-500">.</span></span>
            </Link>
            <p className="text-white/70 max-w-sm text-sm">
              I help LinkedIn-active service businesses turn profile visits into clearer website trust, stronger next steps, and qualified enquiries.
            </p>
            <SocialLinks settings={socialSettings} />
          </div>

          <div>
            <h2 className="text-white font-bold mb-4">Site</h2>
            <div className="space-y-3">
              {services.map((item) => (
                <Link key={item.label} href={item.href} prefetch={false} className="block text-sm text-white/68 transition-colors hover:text-orange-400">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-white font-bold mb-4">Resources</h2>
            <div className="space-y-3">
              {resources.map((item) => (
                <Link key={item.label} href={item.href} prefetch={false} className="block text-sm text-white/68 transition-colors hover:text-orange-400">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <LeadMagnet />
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-orange-500/20 pt-6 text-sm text-white/60 md:flex-row">
          <span>&copy; {new Date().getFullYear()} Ghufran Hasan. All rights reserved.</span>
          <span>Islamabad, Pakistan / UTC+5. <Link href="/privacy" prefetch={false} className="text-orange-300 hover:underline">Privacy and data handling</Link></span>
          <CookieSettingsButton />
        </div>
      </div>
    </footer>
  )
}
