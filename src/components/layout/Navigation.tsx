'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Images, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SKOOL_SERVICES_URL } from '@/data/community'
import { useModal } from '@/contexts/ModalContext'

type NavLink = { name: string; href: string; sectionId?: string }
type NavGroup = { name: string; links: NavLink[] }

const navigation: (NavLink | NavGroup)[] = [
  { name: 'Sample review', href: '/#audit-examples', sectionId: 'audit-examples' },
  { name: 'Services', links: [
    { name: 'All services', href: '/services', sectionId: 'services' },
    { name: 'LinkedIn services', href: '/linkedin-lead-generation' },
    { name: 'Website sprint', href: '/linkedin-website-funnel' },
    { name: 'Skool growth', href: SKOOL_SERVICES_URL, sectionId: 'skool-community' },
    { name: 'Development', href: '/nextjs-developer' },
  ] },
  { name: 'Process', href: '/process', sectionId: 'process' },
  { name: 'Work', href: '/work' },
  { name: 'Proof', href: '/proof', sectionId: 'proof' },
  { name: 'Pricing', href: '/pricing', sectionId: 'packages' },
  { name: 'About', href: '/about', sectionId: 'about' },
  { name: 'Resources', links: [
    { name: 'All resources', href: '/resources' },
    { name: 'Blog', href: '/blog' },
    { name: 'Funnel checklist', href: '/resources/linkedin-website-funnel-checklist' },
    { name: 'FAQ', href: '/faq', sectionId: 'faqs' },
    { name: 'Contact', href: '/contact', sectionId: 'contact' },
  ] },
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
    : <Link {...props} prefetch={false}>
        {item.href === '/proof' && <Images size={16} aria-hidden="true" className="mr-1 hidden text-orange-500 xl:block" />}
        {item.name}
      </Link>
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const pathname = usePathname()
  const visibleActiveSection = pathname === '/' ? activeSection : null
  const { isModalOpen } = useModal()
  const desktopRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  function current(item: NavLink) {
    if (pathname === item.href) return 'page'
    if (item.href.startsWith('/#') && visibleActiveSection === item.sectionId) return 'location'
    return undefined
  }

  function closeDropdown() {
    const dropdown = desktopRef.current?.querySelector('details[open]')
    dropdown?.removeAttribute('open')
  }

  useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 881px)')
    function reset() {
      setIsOpen(false)
      closeDropdown()
    }
    function dismiss(event: Event) {
      const dropdown = desktopRef.current?.querySelector('details[open]')
      if (dropdown && event.target instanceof Node && !dropdown.contains(event.target)) closeDropdown()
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
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    const dismiss = (event: Event) => {
      if (event.target instanceof Element && !event.target.closest('.site-navigation')) setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [isOpen])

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

  return (
    <nav
      aria-label="Main"
      className="site-navigation fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4"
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

          <div
            ref={desktopRef}
            className="hidden items-center gap-2.5 text-sm whitespace-nowrap min-[881px]:flex lg:gap-4 xl:gap-6"
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return
              const trigger = desktopRef.current?.querySelector('details[open] summary')
              if (trigger instanceof HTMLElement) {
                closeDropdown()
                trigger.focus()
              }
            }}
          >
            {navigation.map(item => 'links' in item ? (
              <details key={item.name} name="desktop-navigation" className="group relative">
                <summary
                  className={`${top} list-none group-open:text-orange-500 [&::-webkit-details-marker]:hidden ${
                    item.links.some(current) ? 'text-orange-500' : ''
                  }`}
                >
                  {item.name}
                  <ChevronDown aria-hidden="true" size={15} className="group-open:rotate-180 motion-safe:transition-transform" />
                </summary>
                <div className="absolute top-full left-0 mt-3 max-h-[calc(100dvh-6rem)] w-56 overflow-y-auto overscroll-contain rounded-lg border border-orange-500/25 bg-purple-950 p-2 text-white/85 shadow-[0_16px_48px_var(--color-background)] group-last-of-type:right-0 group-last-of-type:left-auto">
                  {item.links.map(link => (
                    <Destination key={link.href} item={link} current={current(link)} className={row} onClick={closeDropdown} />
                  ))}
                </div>
              </details>
            ) : (
              <Destination
                key={item.href}
                item={item}
                current={current(item)}
                className={`${top} ${item.sectionId === visibleActiveSection ? 'text-orange-500' : ''}`}
              />
            ))}
            <Link href="/free-audit" aria-current={pathname === '/free-audit' ? 'page' : undefined} className="inline-flex min-h-11 items-center rounded-lg bg-orange-500 px-3 font-semibold text-purple-950 hover:bg-white lg:px-5 lg:text-base">
              Free review
            </Link>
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
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="ml-auto max-w-md overflow-hidden min-[881px]:hidden"
            >
              <div className="mt-2 flex max-h-[calc(100svh-6.5rem)] flex-col gap-2 overflow-y-auto overscroll-contain rounded-xl border border-orange-500/20 bg-purple-950/95 p-4 shadow-[0_20px_60px_rgba(5,8,20,0.42)] backdrop-blur-xl">
                {navItems.map((item) => (
                  <Destination
                    key={item.name}
                    item={item}
                    onClick={() => setIsOpen(false)}
                    current={current(item)}
                    className={`${row} text-white/85`}
                  />
                ))}
                <Button href="/free-audit" variant="primary" className="w-full" onClick={() => setIsOpen(false)}>Free review</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
