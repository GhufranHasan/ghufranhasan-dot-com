'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, X } from 'lucide-react'
import { CTA } from '@/config/cta'
import { SKOOL_SERVICES_URL } from '@/data/community'
import { useModal } from '@/contexts/ModalContext'

type NavLink = { name: string; href: string; sectionId?: string }
type NavGroup = { name: string; links: NavLink[] }

const navigation: (NavLink | NavGroup)[] = [
  { name: CTA.sampleReview.shortLabel, href: CTA.sampleReview.href, sectionId: 'audit-examples' },
  { name: 'Services', links: [
    { name: 'LinkedIn Services', href: '/linkedin-lead-generation' },
    { name: 'Website Sprint', href: '/linkedin-website-funnel', sectionId: 'services' },
    { name: 'Skool Growth', href: SKOOL_SERVICES_URL, sectionId: 'skool-community' },
    { name: CTA.development.label, href: CTA.development.href },
  ] },
  { name: 'Work', links: [
    { name: 'Proof', href: '/proof', sectionId: 'proof' },
    { name: 'Case studies', href: '/work' },
  ] },
  { name: 'Process', href: '/process', sectionId: 'process' },
  { name: CTA.pricing.shortLabel, href: CTA.pricing.href, sectionId: 'packages' },
  { name: 'About', href: '/about', sectionId: 'about' },
  { name: 'Resources', links: [
    { name: 'Blog', href: '/blog' },
    { name: 'Funnel Checklist', href: '/resources/linkedin-website-funnel-checklist' },
    { name: 'Website Comparison Study', href: '/linkedin-website-examples' },
    { name: 'FAQ', href: '/faq', sectionId: 'faqs' },
  ] },
  { name: 'Contact', href: '/contact', sectionId: 'contact' },
]
const navItems = navigation.flatMap(item => 'links' in item ? item.links : [item])
const row = 'flex min-h-11 items-center rounded-md px-3 text-sm transition-colors hover:bg-orange-500/10 hover:text-orange-500 focus-visible:outline-orange-500 aria-[current]:bg-orange-500/10 aria-[current]:text-orange-500'
const top = 'flex min-h-11 cursor-pointer items-center gap-1 rounded-md font-medium text-white/85 transition-colors hover:text-orange-500 focus-visible:outline-orange-500 aria-[current]:text-orange-500'

