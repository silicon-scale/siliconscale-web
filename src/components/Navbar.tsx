'use client'

import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Instagram, Linkedin, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState, type TransitionEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LanguageSelect, NavLanguage } from '@/components/LanguageControls'
import logo from '../assets/siliconscale-lockup.svg'
import logoLight from '../assets/siliconscale-lockup-light.svg'
import { CtaButton } from './home/CtaButton'
import { useLenis } from '@/providers/LenisProvider'
import { useReveal } from '../context/RevealContext'
import { trackEvent } from '@/utils/analytics'
import { useScrollThreshold } from '@/hooks/useScrollThreshold'
import { MOBILE_BREAKPOINT } from '@/lib/breakpoints'
import { brandGoldAlpha } from '@/lib/brand'
import { FOCUS_RING } from '@/lib/focus'
import { useI18n } from '@/i18n/I18nContext'
import { isOfferedIn } from '../../lib/server/locales'
import { NAVBAR_BLUR_RADIUS_PX, setNavbarDebug } from '@/utils/perfDebug'

const MENU_EASE = [0.22, 1, 0.36, 1] as const

const MOBILE_MENU_SOCIALS = [
  {
    name: 'Instagram',
    abbr: 'IG',
    href: 'https://www.instagram.com/siliconscale',
    ariaLabel: 'Instagram',
  },
  {
    name: 'LinkedIn',
    abbr: 'IN',
    href: 'https://www.linkedin.com/company/siliconscale',
    ariaLabel: 'LinkedIn',
  },
] as const

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

function clearWillChange(e: TransitionEvent<HTMLElement>) {
  if (e.target !== e.currentTarget) return
  if (e.propertyName !== 'transform' && e.propertyName !== 'opacity') return
  e.currentTarget.style.willChange = 'auto'
  e.currentTarget.classList.remove('is-animating')
}

