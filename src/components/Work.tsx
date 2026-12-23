'use client'
import { Marked } from '@/i18n/Marked'

import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { CtaButton } from '@/components/home/CtaButton'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import { PROJECTS, projectHasCaseStudy, type Project } from '@/data/projects'
import plaamCatalogue from '@/assets/case-studies/plaam/2.webp?responsive'
import plaamProduct from '@/assets/case-studies/plaam/3.webp?responsive'
import etceteraHome from '@/assets/project-images/etcetera.webp?responsive'
import etceteraRoom from '@/assets/project-images/etcetera-room.webp?responsive'
import etceteraPhone from '@/assets/project-images/etcetera-phone.webp?responsive'
import plateRooms from '@/assets/project-images/etcetera-story/plate-03.webp?responsive'
import platePhones from '@/assets/project-images/etcetera-story/plate-05.webp?responsive'
import plateBag from '@/assets/project-images/etcetera-story/plate-06.webp?responsive'
import plateStates from '@/assets/project-images/etcetera-story/plate-07.webp?responsive'
import { ETCETERA_FILM, MEDFARER_FILM, ProjectFilm } from '@/components/work/ProjectFilm'
import mfStamps from '@/assets/project-images/medfarer-story/stamps.webp?responsive'
import mfEstimate from '@/assets/project-images/medfarer-story/estimate.webp?responsive'
import mfPrices from '@/assets/project-images/medfarer-story/prices.webp?responsive'
import mfLogo from '@/assets/project-images/medfarer-story/logo.webp?responsive'
import type { ResponsivePicture } from '@/types/images'
import '@/components/home/home.css'
import { Money } from '@/context/CurrencyContext'

const MEDFARER_PROJECT = PROJECTS.find((p) => p.id === 'medfarer')!

/*
 * Work — Plaam as the featured case study, then every live client project
 * with its real numbers and our own product, then Etcetera, our own store.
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
            {p.isOwnProduct ? `Live at ${url}` : p.id === 'workmitra' ? 'Live and taking bookings' : 'Live and taking orders'}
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

/* ------------------------------------------------------- our own store */

type OwnProject = {
  id: string
  url: string
  /** Label in the browser frame of the picture. */
  frame: string
  kicker: string
  title: string
  lead: string
  body: string
  parts: readonly string[]
  visit: string
  brandKit: string
  /** Wall colour behind the three screens. */
  wall: string
  shots: { home: ResponsivePicture; homeAlt: string; side: ResponsivePicture; sideAlt: string; phone: ResponsivePicture; phoneAlt: string }
  film: { film: string; src: string; poster: string; label: string }
  plates: readonly ResponsivePicture[]
}

const ETCETERA: OwnProject = {
  id: 'etcetera',
  url: 'https://etcetera-store.vercel.app',
  frame: 'Etcetera',
  kicker: 'Where stores are going',
  title: 'Etcetera, the store we built for ourselves.',
  lead: 'We know how people like to shop, so we built the store we would want to shop in.',
  body: 'Etcetera is our own concept store for small things: bag charms, phone charms, lockets and keyrings. Every piece hangs like an exhibit in a gallery, and you can pick one up and swing it. It shows how we think online stores should feel, and what we can build for your brand.',
  parts: [
    'Name, logo and brand kit',
    '50 pieces across five rooms, with stock kept in Shopify',
    'Checkout that records every order in Shopify',
    'Every screen designed, down to sold out, offline and error',
  ],
  visit: 'Visit Etcetera',
  brandKit: 'https://etcetera-store.vercel.app/brand',
  wall: '#ede7dc',
  shots: {
    home: etceteraHome,
    homeAlt: 'Etcetera home page, with charms hanging from a brass rail',
    side: etceteraRoom,
    sideAlt: 'Etcetera lockets room on a deep red wall',
    phone: etceteraPhone,
    phoneAlt: 'Etcetera product page on a phone: glass cherries hanging on a green wall',
  },
  film: ETCETERA_FILM,
  plates: [plateRooms, platePhones, plateBag, plateStates],
}

