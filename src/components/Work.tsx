'use client'

import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { CtaButton } from '@/components/home/CtaButton'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import { INDEPENDENT_PROJECTS, PROJECTS, projectHasCaseStudy, type Project } from '@/data/projects'
import plaamCatalogue from '@/assets/case-studies/plaam/2.webp?responsive'
import plaamProduct from '@/assets/case-studies/plaam/3.webp?responsive'
import type { ResponsivePicture } from '@/types/images'
import '@/components/home/home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * Work — Plaam as the featured case study, then every live client project
 * with its real numbers and our own product, then the earlier work.
 */

/** Only stores whose numbers come from Shopify analytics show stats. */
const VERIFIED_STATS = new Set(['plaam', 'lavvi'])
/** Figures confirmed by the founder for projects without Shopify analytics. */
const EXTRA_STATS: Record<string, { value: string; label: string }[]> = {
  workmitra: [{ value: '100+', label: 'Customers using it every day' }],
}
const isPlaceholder = (v?: string) => !v || v.startsWith('PLACEHOLDER')
const host = (url?: string) => (url && !isPlaceholder(url) ? url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '')

/** Real numbers only: results whose values and labels are filled in. */
function realResults(p: Project, n = 3) {
  return p.results.filter((r) => r.value !== '—' && !isPlaceholder(r.label)).slice(0, n)
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

function Browser({ url, children, className = '' }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={`wk-browser ${className}`}>
      <div className="wk-browser-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span>{url}</span>
      </div>
      <div className="wk-browser-body">{children}</div>
    </div>
  )
}

function Shot({ src, alt, sizes }: { src: ResponsivePicture; alt: string; sizes: string }) {
  return <OptimizedImage src={src} alt={alt} fill loading="lazy" decoding="async" sizes={sizes} />
}

/* ------------------------------------------------------------ featured */

