'use client'

import { memo, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Linkedin, Facebook, X as XIcon, Mail } from 'lucide-react'

import { useSectionInView } from '@/hooks/useSectionInView'
import { FOCUS_RING } from '@/lib/focus'
import { useI18n } from '@/i18n/I18nContext'
import { isOfferedIn } from '../../lib/server/locales'
import { openConsentSettings } from '@/lib/consent'
import { CurrencySwitcher } from '@/components/CurrencyControls'
import { LanguageSelect } from '@/components/LanguageControls'
import lockup from '@/assets/siliconscale-lockup.svg'
import { MARK_TILES, WORD_SILICONSCALE, WORD_TECH } from '@/components/brand/lockupPaths'
import '@/components/home/home.css'

/*
 * Footer in the brand kit: ink ground, Sora, sentence-case headings,
 * slanted tile details, and the real lockup drawn huge as the closing mark.
 */

const SOCIALS = [
  { href: 'https://www.instagram.com/siliconscale', label: 'Instagram', Icon: Instagram },
  { href: 'https://www.linkedin.com/company/siliconscale', label: 'LinkedIn', Icon: Linkedin },
  { href: 'https://www.facebook.com/siliconscale', label: 'Facebook', Icon: Facebook },
  { href: 'https://x.com/siliconscale', label: 'X (Twitter)', Icon: XIcon },
  { href: 'mailto:contact@siliconscale.dev', label: 'Email', Icon: Mail },
] as const

const COLUMNS: { title: string; links: { to: string; label: string; muted?: boolean }[] }[] = [
  {
    title: 'Menu',
    links: [
      { to: '/', label: 'Home' },
      { to: '/about', label: 'About' },
      { to: '/work', label: 'Work' },
      { to: '/team', label: 'Team' },
    ],
  },
  {
    title: 'Quick links',
    links: [
      { to: '/services', label: 'Services' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/tool-stack', label: 'Tool stack' },
      { to: '/blog', label: 'Blog' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { to: '/services/shopify-development', label: 'Shopify development' },
      { to: '/services/headless-shopify', label: 'Headless Shopify stores' },
      { to: '/services/store-ops', label: 'Store Ops plans' },
      { to: '/whatsapp-agent', label: 'WhatsApp ordering agent' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy policy' },
      { to: '/cookies', label: 'Cookie policy' },
      { to: '/terms', label: 'Terms of service' },
      { to: '/admin', label: 'Admin', muted: true },
    ],
  },
]

function FooterLink({ to, children, muted }: { to: string; children: ReactNode; muted?: boolean }) {
  return (
    <Link to={to} className={`ft-link ${muted ? 'ft-link--muted' : ''} ${FOCUS_RING}`}>
      <span>{children}</span>
    </Link>
  )
}

function FooterComponent() {
  const footerRef = useRef<HTMLElement>(null)
  useSectionInView(footerRef)
  const { locale } = useI18n()

  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <footer ref={footerRef} className="ft" aria-label="Site footer">
      <div className="ft-inner">
        <div className="ft-top">
          <div className="ft-brand">
            <p className="ft-studio">
              <span aria-hidden />
              Commerce engineering studio
            </p>
            <p className="ft-tagline">We don’t build websites. We build what businesses run on.</p>
            <p className="ft-partner">A registered Shopify Partner, creating, developing and managing stores.</p>
            <ul className="ft-creds">
              <li>MSME (Udyam) registered</li>
            </ul>
            <div className="ft-socials">
              {SOCIALS.map(({ href, label, Icon }) => {
                const mail = href.startsWith('mailto:')
                return (
                  <a
                    key={label}
                    href={href}
                    target={mail ? undefined : '_blank'}
                    rel={mail ? undefined : 'noreferrer noopener'}
                    aria-label={label}
                    className={`ft-social ${FOCUS_RING}`}
                  >
                    <span>
                      <Icon size={18} strokeWidth={1.8} aria-hidden />
                    </span>
                  </a>
                )
              })}
            </div>
          </div>

          <nav className="ft-cols" aria-label="Footer">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <p className="ft-col-title">{c.title}</p>
                <ul>
                  {c.links.filter((l) => isOfferedIn(l.to, locale)).map((l) => (
                    <li key={l.to}>
                      <FooterLink to={l.to} muted={l.muted}>
                        {l.label}
                      </FooterLink>
                    </li>
                  ))}
                  {c.title === 'Legal' ? (
                    <li>
                      <button type="button" onClick={openConsentSettings} className={`ft-link ${FOCUS_RING}`}>
                        <span>Cookie settings</span>
                      </button>
                    </li>
                  ) : null}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="ft-mail-row">
          <p>Have a project in mind?</p>
          <a href="mailto:contact@siliconscale.dev" className={`ft-mail ${FOCUS_RING}`}>
            contact@siliconscale.dev
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden>
              <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        <div className="ft-bottom">
          <span>© {new Date().getFullYear()} SiliconScale Tech. All rights reserved.</span>
          <span>Built in India</span>
          <LanguageSelect />
          <CurrencySwitcher />
          <button type="button" onClick={toTop} className={`ft-top-btn ${FOCUS_RING}`}>
            Back to top
            <span aria-hidden>
              <svg viewBox="0 0 16 16" width="14" height="14">
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      {/* The lockup as a quiet watermark, sized to the page width so it never crops. */}
      <div className="ft-giant" aria-hidden>
        <svg viewBox="0 0 651 100" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="ft-giant-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#1F2733" />
              <stop offset="100%" stopColor="#0E1218" />
            </linearGradient>
          </defs>
          <g transform="scale(1.0638) translate(-4 -3)">
            {MARK_TILES.map((d, i) => (
              <path
                key={i}
                d={d}
                fill={i === 3 ? '#4A6890' : 'url(#ft-giant-fill)'}
                fillOpacity={i === 3 ? 0.45 : 1}
                strokeLinejoin="round"
              />
            ))}
          </g>
          <path d={WORD_SILICONSCALE} fill="url(#ft-giant-fill)" />
          <path d={WORD_TECH} fill="url(#ft-giant-fill)" fillOpacity={0.75} />
        </svg>
      </div>
    </footer>
  )
}

export const Footer = memo(FooterComponent)
