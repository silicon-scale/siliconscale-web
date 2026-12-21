import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'

import { FOCUS_RING } from '@/lib/focus'
import { PROJECTS } from '@/data/projects'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import siriLogo from '@/assets/clients/siri.webp'
import workmitraLogo from '@/assets/clients/workmitra.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import './home.css'
import { Money } from '@/context/CurrencyContext'
import { Marked } from '@/i18n/Marked'

/*
 * Numbers we can back up — every figure printed as a receipt with its
 * line items and source, so the proof sits right under the claim.
 * Line items are read from the project data, so they stay in sync.
 */

function result(id: string, label: string): string {
  return PROJECTS.find((p) => p.id === id)?.results.find((r) => r.label === label)?.value ?? '—'
}

type Line = { k: string; v: string; share?: number; muted?: boolean }
type Receipt = {
  id: string
  label: string
  /** Count-up target and formatting. */
  to: number
  decimals?: number
  prefix?: string
  suffix?: string
  lines: Line[]
  source: string
}

const SOURCE = 'Shopify analytics, to 8 Dec 2026'

const RECEIPTS: Receipt[] = [
  {
    id: 'sales',
    label: 'Sold on stores we built',
    to: 18,
    prefix: '₹',
    suffix: 'L+',
    lines: [
      { k: 'Plaam', v: result('plaam', 'Revenue Generated'), share: 12.8 / 18.1 },
      { k: 'Lavvi', v: result('lavvi', 'Revenue Generated'), share: 5.3 / 18.1 },
    ],
    source: SOURCE,
  },
  {
    id: 'orders',
    label: 'Orders placed',
    to: 1800,
    suffix: '+',
    lines: [
      { k: 'Plaam', v: result('plaam', 'Orders Processed'), share: 1315 / 1806 },
      { k: 'Lavvi', v: result('lavvi', 'Orders Processed'), share: 491 / 1806 },
    ],
    source: SOURCE,
  },
  {
    id: 'conversion',
    label: 'Of Plaam’s visitors buy',
    to: 16.96,
    decimals: 2,
    suffix: '%',
    lines: [
      { k: 'Plaam', v: result('plaam', 'Conversion Rate'), share: 16.96 / 17 },
      { k: 'Lavvi', v: result('lavvi', 'Conversion Rate'), share: 13.99 / 17 },
      { k: 'Typical store', v: '1–3%', share: 2 / 17, muted: true },
    ],
    source: `${SOURCE}; typical is the usual industry range`,
  },
]

const BRANDS = [
  { name: 'Plaam', logo: plaamLogo, href: '/work/plaam' },
  { name: 'Lavvi', logo: lavviLogo, href: 'https://www.lavvistore.com/' },
  { name: 'Siri Bridal Bangles', logo: siriLogo, href: 'https://www.siribridalbangles.in/' },
  { name: 'WorkMitra', logo: workmitraLogo, href: 'https://www.workmitra.in/' },
  { name: 'DDEN', logo: ddenLogo, href: '/work/dden' },
]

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
      { rootMargin: '0px 0px -15% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

function CountUp({ r, run }: { r: Receipt; run: boolean }) {
  // Final value in the HTML for crawlers; the count-up plays when in view.
  const [n, setN] = useState(r.to)
  useEffect(() => {
    if (!run) return
    setN(0)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(r.to)
      return
    }
    let raf = 0
    const start = performance.now()
    const dur = 1400
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      const eased = 1 - Math.pow(1 - p, 4)
      setN(r.to * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, r.to])
  const text = r.decimals ? n.toFixed(r.decimals) : Math.round(n).toLocaleString('en-IN')
  const final = r.decimals ? r.to.toFixed(r.decimals) : r.to.toLocaleString('en-IN')
  return (
    <span className="nb-num">
      <span aria-hidden>
        <Money>{`${r.prefix ?? ''}${text}${r.suffix ?? ''}`}</Money>
      </span>
      <span className="sr-only">
        <Money>{`${r.prefix ?? ''}${final}${r.suffix ?? ''}`}</Money>
      </span>
    </span>
  )
}

function ReceiptCard({ r, i, on }: { r: Receipt; i: number; on: boolean }) {
  return (
    <article className="nb-receipt" style={{ '--i': i } as CSSProperties} aria-labelledby={`nb-${r.id}`}>
      <div className="nb-paper">
      <div className="nb-top">
        <CountUp r={r} run={on} />
        <h3 id={`nb-${r.id}`} className="nb-label">
          {r.label}
        </h3>
      </div>
      <div className="nb-tear" aria-hidden />
      <ul className="nb-lines">
        {r.lines.map((l, j) => (
          <li key={l.k} data-muted={l.muted || undefined} style={{ '--j': j, '--share': l.share ?? 0 } as CSSProperties}>
            <span className="nb-line-row">
              <span className="nb-k">{l.k}</span>
              <span className="nb-dots" aria-hidden />
              <span className="nb-v"><Money>{l.v}</Money></span>
            </span>
            {l.share ? (
              <span className="nb-bar" aria-hidden>
                <span />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="nb-source">{r.source}</p>
      </div>
    </article>
  )
}

export function HomeNumbers() {
  const [ref, on] = useInView<HTMLElement>()
  return (
    <section ref={ref} className="hm-section nb" data-on={on} aria-labelledby="hm-numbers">
      <div className="hm-shell">
        <div className="nb-head">
          <div>
            <p className="hm-kicker">Proof</p>
            <h2 id="hm-numbers" className="hm-h2 mt-5">
              <Marked>{'[[Numbers]] we can back up.'}</Marked>
            </h2>
          </div>
          <p className="hm-lede nb-lede">
            Every figure comes with its receipt. They are read from our clients’ Shopify dashboards, not estimated.
          </p>
        </div>

        <div className="nb-grid">
          {RECEIPTS.map((r, i) => (
            <ReceiptCard key={r.id} r={r} i={i} on={on} />
          ))}

          <article className="nb-receipt nb-brands" style={{ '--i': 3 } as CSSProperties} aria-labelledby="nb-brands">
            <div className="nb-paper">
            <div className="nb-top">
              <span className="nb-num">{BRANDS.length}</span>
              <h3 id="nb-brands" className="nb-label">
                Brands live today
              </h3>
            </div>
            <div className="nb-tear" aria-hidden />
            <ul className="nb-brand-list">
              {BRANDS.map((b, j) => {
                const inner = (
                  <>
                    <img src={b.logo} alt="" width={28} height={28} loading="lazy" />
                    <span>{b.name}</span>
                    <span className="sv-live" aria-hidden />
                  </>
                )
                return (
                  <li key={b.name} style={{ '--j': j } as CSSProperties}>
                    {b.href.startsWith('/') ? (
                      <Link to={b.href} className={`nb-brand ${FOCUS_RING}`}>
                        {inner}
                      </Link>
                    ) : (
                      <a href={b.href} target="_blank" rel="noopener noreferrer" className={`nb-brand ${FOCUS_RING}`}>
                        {inner}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
            <p className="nb-source">Each one opens the live site or case study</p>
            </div>
          </article>
        </div>

        <p className="nb-foot">
          Sales and orders are for Plaam and Lavvi, from each launch to 8 December 2026.{' '}
          <Link to="/work" className={`hm-link ${FOCUS_RING}`}>
            See the work
          </Link>
        </p>
      </div>
    </section>
  )
}
