'use client'

import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { FOCUS_RING } from '@/lib/focus'
import '@/components/home/home.css'

type LegalShellProps = {
  title: string
  headingId: string
  lastUpdated: string
  children: ReactNode
}

/**
 * Shared chrome for Privacy / Terms in the brand kit — light reading page,
 * links to the other legal page and to contact. Body copy stays in each page.
 */
export function LegalShell({ title, headingId, lastUpdated, children }: LegalShellProps) {
  const other = headingId.startsWith('privacy')
    ? { to: '/terms', label: 'Terms of service' }
    : { to: '/privacy', label: 'Privacy policy' }
  return (
    <section className="hm lg" aria-labelledby={headingId}>
      <div className="hm-shell lg-grid">
        <header className="lg-head">
          <p className="hm-kicker tm-in">Legal</p>
          <h1 id={headingId} className="lg-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            {title}
          </h1>
          <p className="lg-meta tm-in" style={{ '--d': '0.14s' } as CSSProperties}>
            Last updated {lastUpdated}
          </p>
          <div className="lg-side tm-in" style={{ '--d': '0.2s' } as CSSProperties}>
            <Link to={other.to} className={`hm-link ${FOCUS_RING}`}>
              {other.label}
            </Link>
            <p>
              Questions? Write to{' '}
              <a href="mailto:contact@siliconscale.dev" className={`lg-mail ${FOCUS_RING}`}>
                contact@siliconscale.dev
              </a>
            </p>
          </div>
        </header>
        <div className="lg-body bp-prose">{children}</div>
      </div>
    </section>
  )
}