export function Navbar() {
  const { revealStarted } = useReveal()
  const prefersReducedMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false),
  )

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    mql.addEventListener('change', onChange)
    onChange()
    return () => mql.removeEventListener('change', onChange)
  }, [])
  const isScrolled = useScrollThreshold(40)
  const { pathname } = useLocation()
  /** Homepage runs on the light (paper) ground; other pages are still dark. */
  // Every public page now uses the light brand kit; only the admin area stays dark.
  const light = !pathname.startsWith('/admin')
  /** True while an in-page primary CTA is on screen: the navbar's own steps aside. */
  const [pageCtaVisible, setPageCtaVisible] = useState(false)
  useEffect(() => {
    if (!light) {
      setPageCtaVisible(false)
      return
    }
    let raf = 0
    const check = () => {
      raf = 0
      const vh = window.innerHeight
      const any = Array.from(document.querySelectorAll<HTMLElement>('[data-primary-cta]')).some((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.bottom > 72 && r.top < vh
      })
      setPageCtaVisible((prev) => (prev === any ? prev : any))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    const late = window.setTimeout(check, 1500)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(late)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [light])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [navRevealed, setNavRevealed] = useState(false)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()

  const navLinks = [
    { name: 'Team', path: '/team' },
    { name: 'Work', path: '/work' },
    { name: 'Blog', path: '/blog' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
  ]

  // Pricing sits in the menu and the footer; the desktop bar has room for five links in the longer languages.
  // Its prices are for businesses in India, so the link is offered in English and the Indian languages only.
  const { locale } = useI18n()
  const mobileNavLinks = [{ name: 'Home', path: '/' }, ...navLinks, { name: 'Pricing', path: '/pricing' }].filter((l) => isOfferedIn(l.path, locale))


  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false)
  }, [])

  useEffect(() => {
    if (!revealStarted && !prefersReducedMotion) {
      setNavRevealed(false)
      return
    }
    if (prefersReducedMotion) {
      setNavRevealed(true)
      return
    }
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setNavRevealed(true))
    })
    return () => cancelAnimationFrame(id)
  }, [revealStarted, prefersReducedMotion])

  // Escape, focus trap, restore focus, body scroll lock, and inert background while menu is open.
  useEffect(() => {
    if (!isMobileMenuOpen) return

    const getFocusable = () => {
      const panel = menuPanelRef.current
      return panel
        ? Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
            (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
          )
        : []
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeMobileMenu()
        return
      }

      if (e.key !== 'Tab' || !menuPanelRef.current) return

      const items = getFocusable()
      if (items.length === 0) return

      const first = items[0]
      const last = items[items.length - 1]

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    const prevOverflow = document.body.style.overflow
    let overflowLocked = false
    const lockOverflow = () => {
      if (overflowLocked) return
      overflowLocked = true
      document.body.style.overflow = 'hidden'
    }

    const background = [
      document.querySelector('header'),
      document.getElementById('main-content'),
      document.querySelector('footer'),
    ].filter((el): el is HTMLElement => !!el)

    for (const el of background) el.setAttribute('inert', '')

    lenis?.stop()
    const lockRaf = requestAnimationFrame(lockOverflow)
    const focusTimer = window.setTimeout(() => {
      menuPanelRef.current?.querySelector<HTMLElement>('.mobile-menu-close')?.focus({ preventScroll: true })
    }, prefersReducedMotion ? 16 : 120)

    document.addEventListener('keydown', onKeyDown)

    return () => {
      cancelAnimationFrame(lockRaf)
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      for (const el of background) el.removeAttribute('inert')
      lenis?.start()
      toggleRef.current?.focus({ preventScroll: true })
    }
  }, [isMobileMenuOpen, closeMobileMenu, prefersReducedMotion, lenis])

  const bookCallClassName =
    `inline-flex items-center justify-center border border-white/20 text-white px-5 py-2 text-xs lg:px-8 lg:py-3 lg:text-sm rounded-button uppercase tracking-[0.18em] lg:tracking-[0.25em] transition-all duration-300 hover:bg-gradient-to-r hover:from-brand-gold hover:to-brand-gold/80 hover:text-black ${FOCUS_RING}`

  const navRevealClass = [
    'nav-reveal',
    'nav-glass-root',
    'fixed top-0 left-0 w-full z-[200]',
    navRevealed ? 'is-revealed' : '',
    navRevealed && !prefersReducedMotion ? 'is-animating' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const navShellClass = light
    ? isScrolled
      ? 'transition-colors duration-500 border-b border-[#0B1220]/[0.08] bg-[#F4F6F9]/85 backdrop-blur-xl'
      : 'transition-colors duration-500 bg-transparent'
    : isScrolled
    ? prefersReducedMotion
      ? 'transition-colors duration-500 border-b border-white/10 bg-[#0a0a0c]/78 shadow-2xl'
      : 'nav-glass-shell transition-colors duration-500 border-b border-white/10 bg-black/68 shadow-2xl'
    : 'transition-colors duration-500 bg-transparent'

  useEffect(() => {
    setNavbarDebug({
      approach: 'isolated-layer-blur',
      blurRadiusPx: NAVBAR_BLUR_RADIUS_PX,
      scrolled: isScrolled,
      containLayoutPaint: true,
      layerPromotion: true,
      willChangeBackdropFilter: isScrolled && !prefersReducedMotion,
    })
  }, [isScrolled, prefersReducedMotion])

  return (
    <>
      <header>
      <nav
        className={navRevealClass}
        aria-label="Primary"
        onTransitionEnd={clearWillChange}
      >
        <div className={navShellClass}>
          <div className="max-w-[1600px] mx-auto flex items-center justify-between px-6 sm:px-10 lg:px-16 py-4 md:py-6">
            <Link
              to="/"
              className={`flex items-center rounded-sm ${FOCUS_RING}`}
              onClick={() => trackEvent('nav_click', { destination: 'home' })}
            >
              <motion.img
                src={light ? logoLight : logo}
                alt="SiliconScale Tech"
                className={`w-auto transition-all duration-500 ${
                  isScrolled ? 'h-6 md:h-7' : 'h-7 md:h-9'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                layout={false}
              />
            </Link>

            {/* Desktop links: CSS kills entrance under md; also skip mount when known-mobile. */}
            {!isMobile ? (
              <div className="flex items-center gap-5 lg:gap-12 xl:gap-16">
                {navLinks.map((link, index) => (
                  <div
                    key={link.name}
                    className={[
                      'nav-link-reveal',
                      `nav-link-reveal--${index}`,
                      navRevealed ? 'is-revealed' : '',
                      navRevealed && !prefersReducedMotion ? 'is-animating' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onTransitionEnd={clearWillChange}
                  >
                    <Link
                      to={link.path}
                      aria-current={pathname === link.path || pathname.startsWith(`${link.path}/`) ? 'page' : undefined}
                      className={`relative ${light ? 'nv-link' : 'text-white text-xs lg:text-base uppercase tracking-[0.18em] lg:tracking-[0.25em] hover:text-white/80 transition-colors duration-300'} group rounded-sm ${FOCUS_RING}`}
                    >
                      {link.name}
                      {light ? (
                        <span className="nv-line" aria-hidden />
                      ) : (
                        <span className="absolute left-0 -bottom-2 h-[1px] w-0 transition-all duration-300 group-hover:w-full bg-gradient-to-r from-brand-gold to-brand-gold/50" />
                      )}
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              /* Placeholder keeps header layout stable once isMobile resolves; row is md-only elsewhere. */
              null
            )}

            <div className="flex items-center gap-4 md:gap-6">
              {!isMobile && light ? <NavLanguage className="nv-lang" /> : null}
              {!isMobile ? (
                light ? (
                  <span className="nav-cta-slot" data-hidden={pageCtaVisible}>
                    <CtaButton
                      to="/contact"
                      size="sm"
                      primary={false}
                      onClick={() => trackEvent('nav_click', { destination: 'contact' })}
                    >
                      Grow your business
                    </CtaButton>
                  </span>
                ) : (
                  <motion.div
                    whileHover={{ scale: 1.05, boxShadow: `0 0 20px ${brandGoldAlpha(0.3)}` }}
                    whileTap={{ scale: 0.95 }}
                    layout={false}
                  >
                    <Link
                      to="/contact"
                      onClick={() => trackEvent('nav_click', { destination: 'contact' })}
                      className={bookCallClassName}
                    >
                      Book Call
                    </Link>
                  </motion.div>
                )
              ) : null}

              <motion.button
                ref={toggleRef}
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMobileMenuOpen((open) => !open)}
                className={`md:hidden p-2 rounded-button ${light ? 'text-[#0B1220] bg-[#0B1220]/[0.06]' : 'text-white bg-white/10'} ${FOCUS_RING}`}
                layout={false}
                aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isMobileMenuOpen}
                aria-controls={menuId}
              >
                {isMobileMenuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
              </motion.button>
            </div>
          </div>
        </div>
      </nav>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen ? (
          <motion.div
            key="mobile-menu"
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="mm"
            initial="closed"
            animate="open"
            exit="closed"
          >
            <motion.div
              className="mm-scrim"
              aria-hidden
              onClick={closeMobileMenu}
              variants={{
                closed: { opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } },
                open: { opacity: 1, transition: { duration: prefersReducedMotion ? 0.15 : 0.35, ease: 'easeOut' } },
              }}
            />
            <motion.div
              ref={menuPanelRef}
              className="mm-panel"
              variants={
                prefersReducedMotion
                  ? { closed: { opacity: 0, transition: { duration: 0.15 } }, open: { opacity: 1, transition: { duration: 0.15 } } }
                  : {
                      closed: { x: '100%', transition: { duration: 0.38, ease: [0.4, 0, 0.6, 1] } },
                      open: { x: 0, transition: { duration: 0.55, ease: MENU_EASE } },
                    }
              }
            >
              <div className="mm-top">
                <Link to="/" onClick={closeMobileMenu} className={`mm-logo ${FOCUS_RING}`} aria-label="SiliconScale Tech home">
                  <img src={logoLight} alt="" width={160} height={25} />
                </Link>
                <button type="button" className={`mm-close mobile-menu-close ${FOCUS_RING}`} onClick={closeMobileMenu} aria-label="Close navigation menu">
                  <X size={20} strokeWidth={1.8} aria-hidden />
                </button>
              </div>

              <nav className="mm-nav" aria-label="Mobile">
                <ul>
                  {mobileNavLinks.map((link, index) => {
                    const current = link.path === '/' ? pathname === '/' : pathname.startsWith(link.path)
                    return (
                      <motion.li
                        key={link.path}
                        variants={{
                          closed: { opacity: 0, x: prefersReducedMotion ? 0 : 28, transition: { duration: 0.15 } },
                          open: {
                            opacity: 1,
                            x: 0,
                            transition: { duration: 0.5, ease: MENU_EASE, delay: prefersReducedMotion ? 0 : 0.12 + index * 0.045 },
                          },
                        }}
                      >
                        <Link
                          to={link.path}
                          aria-current={current ? 'page' : undefined}
                          onClick={() => {
                            trackEvent('nav_click', { destination: link.path.replace('/', '') || 'home' })
                            closeMobileMenu()
                          }}
                          className={`mm-link ${FOCUS_RING}`}
                        >
                          <span className="mm-tile" aria-hidden />
                          {link.name}
                        </Link>
                      </motion.li>
                    )
                  })}
                </ul>
              </nav>

              <motion.div
                className="mm-foot"
                variants={{
                  closed: { opacity: 0, y: prefersReducedMotion ? 0 : 12, transition: { duration: 0.15 } },
                  open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: MENU_EASE, delay: prefersReducedMotion ? 0 : 0.4 } },
                }}
              >
                <CtaButton
                  to="/contact"
                  size="md"
                  className="mm-cta"
                  onClick={() => {
                    trackEvent('nav_click', { destination: 'contact' })
                    closeMobileMenu()
                  }}
                >
                  Grow your business
                </CtaButton>
                <LanguageSelect className="mm-lang" />
                <a href="mailto:contact@siliconscale.dev" className={`mm-mail ${FOCUS_RING}`} onClick={closeMobileMenu}>
                  contact@siliconscale.dev
                </a>
                <div className="mm-socials">
                  {MOBILE_MENU_SOCIALS.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`mm-social ${FOCUS_RING}`}
                      aria-label={social.ariaLabel}
                      onClick={closeMobileMenu}
                    >
                      {social.name === 'Instagram' ? <Instagram aria-hidden /> : <Linkedin aria-hidden />}
                    </a>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
