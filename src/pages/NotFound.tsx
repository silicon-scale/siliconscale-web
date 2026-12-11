import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { CtaButton } from '@/components/home/CtaButton'
import { FOCUS_RING } from '@/lib/focus'
import '@/components/home/home.css'

/* 404 — the logo is missing a tile, and so is this page. */
const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    if (import.meta.env.DEV) console.error('404 Error: User attempted to access non-existent route:', location.pathname)
  }, [location.pathname])

  return (
    <div className="hm nf">
      <div className="hm-shell nf-inner">
        <span className="nf-tiles" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        <p className="hm-kicker">404</p>
        <h1 className="nf-title mt-5">This page is missing a piece.</h1>
        <p className="nf-body">The link may be old or mistyped. Everything else is where you left it.</p>
        <div className="nf-links">
          <CtaButton to="/">Back to home</CtaButton>
          <Link to="/work" className={`hm-btn hm-btn--ghost ${FOCUS_RING}`}>
            See our work
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
