'use client'
import { Marked } from '@/i18n/Marked'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { FOCUS_RING } from '@/lib/focus'
import { linkProps } from '@/lib/anchor'
import { trackEvent } from '@/utils/analytics'
import medfarerLogo from '@/assets/project-images/medfarer-logo.webp'
import { CtaButton } from '@/components/home/CtaButton'
import { AgentVisual, CareVisual, PlatformVisual, StoreVisual } from '@/components/home/HomeServices'
import { AgentDemo } from '@/components/home/AgentDemo'
import '@/components/home/home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * Services — a fit finder up top, then one chapter per service with a live
 * demo, what you get, who it suits and real proof.
 */

type ServiceId = 'shopify-headless' | 'development' | 'ai-agents' | 'integrations' | 'care'

type Service = {
  id: ServiceId
  short: string
  title: string
  outcome: string
  body: string
  includes: string[]
  bestFor: string
  proof: { label: string; value: string; to?: string; href?: string }[]
  ask: string
  /** Full page for this service, when one exists. */
  page?: { to: string; label: string }
  Visual: () => ReactNode
}

/* ------------------------------------------------------------ care visual */

function ReportVisual() {
  const rows = [
    'Daily backups taken',
    'Shopify apps updated',
    'Checkout tested on mobile',
    'Page speed checked',
    'New collection page shipped',
  ]
  return (
    <div className="sv-scene">
      <div className="sp-report">
        <div className="sp-report-head">
          <span>
            <b>Monthly care report</b>
            <small>yourbrand.in, example</small>
          </span>
          <span className="sp-report-ok">
            <span className="sv-live" />
            All good
          </span>
        </div>
        <ul>
          {rows.map((r, i) => (
            <li key={r} style={{ '--i': i } as CSSProperties}>
              <span className="sp-tick">✓</span>
              {r}
            </li>
          ))}
        </ul>
      </div>
      <div className="sv-float sp-report-note" style={{ '--d': '1.4s' } as CSSProperties}>
        <b>Something breaks? You hear it from us</b>
        <small>Monitoring alerts us before customers notice</small>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- data */

const SERVICES: Service[] = [
  {
    id: 'shopify-headless',
    short: 'Shopify stores',
    title: 'Headless Shopify stores',
    outcome: 'A store that loads fast, looks like your brand and turns visits into orders.',
    body: "We design and build a custom storefront on top of Shopify's checkout, inventory and payments. You get a store nobody else has, and your team still runs it from the Shopify admin they already know.",
    includes: [
      'Storefront design for your products',
      'Fast React frontend',
      'Shopify checkout, UPI and COD',
      'Collections, filters and search',
      'Speed and SEO basics',
      'Analytics from day one',
    ],
    bestFor: 'Brands selling on Instagram or WhatsApp that need a real store, and Shopify stores that have outgrown their theme.',
    proof: [
      { label: 'Plaam', value: '16.96% of visitors buy', to: '/work/plaam' },
      { label: 'Lavvi', value: '13.99% of visitors buy', href: 'https://lavvistore.com/' },
      { label: 'Siri Bridal Bangles', value: 'Live, Dec 2026', href: 'https://www.siribridalbangles.in/' },
    ],
    ask: 'Ask about a store',
    page: { to: '/services/headless-shopify', label: 'Headless Shopify in detail' },
    Visual: StoreVisual,
  },
  {
    id: 'development',
    short: 'Platforms',
    title: 'Custom platforms & web apps',
    outcome: 'Bookings, marketplaces and portals built around how your business actually runs.',
    body: 'When a store or a template is not enough, we build the system itself: the customer app, the partner app and the admin panel, all working off the same data. It replaces the spreadsheets and WhatsApp threads your team has outgrown.',
    includes: [
      'Customer booking flows',
      'Partner and staff apps',
      'Admin panel and reports',
      'Razorpay payments',
      'Logins and roles',
      'Notifications',
    ],
    bestFor: 'Service businesses, marketplaces and teams running on spreadsheets.',
    proof: [
      { label: 'WorkMitra', value: 'Used by 100+ customers every day', href: 'https://www.workmitra.in/' },
      { label: 'MedFarer', value: 'Our own product, built from brand to launch', href: 'https://medfarer.com' },
    ],
    ask: 'Ask about a platform',
    Visual: PlatformVisual,
  },
  {
    id: 'ai-agents',
    short: 'AI agents',
    title: 'AI agents & automation',
    outcome: 'Agents that answer customers, take orders and do the follow-ups, at any hour.',
    body: 'We build agents around one real job in your business, connected to your store, WhatsApp and CRM. They handle the repetitive conversations and steps, and hand over to a person when it matters.',
    includes: [
      'WhatsApp and Instagram agents',
      'Order and stock lookups',
      'Payment links',
      'Lead follow-ups',
      'CRM updates',
      'Invoices and reminders',
    ],
    bestFor: 'Stores and service businesses that answer the same questions all day.',
    proof: [{ label: 'Try it', value: 'Chat with a demo agent further down this page', href: '#agent-demo' }],
    ask: 'Ask about an agent',
    page: { to: '/whatsapp-agent', label: 'Try the WhatsApp agent demo' },
    Visual: AgentVisual,
  },
  {
    id: 'integrations',
    short: 'Integrations',
    title: 'Integrations',
    outcome: 'Your tools talking to each other, so nobody copies data between them again.',
    body: 'We connect payments, shipping, sheets, messaging and your CRM with APIs and webhooks, so an order placed in one place shows up everywhere it needs to, without anyone retyping it.',
    includes: [
      'Payments and refunds',
      'Shipping and tracking updates',
      'Google Sheets and CRM sync',
      'WhatsApp notifications',
      'APIs and webhooks',
      'Zapier where it fits',
    ],
    bestFor: 'Businesses whose orders, stock and customers live in three different tools.',
    proof: [{ label: 'Connected so far', value: 'Shopify, Razorpay, WhatsApp, Sheets, Zapier, Shiprocket' }],
    ask: 'Ask about an integration',
    Visual: CareVisual,
  },
  {
    id: 'care',
    short: 'Care',
    title: 'Care & maintenance',
    outcome: 'Your site looked after every month, so you hear about problems from us, not a customer.',
    body: 'Once you are live we host, back up, monitor and keep improving the site. Every month you get a short report of what we checked, what we fixed and what we shipped.',
    includes: [
      'Hosting and backups',
      'Uptime monitoring',
      'App and security updates',
      'Bug fixes',
      'Small improvements every month',
      'A monthly report',
    ],
    bestFor: 'Any live store or platform that cannot afford to break quietly.',
    proof: [
      { label: 'Store Ops plans', value: '₹2,999, ₹5,499 or ₹7,499 a month', to: '/#hm-plans' },
      { label: 'Plaam', value: '₹2,999 a month on hosting, ₹1.7 lakh+ a month in sales', to: '/work/plaam' },
    ],
    ask: 'Ask about a Store Ops plan',
    page: { to: '/services/store-ops', label: 'Store Ops plans in detail' },
    Visual: ReportVisual,
  },
]

const PROBLEMS: { q: string; id: ServiceId; why: string }[] = [
  {
    q: 'We sell on Instagram and WhatsApp, but have no proper store',
    id: 'shopify-headless',
    why: 'A store of your own gives customers a place to browse and pay without messaging you first.',
  },
  {
    q: 'Our Shopify store looks like everyone else’s',
    id: 'shopify-headless',
    why: 'A headless storefront keeps Shopify’s checkout and admin, and replaces the theme with a design built for your products.',
  },
  {
    q: 'Bookings and orders live in spreadsheets',
    id: 'development',
    why: 'A platform built around your workflow puts customers, staff and admin on the same live data.',
  },
  {
    q: 'We answer the same customer questions all day',
    id: 'ai-agents',
    why: 'An agent can answer stock and price questions and send payment links, then hand over to you when needed.',
  },
  {
    q: 'Our tools don’t talk to each other',
    id: 'integrations',
    why: 'Connecting payments, shipping and your sheets or CRM means an order is entered once and shows up everywhere.',
  },
  {
    q: 'Our site is live, but nobody looks after it',
    id: 'care',
    why: 'A Store Ops plan covers backups, updates, monitoring and fixes, with a report every month.',
  },
]

const STANDARDS = [
  { title: 'Mobile first', body: 'Designed and tested on phones before desktops, because that is where your customers are.' },
  { title: 'A preview every week', body: 'You see working progress every week, not a big reveal at the end.' },
  { title: 'Founders on every project', body: 'You talk to the people designing and building it, directly.' },
  { title: 'Tested before hand-off', body: 'Checkout, forms and payments are tested on phones and desktops before launch.' },
  { title: 'Explained in plain language', body: 'You get a walkthrough of how to run it, not a black box.' },
  { title: 'Help after launch', body: 'We stay on for fixes and improvements, or hand over cleanly if you prefer.' },
]

const STACK = ['Shopify', 'React', 'TypeScript', 'Node.js', 'Prisma', 'Supabase', 'Razorpay', 'Claude', 'Vercel']

/* ------------------------------------------------------------ helpers */

function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 170
  window.scrollTo({ top, behavior: 'smooth' })
}

function useInView<T extends Element>(rootMargin = '0px 0px -15% 0px') {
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
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin])
  return [ref, on] as const
}

