'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { CtaButton } from '@/components/home/CtaButton'
import { ALL_PROJECTS, getProjectBySlug, projectHasCaseStudy, type Project } from '@/data/projects'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { ResponsivePicture } from '@/types/images'
import '@/components/home/home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * Case study — hero, the numbers, the story (overview, challenge, solution),
 * a gallery of real screens, then what to read next.
 */

const isPlaceholder = (v?: string) => !v || v.startsWith('PLACEHOLDER')
const host = (url?: string) => (url && !isPlaceholder(url) ? url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '')
const displayTitle = (p: Project) => (p.title === 'PLAAM' ? 'Plaam' : p.title === 'LavviStore' ? 'Lavvi' : p.title)

const LINK = /(\[[^\]]+\]\([^)]+\))/g
const LINK_PARTS = /^\[([^\]]+)\]\(([^)]+)\)$/
function rich(text: string): ReactNode {
  return text.split(LINK).filter(Boolean).map((seg, i) => {
    const m = seg.match(LINK_PARTS)
    if (!m) return <span key={i}>{seg}</span>
    const external = /^https?:\/\//i.test(m[2])
    return (
      <a key={i} href={m[2]} className="cs-link" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {m[1]}
      </a>
    )
  })
}

/** Plaam's running cost against its average month (see HomeBento for the sums). */
const RUNNING: Record<string, { cost: string; parts: string; sales: string; note: string }> = {
  plaam: {
    cost: '₹5,299',
    parts: 'Shopify ₹2,300 + our Care plan ₹2,999',
    sales: '₹1.8L+',
    note: 'Average monthly sales from launch to 8 Dec 2026, from Shopify. Sales, not profit.',
  },
}

