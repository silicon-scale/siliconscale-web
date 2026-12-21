import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { FOCUS_RING } from '@/lib/focus'
import { linkProps } from '@/lib/anchor'
import { trackEvent } from '@/utils/analytics'
import siriStore from '@/assets/hero/siri-desktop-full.webp?responsive'
import workmitraShot from '@/assets/project-images/workmitra.webp?responsive'
import markWhite from '@/assets/siliconscale-mark-white.svg'
import { CtaButton } from './CtaButton'
import './home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * What we do — four services, scroll-driven.
 * Desktop: a pinned stage on the left plays a live demo of the service in view.
 * Mobile: each service carries its own demo inline.
 */

type Proof = { text: string; to?: string; href?: string }
type Service = {
  id: string
  title: string
  outcome: string
  body: string
  bestFor: string
  includes: string[]
  proof: Proof
  Visual: () => ReactNode
}

/* ----------------------------------------------------------- visuals */

function Browser({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="sv-browser">
      <div className="sv-browser-bar">
        <i />
        <i />
        <i />
        <span>{url}</span>
      </div>
      <div className="sv-browser-body">{children}</div>
    </div>
  )
}

export function StoreVisual() {
  return (
    <div className="sv-scene sv-scene--store">
      <Browser url="siribridalbangles.in">
        <OptimizedImage src={siriStore} alt="Siri Bridal Bangles headless Shopify store built by SiliconScale" fill loading="lazy" decoding="async" sizes="(max-width: 1023px) 90vw, 40vw" />
      </Browser>
      <div className="sv-float sv-toast" style={{ '--d': '0.2s' } as CSSProperties}>
        <span className="sv-thumb" />
        <span>
          <b>Added to cart</b>
          <small>Kundan set, size 2.6</small>
        </span>
      </div>
      <div className="sv-float sv-pay" style={{ '--d': '0.45s' } as CSSProperties}>
        <span>Checkout</span>
        <b>Pay with UPI</b>
      </div>
      <div className="sv-float sv-metric" style={{ '--d': '0.7s' } as CSSProperties}>
        <b>16.96%</b>
        <small>conversion on Plaam</small>
      </div>
    </div>
  )
}

export function PlatformVisual() {
  return (
    <div className="sv-scene sv-scene--platform">
      <Browser url="workmitra.in">
        <OptimizedImage src={workmitraShot} alt="WorkMitra home services booking platform built by SiliconScale" fill loading="lazy" decoding="async" sizes="(max-width: 1023px) 90vw, 40vw" />
      </Browser>
      <div className="sv-float sv-booking" style={{ '--d': '0.25s' } as CSSProperties}>
        <span className="sv-cal">
          <small>TUE</small>
          <b>16</b>
        </span>
        <span>
          <b>Booking confirmed</b>
          <small>AC service, 10:00 AM</small>
        </span>
        <span className="sv-ok">✓</span>
      </div>
      <div className="sv-float sv-partner" style={{ '--d': '0.5s' } as CSSProperties}>
        <small>Partner app</small>
        <b>New job assigned</b>
        <span className="sv-bar">
          <span />
        </span>
      </div>
    </div>
  )
}

export function AgentVisual() {
  const nodes = [
    { k: 'in', title: 'WhatsApp', note: '“Is the gold set in stock?”' },
    { k: 'ai', title: 'AI agent', note: 'Checks stock, replies, sends UPI link' },
    { k: 'shop', title: 'Shopify', note: 'Order #1048 created' },
    { k: 'crm', title: 'CRM & invoice', note: 'Customer saved, GST invoice sent' },
  ]
  return (
    <div className="sv-scene sv-scene--agent">
      <ol className="sv-flow">
        {nodes.map((n, i) => (
          <li key={n.k} className="sv-node" data-k={n.k} style={{ '--i': i } as CSSProperties}>
            <span className="sv-node-icon">
              {n.k === 'ai' ? <img src={markWhite} alt="" width={16} height={16} /> : <em>{i + 1}</em>}
            </span>
            <span className="min-w-0">
              <b>{n.title}</b>
              <small>{n.note}</small>
            </span>
          </li>
        ))}
      </ol>
      <p className="sv-flow-foot">
        <span className="sv-live" />
        Runs any hour, hands over to you when it should
      </p>
    </div>
  )
}