const MEDFARER: OwnProject = {
  id: 'medfarer',
  url: 'https://medfarer.com',
  frame: 'medfarer.com',
  kicker: 'Our own product',
  title: 'MedFarer, the product we built for ourselves.',
  lead: 'Treatment abroad is usually priced one bill at a time. We built the site that shows the whole trip.',
  body: MEDFARER_PROJECT.description,
  parts: [
    'Name, logo and brand kit',
    'Trip estimates with flights, visas and stay',
    'Price ranges for 36 treatments',
    'A directory of hospitals, city by city',
  ],
  visit: 'Visit MedFarer',
  brandKit: 'https://medfarer.com/brand',
  wall: '#ffe4d6',
  shots: {
    home: MEDFARER_PROJECT.image,
    homeAlt: MEDFARER_PROJECT.imageAlt,
    side: MEDFARER_PROJECT.gallery[1],
    sideAlt: '',
    phone: MEDFARER_PROJECT.gallery[2],
    phoneAlt: '',
  },
  film: MEDFARER_FILM,
  plates: [mfStamps, mfEstimate, mfPrices, mfLogo],
}

function OwnProjectSection({ p }: { p: OwnProject }) {
  const [ref, on] = useInView<HTMLElement>()
  const titleId = `wk-own-${p.id}`
  return (
    <section ref={ref} id={p.id} className="wk-own" data-on={on} aria-labelledby={titleId}>
      <div className="wk-own-top">
        <div className="wk-own-visual" aria-hidden style={{ background: p.wall }}>
          <div className="wk-own-stage">
            <Browser url={p.frame} className="wk-own-browser">
              <Shot src={p.shots.home} alt={p.shots.homeAlt} sizes="(max-width: 1023px) 90vw, 52vw" />
            </Browser>
            <div className="wk-own-room">
              <Shot src={p.shots.side} alt={p.shots.sideAlt} sizes="(max-width: 1023px) 46vw, 24vw" />
            </div>
            <div className="wk-own-phone">
              <Shot src={p.shots.phone} alt={p.shots.phoneAlt} sizes="(max-width: 1023px) 30vw, 14vw" />
            </div>
          </div>
        </div>
        <div className="wk-own-copy">
          <p className="hm-kicker">{p.kicker}</p>
          <h2 id={titleId} className="wk-own-title">
            {p.title}
          </h2>
          <p className="wk-own-lead">{p.lead}</p>
          <p className="wk-own-body">{p.body}</p>
          <ul className="wk-own-parts">
            {p.parts.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="wk-own-actions">
            <a
              href={p.url}
              target="_blank"
              rel="noopener"
              className={`hm-btn hm-btn--ink ${FOCUS_RING}`}
              onClick={() => trackEvent('work_open', { slug: p.id, from: 'own-store' })}
            >
              {p.visit}
            </a>
            <Link
              to={`/work/${p.id}`}
              className={`hm-link ${FOCUS_RING}`}
              onClick={() => trackEvent('work_open', { slug: p.id, from: 'own-store-story' })}
            >
              How it was designed
            </Link>
            <a href={p.brandKit} target="_blank" rel="noopener" className={`hm-link ${FOCUS_RING}`}>
              See its brand kit
            </a>
          </div>
        </div>
      </div>
      <div className="wk-own-reel">
        <ProjectFilm {...p.film} from="work" />
        <div className="wk-own-plates" aria-hidden>
          {p.plates.map((src) => (
            <Link key={src.img.src} to={`/work/${p.id}`} tabIndex={-1} className="wk-own-plate">
              <Shot src={src} alt="" sizes="(max-width: 1023px) 46vw, 22vw" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- page */

function WorkListing() {
  const featured = PROJECTS.find((p) => p.id === 'plaam')!
  const ORDER = ['lavvi', 'siri-bridal-bangles', 'workmitra'] // client work; our own product and store have their own sections below
  const listed = ORDER.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean) as Project[]

  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 450)
    return () => window.clearTimeout(t)
  }, [hash])

  return (
    <div className="hm wk" id="work">
      {/* ---------------------------------------------------------- hero */}
      <section className="wk-hero" aria-labelledby="work-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in">Work</p>
          <h1 id="work-heading" className="wk-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            <Marked>{'Stores and platforms, [[live and selling.]]'}</Marked>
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
                <dd>4</dd>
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

      {/* ------------------------------------------------- our own store */}
      <div className="hm-shell">
        <OwnProjectSection p={MEDFARER} />
        <OwnProjectSection p={ETCETERA} />
      </div>

      {/* ------------------------------------------------------------ CTA */}
      <section className="hm-section" aria-labelledby="wk-cta">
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