function uniqueImages(list: ResponsivePicture[]) {
  const seen = new Set<string>()
  return list.filter((p) => {
    const key = p.img.src
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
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

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [ref, on] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={`cs-reveal ${className}`} data-on={on}>
      {children}
    </div>
  )
}

function Browser({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="wk-browser cs-browser">
      <div className="wk-browser-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span>{url}</span>
      </div>
      <div className="cs-browser-body">{children}</div>
    </div>
  )
}

function CaseStudyBody({ p }: { p: Project }) {
  const url = host(p.websiteUrl)
  const results = p.results.filter((r) => r.value !== '—' && !isPlaceholder(r.label))
  const services = p.services.split('·').map((s) => s.trim().toLowerCase()).filter(Boolean)
  const gallery = uniqueImages([p.heroImage ?? p.image, ...p.gallery]).slice(1)
  const running = RUNNING[p.id]
  const intro = (p.introBody ?? []).filter((t) => !isPlaceholder(t))
  // Only point onward to other e-commerce case studies.
  const next = ALL_PROJECTS.filter((x) => x.slug !== p.slug && projectHasCaseStudy(x) && !x.isIndependent && x.id !== 'dden')
  const nextOne = next[0]

  useEffect(() => {
    trackEvent('case_study_view', { slug: p.slug })
  }, [p.slug])

  return (
    <article className="hm cs" aria-labelledby="cs-title">
      {/* ---------------------------------------------------------- hero */}
      <header className="cs-hero">
        <div className="hm-shell">
          <Link to="/work" className={`bp-back tm-in ${FOCUS_RING}`}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M13 8H3M7 4 3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            All work
          </Link>
          <div className="cs-hero-grid">
            <div>
              <p className="hm-kicker tm-in" style={{ '--d': '0.05s' } as CSSProperties}>
                Case study · {p.tag}
              </p>
              <h1 id="cs-title" className="cs-title tm-in" style={{ '--d': '0.1s' } as CSSProperties}>
                {displayTitle(p)}
              </h1>
              <p className="cs-lead tm-in" style={{ '--d': '0.18s' } as CSSProperties}>
                {p.introHeadline ?? p.tagline ?? p.description}
              </p>
            </div>
            <dl className="cs-facts tm-in" style={{ '--d': '0.26s' } as CSSProperties}>
              {!isPlaceholder(p.year) ? (
                <div>
                  <dt>Year</dt>
                  <dd>{p.year}</dd>
                </div>
              ) : null}
              <div>
                <dt>What we did</dt>
                <dd className="cs-services">
                  {services.map((s) => (
                    <span key={s}>{s === 'ui/ux' ? 'UI/UX' : s.charAt(0).toUpperCase() + s.slice(1)}</span>
                  ))}
                </dd>
              </div>
              {url ? (
                <div>
                  <dt>Live at</dt>
                  <dd>
                    <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" className={`wk-visit ${FOCUS_RING}`}>
                      {url}
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                        <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
          <div className="cs-hero-shot tm-in" style={{ '--d': '0.34s' } as CSSProperties}>
            <Browser url={url || displayTitle(p)}>
              <OptimizedImage src={p.heroImage ?? p.image} alt={p.imageAlt} fill decoding="async" sizes="(max-width: 1279px) 94vw, 1200px" />
            </Browser>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------- results */}
      {results.length ? (
        <section className="hm-section" aria-labelledby="cs-results">
          <div className="hm-shell">
            <Reveal>
              <h2 id="cs-results" className="cs-h2">
                {p.resultsHeading ?? (p.isIndependent ? 'Built to run in production' : 'What it did for the business')}
              </h2>
              <dl className="cs-results">
                {results.map((r, i) => (
                  <div key={r.label} style={{ '--i': i } as CSSProperties}>
                    <dd><Money>{r.value}</Money></dd>
                    <dt>{r.label}</dt>
                    <p>{r.description}</p>
                  </div>
                ))}
              </dl>
            </Reveal>
            {running ? (
              <Reveal>
                <div className="hm-dark cs-running">
                  <div>
                    <p className="hm-kicker">What it costs to run</p>
                    <p className="cs-running-title">
                      <Money>{running.cost}</Money> a month in. <span className="hm-mark"><Money>{running.sales}</Money></span> a month in sales.
                    </p>
                  </div>
                  <div className="cs-running-side">
                    <p><Money>{running.parts}</Money></p>
                    <p className="cs-running-note">{running.note}</p>
                  </div>
                </div>
              </Reveal>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* --------------------------------------------------------- story */}
      <section className="hm-section !pt-0" aria-label="The story">
        <div className="hm-shell cs-story">
          {intro.length ? (
            <Reveal className="cs-block">
              <h2 className="cs-block-h">The brief</h2>
              <div className="cs-prose">
                {intro.map((t) => (
                  <p key={t.slice(0, 24)}>{rich(t)}</p>
                ))}
              </div>
            </Reveal>
          ) : null}
          {!isPlaceholder(p.challenge.body[0]) ? (
            <Reveal className="cs-block">
              <h2 className="cs-block-h">The problem</h2>
              <div className="cs-prose">
                {p.challenge.body.map((t) => (
                  <p key={t.slice(0, 24)}>{rich(t)}</p>
                ))}
              </div>
            </Reveal>
          ) : null}
          {!isPlaceholder(p.solution.body[0]) ? (
            <Reveal className="cs-block">
              <h2 className="cs-block-h">What we built</h2>
              <div className="cs-prose">
                {p.solution.body.map((t) => (
                  <p key={t.slice(0, 24)}>{rich(t)}</p>
                ))}
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* ------------------------------------------------------- gallery */}
      {gallery.length ? (
        <section className="hm-section !pt-0" aria-labelledby="cs-gallery">
          <div className="hm-shell">
            <h2 id="cs-gallery" className="cs-h2">
              Inside the build
            </h2>
            <ul className="cs-gallery">
              {gallery.map((img, i) => (
                <li key={img.img.src} style={{ '--i': i } as CSSProperties}>
                  <Reveal>
                    <figure className="cs-shot">
                      <OptimizedImage src={img} alt={`${displayTitle(p)} screen ${i + 2}`} loading="lazy" decoding="async" sizes="(max-width: 767px) 94vw, 46vw" />
                    </figure>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* --------------------------------------------------- testimonial */}
      {p.testimonial && !isPlaceholder(p.testimonial.quote) ? (
        <section className="hm-section !pt-0">
          <div className="hm-shell">
            <figure className="cs-quote">
              <blockquote>“{p.testimonial.quote}”</blockquote>
              <figcaption>
                <b>{p.testimonial.name}</b>
                <span>{p.testimonial.role}</span>
              </figcaption>
            </figure>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------- next */}
      <section className="hm-section !pt-0" aria-labelledby="cs-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Your store next</p>
              <h2 id="cs-cta" className="tm-cta-title">
                Want results like {displayTitle(p)}’s?
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: `case_${p.slug}` })}>
                Grow your business
              </CtaButton>
              {nextOne ? (
                <Link to={`/work/${nextOne.slug}`} className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                  Next: {displayTitle(nextOne)}
                </Link>
              ) : (
                <Link to="/work" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                  All work
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}

export default function WorkCaseStudy() {
  const { slug } = useParams<{ slug: string }>()
  const project = slug ? getProjectBySlug(slug) : undefined
  if (!project || !projectHasCaseStudy(project)) return <Navigate to="/work" replace />
  return <CaseStudyBody key={project.slug} p={project} />
}