export function CareVisual() {
  const tools = ['Shopify', 'Razorpay', 'WhatsApp', 'Google Sheets', 'Zapier', 'Shiprocket']
  return (
    <div className="sv-scene sv-scene--care">
      <div className="sv-hub">
        <span className="sv-hub-core">
          <img src={markWhite} alt="" width={26} height={26} />
        </span>
        {tools.map((t, i) => (
          <span key={t} className="sv-hub-tool" style={{ '--a': `${i * 60 - 90}deg`, '--i': i } as CSSProperties}>
            <span className="sv-hub-line" />
            <span className="sv-hub-chip">{t}</span>
          </span>
        ))}
      </div>
      <div className="sv-float sv-status" style={{ '--d': '0.4s' } as CSSProperties}>
        <span className="sv-live" />
        All systems normal
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- data */

const SERVICES: Service[] = [
  {
    id: 'stores',
    title: 'Headless Shopify stores',
    outcome: 'A store that loads fast, looks like your brand and turns visits into orders.',
    body: "Custom storefronts on Shopify's checkout and inventory, designed around your products instead of a theme. Simple for your team to run day to day.",
    bestFor: 'D2C brands that have outgrown a Shopify theme',
    includes: ['Storefront design', 'React frontend', 'Shopify checkout', 'UPI and COD', 'Speed and SEO', 'Analytics'],
    proof: { text: 'Plaam converts 16.96% of visitors', to: '/work/plaam' },
    Visual: StoreVisual,
  },
  {
    id: 'platforms',
    title: 'Custom platforms & web apps',
    outcome: 'Bookings, marketplaces and portals built around how your business actually runs.',
    body: 'Customer apps, partner apps and admin panels that replace the spreadsheets and WhatsApp threads your team has outgrown.',
    bestFor: 'Service businesses, marketplaces and internal tools',
    includes: ['Booking flows', 'Partner and admin apps', 'Razorpay payments', 'Customer portals', 'Reports'],
    proof: { text: 'WorkMitra books home services in minutes', href: 'https://www.workmitra.in/' },
    Visual: PlatformVisual,
  },
  {
    id: 'agents',
    title: 'Agentic systems & automation',
    outcome: 'AI agents that answer customers, take orders and do the follow-ups, at any hour.',
    body: 'Agents connected to your store, WhatsApp and CRM that handle the repetitive work and hand over to a person when it matters.',
    bestFor: 'Stores taking orders on WhatsApp and Instagram',
    includes: ['WhatsApp agents', 'Order workflows', 'Lead follow-ups', 'CRM automation', 'Invoices'],
    proof: { text: 'Try the live demo just below', href: '#agent-demo' },
    Visual: AgentVisual,
  },
  {
    id: 'care',
    title: 'Integrations & care',
    outcome: 'Your tools connected and your site looked after, so nothing breaks quietly.',
    body: 'We connect payments, shipping, sheets and messaging, then host, monitor and keep improving the site every month.',
    bestFor: 'Any live site that can’t afford downtime',
    includes: ['Payments and shipping', 'APIs and webhooks', 'Hosting and backups', 'Monthly improvements'],
    proof: { text: 'Store Ops plans from ₹2,999 a month', to: '/#hm-plans' },
    Visual: CareVisual,
  },
]

/* ------------------------------------------------------------ section */

export function HomeServices() {
  const [active, setActive] = useState(0)
  const itemRefs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const els = itemRefs.current.filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section aria-labelledby="hm-services" className="px-3 pt-4 sm:px-5 lg:px-6">
      <div className="hm-dark sv mx-auto max-w-[90rem] py-14 lg:py-24">
        <div className="hm-shell">
          <div className="mb-12 flex flex-col gap-6 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="hm-kicker">What we do</p>
              <h2 id="hm-services" className="hm-h2 mt-5">
                Services.
                <sup className="hm-count ml-2 align-super" style={{ color: '#A9B4C2' }}>
                  (4)
                </sup>
              </h2>
            </div>
            <div className="flex max-w-[26rem] flex-col items-start gap-5">
              <p className="text-[0.95rem] leading-7" style={{ color: '#A9B4C2' }}>
                Four things we do well, for businesses that sell online. Most clients start with one and
                add the rest as they grow.
              </p>
            </div>
          </div>

          <div className="sv-grid">
            {/* pinned stage (desktop) */}
            <div className="sv-stage-wrap" aria-hidden>
              <div className="sv-stage">
                {SERVICES.map((s, i) => (
                  <div key={s.id} className="sv-stage-layer" data-on={i === active}>
                    <s.Visual />
                  </div>
                ))}
                <div className="sv-stage-index">
                  {SERVICES.map((s, i) => (
                    <span key={s.id} data-on={i === active} />
                  ))}
                  <em>
                    0{active + 1} / 0{SERVICES.length}
                  </em>
                </div>
              </div>
            </div>

            {/* list */}
            <ol className="sv-list">
              {SERVICES.map((s, i) => (
                <li
                  key={s.id}
                  ref={(el) => (itemRefs.current[i] = el)}
                  data-index={i}
                  data-on={i === active}
                  className="sv-item"
                  onMouseEnter={() => setActive(i)}
                  onFocusCapture={() => setActive(i)}
                >
                  <div className="sv-item-visual" aria-hidden>
                    <s.Visual />
                  </div>
                  <p className="sv-num">(00{i + 1})</p>
                  <h3 className="sv-title">{s.title}</h3>
                  <p className="sv-outcome">{s.outcome}</p>
                  <p className="sv-body">{s.body}</p>
                  <div className="sv-chips">
                    {s.includes.map((c) => (
                      <span key={c} className="hm-chip">
                        {c}
                      </span>
                    ))}
                  </div>
                  <dl className="sv-meta">
                    <div>
                      <dt>Best for</dt>
                      <dd>{s.bestFor}</dd>
                    </div>
                    <div>
                      <dt>Proof</dt>
                      <dd>
                        {!s.proof.href && !s.proof.to ? (
                          <span className="sv-proof sv-proof--plain"><Money>{s.proof.text}</Money></span>
                        ) : s.proof.href ? (
                          <a {...linkProps(s.proof.href)} className={`sv-proof ${FOCUS_RING}`}>
                            <Money>{s.proof.text}</Money>
                            <ArrowIcon />
                          </a>
                        ) : (
                          <Link
                            to={s.proof.to ?? '/'}
                            onClick={() => trackEvent('cta_click', { location: `services_proof_${s.id}` })}
                            className={`sv-proof ${FOCUS_RING}`}
                          >
                            <Money>{s.proof.text}</Money>
                            <ArrowIcon />
                          </Link>
                        )}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>
          </div>

          <div className="sv-cta">
            <div>
              <p className="sv-cta-title">Not sure which one you need?</p>
              <p className="text-sm leading-6" style={{ color: '#A9B4C2' }}>
                Tell us what you sell and where it's stuck. We'll suggest the smallest build that fixes it.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'services' })}>
                Grow your business
              </CtaButton>
              <Link to="/services" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                All services
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden>
      <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