function Featured({ p }: { p: Project }) {
  const [ref, on] = useInView<HTMLElement>()
  const results = realResults(p, 4)
  return (
    <section ref={ref} className="wk-feat hm-dark" data-on={on} aria-labelledby="wk-feat-t">
      <div className="wk-feat-copy">
        <p className="hm-kicker">Featured case study</p>
        <h2 id="wk-feat-t" className="wk-feat-title">
          {p.title === 'PLAAM' ? 'Plaam' : p.title}
        </h2>
        <p className="wk-feat-lead">{p.introHeadline ?? p.tagline}</p>
        <p className="wk-feat-body">
          A jewellery-making supplies brand taking every order on WhatsApp. We built a custom headless Shopify store
          around how their customers shop, and it has been taking orders online since May 2026.
        </p>
        <dl className="wk-feat-stats">
          {results.map((r, i) => (
            <div key={r.label} style={{ '--i': i } as CSSProperties}>
              <dt>{r.label}</dt>
              <dd><Money>{r.value}</Money></dd>
            </div>
          ))}
        </dl>
        <p className="wk-feat-note">From Shopify analytics, May to 8 December 2026.</p>
        <div className="wk-feat-actions">
          <Link
            to={`/work/${p.slug}`}
            className={`hm-btn hm-btn--blue ${FOCUS_RING}`}
            onClick={() => trackEvent('work_open', { slug: p.slug, from: 'featured' })}
          >
            Read the case study
          </Link>
          <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
            Visit {host(p.websiteUrl)}
          </a>
        </div>
      </div>
      <div className="wk-feat-visual" aria-hidden>
        <Browser url={host(p.websiteUrl)} className="wk-feat-browser">
          <Shot src={plaamCatalogue} alt="Plaam headless Shopify store catalogue page" sizes="(max-width: 1023px) 90vw, 46vw" />
        </Browser>
        <div className="wk-feat-product">
          <Shot src={plaamProduct} alt="Plaam product page on mobile" sizes="(max-width: 1023px) 50vw, 22vw" />
        </div>
        <div className="wk-feat-chip wk-feat-chip--conv">
          <b>16.96%</b>
          <small>of visitors buy</small>
        </div>
        <div className="wk-feat-chip wk-feat-chip--order">
          <span className="sv-live" />
          <span>
            <b>New order</b>
            <small>Lakshmi coins, 10 g</small>
          </span>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- cards */

function SiriPhone({ p }: { p: Project }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = videoRef.current
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <div className="wk-phone">
      <video
        ref={videoRef}
        src={p.video!.src}
        poster={p.video!.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={p.video!.label}
      />
    </div>
  )
}

function ProjectCard({ p, i }: { p: Project; i: number }) {
  const [ref, on] = useInView<HTMLLIElement>()
  const results = VERIFIED_STATS.has(p.id) ? realResults(p, 3) : EXTRA_STATS[p.id] ?? []
  const caseStudy = projectHasCaseStudy(p)
  const url = host(p.websiteUrl)
  const year = isPlaceholder(p.year) ? '' : p.year
  return (
    <li ref={ref} className="wk-card" data-on={on} style={{ '--i': i % 2 } as CSSProperties}>
      <div className="wk-card-media" data-kind={p.video ? 'phone' : 'browser'}>
        {p.video ? (
          <SiriPhone p={p} />
        ) : (
          <Browser url={url || p.title}>
            <Shot src={p.image} alt={p.imageAlt} sizes="(max-width: 899px) 90vw, 44vw" />
          </Browser>
        )}
      </div>
      <div className="wk-card-body">
        <p className="wk-card-meta">
          {p.isOwnProduct ? <span>Our own product</span> : null}
          <span>{p.tag}</span>
          {year ? <span className={p.isOwnProduct ? 'max-sm:hidden' : undefined}>{year}</span> : null}
        </p>
        <h3 className="wk-card-title">{p.title === 'LavviStore' ? 'Lavvi' : p.title}</h3>
        <p className="wk-card-desc">{p.description}</p>
        {results.length ? (
          <dl className="wk-card-stats">
            {results.map((r) => (
              <div key={r.label}>
                <dd><Money>{r.value}</Money></dd>
                <dt>{r.label}</dt>
              </div>
            ))}
          </dl>
        ) : p.statOverlay?.value === 'Live' ? (
          <p className="wk-live">
            <span className="sv-live" />
            {p.isOwnProduct ? `Live at ${url}` : <>Live and taking {p.id === 'workmitra' ? 'bookings' : 'orders'}</>}
          </p>
        ) : null}
        <div className="wk-card-links">
          {caseStudy ? (
            <Link
              to={`/work/${p.slug}`}
              className={`hm-link ${FOCUS_RING}`}
              onClick={() => trackEvent('work_open', { slug: p.slug, from: 'card' })}
            >
              Read the case study
            </Link>
          ) : null}
          {url ? (
            <a
              href={p.websiteUrl}
              target="_blank"
              rel={p.isOwnProduct ? 'noopener' : 'noopener noreferrer'}
              className={`wk-visit ${FOCUS_RING}`}
            >
              {url}
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          ) : null}
        </div>
      </div>
    </li>
  )
}

function EarlierRow({ p }: { p: Project }) {
  const caseStudy = projectHasCaseStudy(p)
  const url = host(p.websiteUrl)
  const label = p.isSample ? 'Practice store' : p.tag
  const title = p.title === 'RDC' ? 'Parul University R&D Cell' : p.title
  const inner = (
    <>
      <span className="wk-also-name">{title}</span>
      <span className="wk-also-kind">{label}</span>
    </>
  )
  return (
    <li>
      {caseStudy ? (
        <Link to={`/work/${p.slug}`} className={`wk-also-item ${FOCUS_RING}`}>
          {inner}
        </Link>
      ) : url ? (
        <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" className={`wk-also-item ${FOCUS_RING}`}>
          {inner}
        </a>
      ) : (
        <span className="wk-also-item">{inner}</span>
      )}
    </li>
  )
}

/* --------------------------------------------------------------- page */

function WorkListing() {
  const featured = PROJECTS.find((p) => p.id === 'plaam')!
  const ORDER = ['lavvi', 'siri-bridal-bangles', 'workmitra', 'medfarer'] // stores first, our own product last
  const listed = ORDER.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean) as Project[]
  const earlier = [
    ...PROJECTS.filter((p) => p.id === 'dden'),
    ...INDEPENDENT_PROJECTS,
    ...PROJECTS.filter((p) => p.isSample),
  ]

  return (
    <div className="hm wk" id="work">
      {/* ---------------------------------------------------------- hero */}
      <section className="wk-hero" aria-labelledby="work-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in">Work</p>
          <h1 id="work-heading" className="wk-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            Stores and platforms, <span className="hm-mark">live and selling.</span>
          </h1>
          <div className="wk-hero-row tm-in" style={{ '--d': '0.18s' } as CSSProperties}>
            <p className="hm-lede">
              Every client project on this page is live on the open web, built and shipped by us. The numbers come
              straight from our clients’ Shopify analytics.
            </p>
            <dl className="wk-hero-stats">
              <div>
                <dt>Sold on stores we built</dt>
                <dd><Money>₹18L+</Money></dd>
              </div>
              <div>
                <dt>Orders placed</dt>
                <dd>1,800+</dd>
              </div>
              <div>
                <dt>Brands live</dt>
                <dd>5</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <div className="hm-shell">
        <Featured p={featured} />
      </div>

      {/* -------------------------------------- clients, then our product */}
      <section className="hm-section" aria-labelledby="wk-clients">
        <div className="hm-shell">
          <div className="wk-head">
            <p className="hm-kicker">More work</p>
            <h2 id="wk-clients" className="hm-h2 mt-5">
              More of what we’ve built.
            </h2>
          </div>
          <ul className="wk-grid">
            {listed.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i} />
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------ earlier */}
      <section className="hm-section !pt-0" aria-labelledby="wk-earlier">
        <div className="hm-shell">
          <div className="wk-also">
            <h2 id="wk-earlier" className="wk-also-title">
              Also built
            </h2>
            <ul className="wk-also-list">
              {earlier.map((p) => (
                <EarlierRow key={p.id} p={p} />
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="hm-section !pt-0" aria-labelledby="wk-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Your project</p>
              <h2 id="wk-cta" className="tm-cta-title">
                Want numbers like these for your brand?
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'work' })}>
                Grow your business
              </CtaButton>
              <Link to="/services" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See our services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default memo(WorkListing)
