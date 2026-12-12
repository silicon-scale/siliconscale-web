import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { trackEvent } from '@/utils/analytics'
import founder from '@/assets/tillu.webp'
import markWhite from '@/assets/siliconscale-mark-white.svg'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import siriLogo from '@/assets/clients/siri.webp'
import workmitraLogo from '@/assets/clients/workmitra.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import { CtaButton } from './CtaButton'
import './home.css'

/*
 * "Built for businesses that need it to actually work."
 * The bento that sits right under the hero: how we work, with proof.
 * Everything animates once when scrolled into view; the small loops only run while visible.
 */

const PIPELINE = ['Design', 'Storefront', 'Payments', 'AI agent', 'Launch'] as const

const UPDATES = [
  { title: 'Design finalised', meta: 'Homepage and product page', when: 'Mon' },
  { title: 'Preview link shared', meta: 'Click through on your phone', when: 'Wed' },
  { title: 'Revision completed', meta: '4 changes from your notes', when: 'Thu' },
  { title: 'Checkout tested', meta: 'UPI, cards and COD', when: 'Fri' },
] as const

/* What keeps circling a live store. Rings from the inside out. */
const ORBITS = [
  { ring: 2, label: 'Backups', at: 0 },
  { ring: 2, label: 'Deploys', at: 180 },
  { ring: 3, label: 'Monitoring', at: 90 },
  { ring: 3, label: 'Speed & SEO', at: 270 },
] as const

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting) setSeen(true)
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return { ref, seen, visible }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Counts up to `to` once `run` turns true. */
function useCount(to: number, run: boolean, ms = 1400, decimals = 0) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!run) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      setV(to * (1 - (1 - t) ** 3))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, run, ms])
  return v.toFixed(decimals)
}