/* ------------------------------------------------------------- finder */

function FitFinder() {
  const [pick, setPick] = useState(0)
  const p = PROBLEMS[pick]
  const svc = SERVICES.find((s) => s.id === p.id)!

  return (
    <div className="sp-finder">
      <p className="sp-finder-q" id="sp-finder-q">
        What’s slowing you down?
      </p>
      <div className="sp-finder-opts" role="radiogroup" aria-labelledby="sp-finder-q">
        {PROBLEMS.map((o, i) => (
          <button
            key={o.q}
            type="button"
            role="radio"
            aria-checked={pick === i}
            className={`sp-opt ${FOCUS_RING}`}
            onClick={() => {
              setPick(i)
              trackEvent('services_finder', { problem: o.id })
            }}
          >
            <span className="sp-opt-dot" aria-hidden />
            {o.q}
          </button>
        ))}
      </div>
      <div className="sp-finder-result" aria-live="polite">
        <div key={pick} className="sp-finder-swap">
          <p className="sp-finder-label">You need</p>
          <p className="sp-finder-svc">{svc.title}</p>
          <p className="sp-finder-why">{p.why}</p>
          <button type="button" className={`sp-finder-link ${FOCUS_RING}`} onClick={() => scrollToId(svc.id)}>
            See how it works
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ chapter */

function Chapter({ s, i }: { s: Service; i: number }) {
  const [ref, on] = useInView<HTMLElement>()
  const Visual = s.Visual
  return (
    <section id={s.id} ref={ref} className="sp-ch" data-on={on} aria-labelledby={`${s.id}-t`}>
      <div className="sp-ch-visual" data-on={on}>
        <Visual />
      </div>
      <div className="sp-ch-copy">
        <p className="sp-ch-num">
          <span>{String(i + 1).padStart(2, '0')}</span>
          {s.short}
        </p>
        <h2 id={`${s.id}-t`} className="sp-ch-title">
          {s.title}
        </h2>
        <p className="sp-ch-outcome">{s.outcome}</p>
        <p className="sp-ch-body">{s.body}</p>

        <h3 className="sp-ch-sub">What you get</h3>
        <ul className="sp-ch-list">
          {s.includes.map((x) => (
            <li key={x}>
              <span className="sp-tick" aria-hidden>
                ✓
              </span>
              {x}
            </li>
          ))}
        </ul>

        <dl className="sp-ch-meta">
          <div>
            <dt>Best for</dt>
            <dd>{s.bestFor}</dd>
          </div>
          <div>
            <dt>Proof</dt>
            <dd>
              <ul className="sp-proof">
                {s.proof.map((pr) => {
                  const inner = (
                    <>
                      <b>{pr.label}</b>
                      <span><Money>{pr.value}</Money></span>
                    </>
                  )
                  return (
                    <li key={pr.label}>
                      {pr.to ? (
                        <Link to={pr.to} className={`sp-proof-a ${FOCUS_RING}`}>
                          {inner}
                        </Link>
                      ) : pr.href ? (
                        <a {...linkProps(pr.href)} className={`sp-proof-a ${FOCUS_RING}`}>
                          {inner}
                        </a>
                      ) : (
                        <span className="sp-proof-a sp-proof-a--plain">{inner}</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
          <Link
            to="/contact"
            className={`hm-link inline-block ${FOCUS_RING}`}
            onClick={() => trackEvent('cta_click', { location: `services_${s.id}` })}
          >
            {s.ask}
          </Link>
          {s.page && (
            <Link to={s.page.to} className={`hm-link inline-block ${FOCUS_RING}`}>
              {s.page.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- index */

function ServiceIndex() {
  const [active, setActive] = useState<ServiceId | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const list = listRef.current
    const a = active && list?.querySelector<HTMLElement>(`a[href="#${active}"]`)
    if (!list || !a) return
    list.scrollTo({ left: a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])
  useEffect(() => {
    const els = SERVICES.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id as ServiceId)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <nav className="sp-index" aria-label="Services on this page">
      <div className="hm-shell">
        <ol className="sp-index-list" ref={listRef}>
          {SERVICES.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={`sp-index-a ${FOCUS_RING}`}
                aria-current={active === s.id ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  history.replaceState(null, '', `#${s.id}`)
                  scrollToId(s.id)
                }}
              >
                <em>{String(i + 1).padStart(2, '0')}</em>
                {s.short}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}

/* --------------------------------------------------------------- page */

export default function ServicesPage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    const t = window.setTimeout(() => scrollToId(id), 450)
    return () => window.clearTimeout(t)
  }, [hash])

  return (
    <div className="hm sp">
      {/* ---------------------------------------------------------- hero */}
      <section className="sp-hero" aria-labelledby="services-heading">
        <div className="hm-shell sp-hero-grid">
          <div>
            <p className="hm-kicker tm-in">Shopify stores, platforms and AI agents</p>
            <h1 id="services-heading" className="sp-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
              <Marked>{'Everything your business runs on, built by [[one team.]]'}</Marked>
            </h1>
            <p className="hm-lede tm-in mt-6" style={{ '--d': '0.18s' } as CSSProperties}>
              Stores, platforms, AI agents, integrations and the care that keeps them running. Pick the problem you
              have and we’ll show you which one fits.
            </p>
            <div className="sp-hero-cta tm-in" style={{ '--d': '0.26s' } as CSSProperties}>
              <CtaButton to="/contact" onClick={() => trackEvent('cta_click', { location: 'services_hero' })}>
                Grow your business
              </CtaButton>
              <p className="sp-hero-note">Shopify Partner, founder-led, reply within 4–6 hours.</p>
            </div>
          </div>
          <div className="tm-in" style={{ '--d': '0.32s' } as CSSProperties}>
            <FitFinder />
          </div>
        </div>
      </section>

      <div>
        <ServiceIndex />

        {/* ------------------------------------------------------ chapters */}
        <div className="hm-shell sp-chapters">
          {SERVICES.map((s, i) => (
            <Chapter key={s.id} s={s} i={i} />
          ))}
        </div>
      </div>

      <AgentDemo />

      {/* ----------------------------------------------------- standards */}
      <section className="hm-section" aria-labelledby="sp-std">
        <div className="hm-shell">
          <div className="hm-dark sp-std">
            <div className="sp-std-head">
              <p className="hm-kicker">On every project</p>
              <h2 id="sp-std" className="hm-h2 mt-5">
                Whichever you pick, you get this.
              </h2>
            </div>
            <ul className="sp-std-grid">
              {STANDARDS.map((x) => (
                <li key={x.title}>
                  <span className="sp-std-tile" aria-hidden />
                  <h3>{x.title}</h3>
                  <p>{x.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------- also + stack */}
      <section className="hm-section !pt-0" aria-label="Also available">
        <div className="hm-shell sp-also">
          <div className="sp-also-card">
            <p className="hm-kicker">Also</p>
            <h2 className="sp-also-title">Getting set up online</h2>
            <p>
              Domain, hosting, Google Workspace and business email, set up properly so you are running the business,
              not researching how to configure it.
            </p>
          </div>
          <div className="sp-also-card">
            <p className="hm-kicker">Built by us</p>
            <h2 className="sp-also-title">Our own products</h2>
            <div className="mt-5 flex items-center gap-3">
              <img src={medfarerLogo} alt="MedFarer logo" width={44} height={44} loading="lazy" decoding="async" className="rounded-xl" />
              <h3 className="hm-h3">MedFarer</h3>
            </div>
            <p>
              Shows patients coming to India for treatment the whole cost of the trip, with flights, visa and stay,
              before they book. We took it from name and logo to launch, and we run it.
            </p>
            <a
              href="https://medfarer.com"
              target="_blank"
              rel="noopener"
              className={`hm-link mt-5 inline-block ${FOCUS_RING}`}
              onClick={() => trackEvent('project_click', { project_name: 'MedFarer', surface: 'services' })}
            >
              Visit medfarer.com
            </a>
          </div>
          <div className="sp-also-card min-[900px]:col-span-2">
            <p className="hm-kicker">Built with</p>
            <ul className="sp-stack">
              {STACK.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link to="/tool-stack" className={`hm-link mt-5 inline-block ${FOCUS_RING}`}>
              See the full tool stack
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="hm-section !pt-0" aria-labelledby="sp-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Not sure yet?</p>
              <h2 id="sp-cta" className="tm-cta-title">
                Tell us the problem. We’ll tell you what fits, even if it’s none of these.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'services_end' })}>
                Grow your business
              </CtaButton>
              <Link to="/work" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See our work
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
