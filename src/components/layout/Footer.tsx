import { CTA } from '@/config/cta'
import Link from 'next/link'
import Image from 'next/image'
import LeadMagnet from '@/components/sections/LeadMagnet'
import BrandBackdrop from '@/components/visuals/BrandBackdrop'
import SocialLinks from '@/components/layout/SocialLinks'
import { getPublicSocialSettings } from '@/lib/supabase/socialSettings'
import { SKOOL_SERVICES_URL } from '@/data/community'
import { CookieSettingsButton } from '@/components/CookieBanner'

const services = [
  { label: 'Problem', href: '/services#problem' },
  { label: CTA.sampleReview.shortLabel, href: CTA.sampleReview.href },
  { label: 'Proof', href: '/proof' },
  { label: 'Services', href: '/services' },
  { label: CTA.development.label, href: CTA.development.href },
  { label: 'LinkedIn Services', href: '/linkedin-lead-generation' },
  { label: 'Skool Growth', href: SKOOL_SERVICES_URL },
  { label: 'Process', href: '/process' },
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: CTA.pricing.shortLabel, href: CTA.pricing.href },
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
  { label: CTA.freeReview.shortLabel, href: CTA.freeReview.href },
]

export default async function Footer() {
  const socialSettings = await getPublicSocialSettings()
  return (
    <footer className="site-footer hero-editorial relative isolate bg-background py-12 after:top-0">
      <BrandBackdrop />
      <div className="container-custom relative z-10">
        <div className="mb-10 grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_1fr_1.25fr]">
          <div>
            <Link href="/#home" prefetch={false} className="mb-4 inline-flex items-center gap-3 text-3xl font-bebas">
              <Image
                src="/images/brand-logo.png"
                alt="Ghufran Hasan logo"
                width={46}
                height={46}
                className="h-11 w-11 rounded-full border border-orange-500/40 object-cover"
              />
              <span>Ghufran<span className="text-orange-500">.</span></span>
            </Link>
            <p className="max-w-sm text-sm leading-6 text-white/75">
              I build websites that help you turn LinkedIn visits into project enquiries or grow free and paid memberships in your Skool community.
            </p>
            <SocialLinks settings={socialSettings} />
          </div>

          <div>
            <h2 className="text-white font-bold mb-4">Site</h2>
            <div className="space-y-3">
              {services.map((item) => (
                <Link key={item.label} href={item.href} prefetch={false} className="block text-sm text-white/68 transition-colors hover:text-orange-500">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-white font-bold mb-4">Resources</h2>
            <div className="space-y-3">
              {resources.map((item) => (
                <Link key={item.label} href={item.href} prefetch={false} className="block text-sm text-white/68 transition-colors hover:text-orange-500">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <LeadMagnet />
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-orange-500/20 pt-6 text-sm text-white/60 md:flex-row md:items-center">
          <span>&copy; {new Date().getFullYear()} Ghufran Hasan. All rights reserved.</span>
          <Link href="/privacy" prefetch={false} className="inline-flex min-h-11 items-center text-orange-500 hover:underline">Privacy and data handling</Link>
          <CookieSettingsButton />
        </div>
      </div>
    </footer>
  )
}