function ProgressCard({ run, loop }: { run: boolean; loop: boolean }) {
  const pct = useCount(72, run, 1600)
  const [head, setHead] = useState(0)
  useEffect(() => {
    if (!loop) return
    const t = window.setInterval(() => setHead((h) => (h + 1) % UPDATES.length), 2600)
    return () => window.clearInterval(t)
  }, [loop])
  const shown = [0, 1, 2].map((k) => UPDATES[(head + UPDATES.length - k) % UPDATES.length])

  return (
    <article className="hb-card hb-progress">
      <header className="hb-head">
        <h3 className="hb-title">A working preview every week</h3>
        <p className="hb-sub">You watch it come together, not wait for a big reveal.</p>
      </header>
      <div className="hb-progress-body">
        <div className="hb-ring" style={{ '--p': Number(pct) } as CSSProperties} aria-hidden>
          <span>
            <b>{pct}%</b>
            <small>built</small>
          </span>
        </div>
        <ol className="hb-feed" aria-label="Example project updates">
          {shown.map((u, i) => (
            <li key={`${u.title}-${head}-${i}`} className="hb-feed-item" data-fresh={i === 0 && loop}>
              <span className="hb-feed-dot" />
              <span className="min-w-0">
                <b>{u.title}</b>
                <small>{u.meta}</small>
              </span>
              <em>{u.when}</em>
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}

/*
 * Plaam's running cost against its average month of sales.
 * Sales: ₹12.8L+ from launch (10 May 2026) to 8 Dec 2026, about 7 months.
 * Costs: Shopify plan ₹2,300 + our Care plan ₹2,999 a month.
 */
const ROI = { shopify: 2300, care: 2999, monthlySales: 183000 } as const

function RoiCard({ run }: { run: boolean }) {
  const cost = ROI.shopify + ROI.care
  const multiple = Math.floor(ROI.monthlySales / cost)
  const sales = useCount(ROI.monthlySales / 1000, run, 1600, 0)
  const x = useCount(multiple, run, 1600, 0)
  const costShare = (cost / ROI.monthlySales) * 100
  return (
    <article className="hb-card hb-conv hb-roi">
      <header className="hb-head">
        <p className="hb-eyebrow">Plaam, an average month</p>
        <h3 className="hb-title">
          ₹1 in, about <span className="hb-roi-x">₹{x}</span> back in sales.
        </h3>
      </header>
      <div className="hb-roi-rows">
        <div className="hb-roi-row">
          <span className="hb-roi-label">
            Runs the store
            <b>₹{cost.toLocaleString('en-IN')}</b>
          </span>
          <span className="hb-roi-track">
            <span className="hb-roi-fill hb-roi-fill--cost" style={{ '--w': `${Math.max(costShare, 2.5)}%` } as CSSProperties} />
          </span>
          <span className="hb-roi-split">
            Shopify ₹{ROI.shopify.toLocaleString('en-IN')} + our Care plan ₹{ROI.care.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="hb-roi-row">
          <span className="hb-roi-label">
            Sells
            <b>₹{Number(sales) >= 100 ? `${(Number(sales) / 100).toFixed(1)}L` : `${sales}K`}+</b>
          </span>
          <span className="hb-roi-track">
            <span className="hb-roi-fill" style={{ '--w': '100%' } as CSSProperties} />
          </span>
        </div>
      </div>
      <p className="hb-foot">
        Average monthly sales from launch to 8 Dec 2026, from Shopify. Sales, not profit; product and shipping costs
        are the store’s own.
      </p>
    </article>
  )
}

function SearchCard() {
  return (
    <article className="hb-card hb-search">
      <header className="hb-head">
        <h3 className="hb-title">Built to be found on Google</h3>
        <p className="hb-sub">
          Fast pages, clean structure and product data, so search engines show your prices and
          stock right in the results.
        </p>
      </header>
      <div className="hb-serp" aria-hidden>
        <div className="hb-serp-bar">
          <svg viewBox="0 0 16 16" width="14" height="14">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="hb-typed">handmade kundan bangles online</span>
        </div>
        <div className="hb-serp-result">
          <p className="hb-serp-site">
            <span className="hb-serp-fav">S</span>
            <span>
              Siri Bridal Bangles
              <small>siribridalbangles.in › collections › kundan</small>
            </span>
          </p>
          <p className="hb-serp-title">Handmade Kundan Bangles, Customised to Your Size</p>
          <p className="hb-serp-rich">
            <span>₹1,850</span>
            <span className="hb-serp-stock">In stock</span>
            <span>Ships worldwide</span>
          </p>
        </div>
      </div>
      <p className="hb-foot">Example of how a product page appears in search.</p>
    </article>
  )
}

function CareCard({ loop }: { loop: boolean }) {
  return (
    <article className="hb-card hb-care" data-run={loop}>
      <div className="hb-care-inner">
      <header className="hb-head hb-care-head">
        <p className="hb-status">
          <span className="hb-status-dot" />
          All systems normal
        </p>
        <h3 className="hb-title">It doesn't stop at launch.</h3>
        <p className="hb-sub">
          Hosting, deployment and maintenance on every plan. Backups, safe deploys, monitoring and monthly speed and SEO
          work keep circling your store after it goes live.
        </p>
      </header>
      <div className="hb-orbit" aria-hidden>
        {[1, 2, 3].map((r) => (
          <span key={r} className={`hb-orbit-ring hb-orbit-ring--${r}`}>
            {ORBITS.filter((o) => o.ring === r).map((o) => (
              <span key={o.label} className="hb-orbit-sat" style={{ '--at': `${o.at}deg` } as CSSProperties}>
                <span className="hb-orbit-pill">
                  <i />
                  {o.label}
                </span>
              </span>
            ))}
          </span>
        ))}
        <span className="hb-orbit-ping" />
        <span className="hb-orbit-ping hb-orbit-ping--2" />
        <span className="hb-orbit-core">
          <img src={markWhite} alt="" width={22} height={22} />
          <b>Your store</b>
          <small>Live</small>
        </span>
      </div>
      </div>
    </article>
  )
}

function FounderCard() {
  return (
    <article className="hb-card hb-founder">
      <div className="hb-founder-top">
        <span className="hb-founder-photo">
          <img src={founder} alt="Pavan Sohith" width={112} height={112} loading="lazy" decoding="async" />
        </span>
        <span>
          <b>Pavan Sohith</b>
          <small>Founder &amp; CEO, SiliconScale Tech</small>
        </span>
      </div>
      <h3 className="hb-title">Talk to the people building it.</h3>
      <p className="hb-sub">
        No account managers or hand-offs. The person on your call is the person writing your code.
      </p>
      <a
        href="mailto:contact@siliconscale.dev"
        onClick={() => trackEvent('cta_click', { location: 'bento_founder_email' })}
        className="hb-mail"
      >
        contact@siliconscale.dev
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </article>
  )
}

function WholeThingCard() {
  return (
    <article className="hb-card hb-whole">
      <div className="hb-pipe" aria-hidden>
        {PIPELINE.map((p, i) => (
          <span key={p} className="hb-pipe-step" style={{ '--i': i } as CSSProperties}>
            <span className="hb-pipe-tile">
              {i === PIPELINE.length - 1 ? <img src={markWhite} alt="" width={16} height={16} /> : <em>0{i + 1}</em>}
            </span>
            {p}
          </span>
        ))}
        <span className="hb-pipe-pulse" />
      </div>
      <div className="hb-proof">
        <div className="hb-proof-logos" aria-hidden>
          {[plaamLogo, lavviLogo, siriLogo, workmitraLogo, ddenLogo].map((src) => (
            <img key={src} src={src} alt="" width={36} height={36} loading="lazy" decoding="async" />
          ))}
        </div>
        <p className="hb-proof-line">
          Plaam, Lavvi, Siri Bridal Bangles, WorkMitra and DDEN run on what we built.
        </p>
      </div>
      <div className="hb-whole-copy">
        <h3 className="hb-title hb-title--xl">We build the whole thing.</h3>
        <p className="hb-sub">
          Design, storefront, payments, automations and hosting from one team, so you're never
          coordinating five vendors.
        </p>
        <div className="hb-whole-cta">
          <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'bento_whole' })}>
            Grow your business
          </CtaButton>
        </div>
        <ul className="hb-creds">
          <li>Shopify Partner</li>
          <li>MSME (Udyam) registered</li>
          <li>Founder-led</li>
        </ul>
      </div>
    </article>
  )
}

export function HomeBento() {
  const { ref, seen, visible } = useInView<HTMLElement>(0.15)
  const reduced = useReducedMotion()
  const run = seen || reduced
  const loop = visible && !reduced

  return (
    <section ref={ref} aria-labelledby="hb-heading" className="hm-section hb" data-in={run}>
      <div className="hm-shell">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="hm-kicker">How we work</p>
            <h2 id="hb-heading" className="hm-h2 mt-5 max-w-[16ch]">
              Built for businesses that need it to <span className="hm-mark">actually work.</span>
            </h2>
          </div>
          <p className="hm-lede !text-[0.95rem] md:max-w-[22rem] md:pb-2">
            One senior team from first sketch to the store your customers use every day, with the
            numbers to show for it.
          </p>
        </div>

        <div className="hb-grid">
          <div className="hb-a">
            <WholeThingCard />
          </div>
          <div className="hb-b">
            <ProgressCard run={run} loop={loop} />
          </div>
          <div className="hb-c">
            <RoiCard run={run} />
          </div>
          <div className="hb-d">
            <SearchCard />
          </div>
          <div className="hb-e">
            <CareCard loop={loop} />
          </div>
          <div className="hb-f">
            <FounderCard />
          </div>
        </div>
      </div>
    </section>
  )
}