function Destination({ item, current, className, onClick }: {
  item: NavLink
  current?: 'page' | 'location'
  className: string
  onClick?: () => void
}) {
  const props = { href: item.href, 'aria-current': current, className, onClick }
  // Use the browser's fragment navigation when the section is already on this page.
  const pathname = usePathname()
  return pathname === '/' && item.href.startsWith('/#')
    ? <a {...props}>{item.name}</a>
    : <Link {...props} prefetch={false}>{item.name}</Link>
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const pathname = usePathname()
  const visibleActiveSection = pathname === '/' ? activeSection : null
  const { isModalOpen } = useModal()
  const navRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  function current(item: NavLink) {
    if (pathname === item.href) return 'page'
    if (item.href.startsWith('/#') && visibleActiveSection === item.sectionId) return 'location'
    return undefined
  }

  function closeDropdown() {
    const dropdown = navRef.current?.querySelector('details[open]')
    dropdown?.removeAttribute('open')
  }

  useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 881px)')
    function reset() {
      setIsOpen(false)
      closeDropdown()
    }
    function dismiss(event: Event) {
      const dropdown = navRef.current?.querySelector('details[open]')
      if (dropdown && event.target instanceof Node && !dropdown.contains(event.target)) closeDropdown()
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setIsOpen(false)
    }
    breakpoint.addEventListener('change', reset)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      breakpoint.removeEventListener('change', reset)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (pathname !== '/') {
      return
    }

    const sections = ['home', ...navItems.flatMap((item) => item.sectionId ? [item.sectionId] : [])]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section))

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (visibleEntry) setActiveSection(visibleEntry.target.id)
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.15, 0.4] },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [pathname])

  if (isModalOpen) return null

  function closeMenu() {
    closeDropdown()
    setIsOpen(false)
  }

  const reviewLink = (
    <Link
      href={CTA.freeReview.href}
      onClick={closeMenu}
      aria-current={pathname === CTA.freeReview.href ? 'page' : undefined}
      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-orange-500 px-3 font-semibold text-purple-950 hover:bg-white lg:px-5 lg:text-base"
    >
      {CTA.freeReview.shortLabel}
    </Link>
  )

  function links(mobile: boolean) {
    return navigation.map(item => 'links' in item ? (
      <details key={item.name} name={mobile ? 'mobile-navigation' : 'desktop-navigation'} className="group relative">
        <summary
          className={`${top} list-none group-open:text-orange-500 [&::-webkit-details-marker]:hidden ${mobile ? 'justify-between px-3' : ''} ${item.links.some(current) ? 'text-orange-500' : ''}`}
        >
          {item.name}
          <ChevronDown aria-hidden size={15} className="group-open:rotate-180 motion-safe:transition-transform" />
        </summary>
        <div className={mobile
          ? 'ml-3 border-l border-orange-500/30 pl-2 text-white/85'
          : 'absolute top-full left-0 mt-3 max-h-[calc(100dvh-6rem)] w-60 overflow-y-auto overscroll-contain rounded-lg border border-orange-500/25 bg-purple-950 p-2 text-white/85 shadow-[0_16px_48px_var(--color-background)] group-last-of-type:right-0 group-last-of-type:left-auto'}>
          {item.links.map(link => (
            <Destination key={link.href} item={link} current={current(link)} className={row} onClick={closeMenu} />
          ))}
        </div>
      </details>
    ) : (
      <Destination
        key={item.href}
        item={item}
        onClick={closeMenu}
        current={current(item)}
        className={mobile
          ? `${row} text-white/85 ${item.href === CTA.sampleReview.href ? 'justify-center border border-orange-500/40 font-semibold' : ''}`
          : `${top} ${item.sectionId === visibleActiveSection ? 'text-orange-500' : ''}`}
      />
    ))
  }

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="site-navigation fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2"
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        const trigger = event.currentTarget.querySelector<HTMLElement>('details[open] summary')
        if (trigger) {
          closeDropdown()
          trigger.focus()
        } else if (isOpen) {
          setIsOpen(false)
          menuButtonRef.current?.focus()
        }
      }}
    >
      <div className="container-custom min-[881px]:max-lg:px-4">
        <div
          className={`nav-shell flex h-16 items-center justify-between rounded-xl border px-4 transition-all duration-300 md:px-5 ${
            scrolled || isOpen
              ? 'border-orange-500/25 bg-purple-950/90 shadow-[0_16px_50px_rgba(5,8,20,0.34)]'
              : 'border-white/10 bg-background/45'
          }`}
        >
          {/* Logo */}
          <Link href="/#home" onClick={() => setIsOpen(false)} className="inline-flex shrink-0 items-center gap-2 font-bebas text-xl lg:gap-3 lg:text-2xl">
            <Image
              src="/images/brand-logo.png"
              alt="Ghufran Hasan logo"
              width={38}
              height={38}
              className="h-9 w-9 rounded-full border border-orange-500/40 object-cover"
            />
            <span>Ghufran<span className="text-orange-500">.</span></span>
          </Link>

          <div className="hidden items-center gap-2.5 text-[13px] whitespace-nowrap min-[881px]:flex min-[960px]:text-sm lg:gap-4 xl:gap-6">
            {links(false)}
            {reviewLink}
          </div>

          {/* Mobile Menu Button */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2.5 text-white transition-colors hover:bg-white/8 min-[881px]:hidden"
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div
            id="mobile-navigation"
            className="mt-2 ml-auto grid max-h-[calc(100dvh-6.5rem)] max-w-md gap-1 overflow-y-auto overscroll-contain rounded-xl border border-orange-500/20 bg-purple-950 p-4 shadow-xl min-[881px]:hidden"
          >
            {reviewLink}
            {links(true)}
          </div>
        )}
      </div>
    </nav>
  )
}
