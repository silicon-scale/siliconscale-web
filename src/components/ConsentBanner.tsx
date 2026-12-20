import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { FOCUS_RING } from '@/lib/focus'
import { hasAnalyticsConsent, onConsentUiRequest, readConsent, saveConsent } from '@/lib/consent'
import './home/home.css'

/**
 * Cookie banner. Accept all and Necessary only carry equal weight (no dark patterns);
 * Settings shows the one optional category. Shown on the first visit and
 * whenever the footer's "Cookie settings" asks for it.
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!readConsent()) {
      // Let the page paint first; the banner is not the first thing to load.
      const t = window.setTimeout(() => setOpen(true), 900)
      return () => window.clearTimeout(t)
    }
  }, [])

  useEffect(
    () =>
      onConsentUiRequest(() => {
        setAnalytics(hasAnalyticsConsent())
        setDetail(true)
        setOpen(true)
      }),
    [],
  )

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }, [open, detail])

  if (!open) return null

  const decide = (value: boolean) => {
    saveConsent(value)
    setOpen(false)
    setDetail(false)
  }

  return (
    <div className="cb" role="dialog" aria-modal="false" aria-labelledby={titleId} ref={panelRef}>
      <p id={titleId} className="cb-title">
        <span className="cb-tile" aria-hidden />
        Cookies on siliconscale.dev
      </p>
      <p className="cb-text">
        Necessary cookies keep the site working. With your OK we'd also use analytics cookies (Google Analytics and
        Microsoft Clarity) to see which pages help and what to improve. <Link to="/cookies" className={`cb-link ${FOCUS_RING}`}>Cookie policy</Link>
      </p>

      {detail && (
        <ul className="cb-options">
          <li>
            <span>
              <b>Essential</b>
              <small>Keeps the site working and remembers this choice. Always on.</small>
            </span>
            <span className="cb-always">On</span>
          </li>
          <li>
            <label htmlFor={`${titleId}-analytics`}>
              <b>Analytics</b>
              <small>Google Analytics 4 and Microsoft Clarity: pages visited, clicks, scroll and anonymous session replays with form fields masked. Google Ads counts enquiries and taps on contact links. No advertising cookies.</small>
            </label>
            <button
              id={`${titleId}-analytics`}
              type="button"
              role="switch"
              aria-checked={analytics}
              className={`cb-switch ${FOCUS_RING}`}
              onClick={() => setAnalytics((v) => !v)}
            >
              <span aria-hidden />
              <span className="sr-only">Analytics cookies</span>
            </button>
          </li>
        </ul>
      )}

      <div className="cb-actions">
        {detail ? (
          <>
            <button type="button" className={`cb-btn cb-btn--ink ${FOCUS_RING}`} onClick={() => decide(analytics)}>
              Save choices
            </button>
            <button type="button" className={`cb-btn ${FOCUS_RING}`} onClick={() => decide(false)}>
              Necessary only
            </button>
          </>
        ) : (
          <>
            <button type="button" className={`cb-btn cb-btn--ink ${FOCUS_RING}`} onClick={() => decide(true)}>
              Accept all
            </button>
            <button type="button" className={`cb-btn ${FOCUS_RING}`} onClick={() => decide(false)}>
              Necessary only
            </button>
            <button type="button" className={`cb-more ${FOCUS_RING}`} onClick={() => setDetail(true)}>
              Settings
            </button>
          </>
        )}
      </div>
    </div>
  )
}
