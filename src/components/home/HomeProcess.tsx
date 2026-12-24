import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'

import { OptimizedImage } from '@/components/OptimizedImage'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import siriStore from '@/assets/hero/siri-desktop-full.webp?responsive'
import './home.css'
import { Marked } from '@/i18n/Marked'

/*
 * "How we ship ideas that work."
 * One object, five stages. On desktop the section pins and a single canvas
 * evolves as you scroll: brief → wireframe → design → build → live.
 * On phones (and for reduced motion) each stage gets its own canvas, stacked.
 */

const STAGES = [
  {
    key: 'brief',
    tag: 'Brief',
    title: 'We learn how you sell today',
    body: 'A call or two about your customers, your products and what is slowing you down. We write it up in plain language.',
    get: 'A written scope, timeline and price',
    cta: 'Send us your brief',
  },
  {
    key: 'wire',
    tag: 'Wireframe',
    title: 'Shape before style',
    body: 'We map every page and the path from browsing to paying, so the structure is right before anything is pretty.',
    get: 'Page layouts you can click through',
    cta: 'Get layouts for your store',
  },
  {
    key: 'design',
    tag: 'Design',
    title: 'Your brand, not a template',
    body: 'Type, colour and product photography come together into screens you approve one by one, on desktop and mobile.',
    get: 'Final designs for every page',
    cta: 'See designs for your brand',
  },
  {
    key: 'build',
    tag: 'Build',
    title: 'Fast, tested, real',
    body: "A custom frontend on Shopify's checkout. We test payments end to end and share a working preview every week.",
    get: 'A preview link that works like the real thing',
    cta: 'Get a working preview',
  },
  {
    key: 'live',
    tag: 'Launch & grow',
    title: 'Live, then better every month',
    body: 'We launch, watch the first orders arrive, and keep improving speed, search and conversion after go-live.',
    get: 'A live store and a team that stays on',
    cta: 'Launch with us',
  },
] as const

const BRIEF = ['Sell bridal bangles online', 'UPI and cash on delivery', 'Orders straight to WhatsApp', 'Live before wedding season']
const CODE = [
  ['k', 'const'],
  ['v', ' { products } '],
  ['k', '= await '],
  ['f', 'shopify.query'],
  ['p', '(COLLECTION)'],
]
const CHECKS = ['Checkout', 'UPI', 'Cash on delivery', 'Mobile', 'Search']
const ORDERS = [
  { item: 'Kundan set, size 2.6', amt: '₹1,850' },
  { item: 'Glass bangles, 2 dozen', amt: '₹640' },
  { item: 'Bridal combo', amt: '₹3,200' },
]

/* ------------------------------------------------------------------ canvas */

function Canvas({ stage }: { stage: number }) {
  const on = (k: number) => stage >= k
  return (
    <div className="hp-canvas" data-stage={stage}>
      <div className="hp-frame">
        <div className="hp-bar">
          <i />
          <i />
          <i />
          <span className="hp-url">yourstore.in</span>
          <span className="hp-pill" data-live={stage === 4}>
            {stage === 4 ? <span className="hp-pill-dot" /> : null}
            {STAGES[stage].tag}
          </span>
        </div>

        <div className="hp-screen">
          {/* 0 · brief */}
          <div className="hp-layer hp-brief" data-on={stage === 0}>
            <p className="hp-brief-title">Project brief</p>
            <ul>
              {BRIEF.map((b, i) => (
                <li key={b} style={{ '--i': i } as CSSProperties}>
                  <span className="hp-tick" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="hp-brief-sign">Signed off by you</p>
          </div>

          {/* 1 · wireframe (stays underneath design as it wipes in) */}
          <svg className="hp-layer hp-wire" data-on={on(1) && stage < 3} viewBox="0 0 160 92" preserveAspectRatio="none" aria-hidden>
            <rect x="4" y="4" width="152" height="8" rx="1.5" />
            <rect x="8" y="20" width="60" height="6" rx="1" />
            <rect x="8" y="30" width="44" height="3" rx="1" />
            <rect x="8" y="36" width="50" height="3" rx="1" />
            <rect x="8" y="45" width="24" height="7" rx="3.5" />
            <rect x="78" y="17" width="78" height="40" rx="2" />
            <path d="M78 17 156 57M156 17 78 57" />
            <rect x="4" y="64" width="35" height="24" rx="2" />
            <rect x="42.5" y="64" width="35" height="24" rx="2" />
            <rect x="81" y="64" width="35" height="24" rx="2" />
            <rect x="119.5" y="64" width="36.5" height="24" rx="2" />
          </svg>

          {/* 2 · design wipes over the wireframe */}
          <div className="hp-layer hp-design" data-on={on(2)}>
            {/* The wipe is two opposite slides (clip moves right, picture moves left inside it):
                transform only, so the browser never repaints the picture while it reveals. */}
            <div className="hp-design-clip">
              <div className="hp-design-img">
                <OptimizedImage src={siriStore} alt="Finished Siri Bridal Bangles storefront design" fill loading="lazy" decoding="async" sizes="(max-width: 1023px) 92vw, 52vw" />
              </div>
            </div>
            <span className="hp-design-edge" aria-hidden />
          </div>

          {/* 3 · build: code editor + checks */}
          <div className="hp-layer hp-code" data-on={stage === 3}>
            <div className="hp-code-head">
              <span>storefront / collection.tsx</span>
            </div>
            <pre>
              <code>
                <span className="hp-line" style={{ '--i': 0 } as CSSProperties}>
                  {CODE.map(([t, s], i) => (
                    <span key={i} className={`hp-tok hp-tok--${t}`}>
                      {s}
                    </span>
                  ))}
                </span>
                <span className="hp-line" style={{ '--i': 1 } as CSSProperties}>
                  <span className="hp-tok hp-tok--k">return</span> <span className="hp-tok hp-tok--p">{'<'}</span>
                  <span className="hp-tok hp-tok--f">Grid</span> <span className="hp-tok hp-tok--v">items</span>
                  <span className="hp-tok hp-tok--p">{'={products} />'}</span>
                </span>
                <span className="hp-line" style={{ '--i': 2 } as CSSProperties}>
                  <span className="hp-tok hp-tok--c">// UPI, COD and cards through Shopify checkout</span>
                </span>
              </code>
            </pre>
            <ul className="hp-checks">
              {CHECKS.map((c, i) => (
                <li key={c} style={{ '--i': i } as CSSProperties}>
                  <span>✓</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {/* 4 · live: orders arrive, chart draws */}
          <div className="hp-layer hp-live" data-on={stage === 4}>
            <div className="hp-orders">
              {ORDERS.map((o, i) => (
                <div key={o.item} className="hp-order" style={{ '--i': i } as CSSProperties}>
                  <span className="hp-order-icon">₹</span>
                  <span className="min-w-0">
                    <b>New order</b>
                    <small>{o.item}</small>
                  </span>
                  <em>{o.amt}</em>
                </div>
              ))}
            </div>
            <div className="hp-chart">
              <small>Sales this week</small>
              <svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden>
                <path className="hp-chart-fill" d="M0 36 L15 33 L30 34 L45 27 L60 28 L75 19 L90 21 L105 10 L120 4 L120 40 L0 40 Z" />
                <path className="hp-chart-line" pathLength={1} d="M0 36 L15 33 L30 34 L45 27 L60 28 L75 19 L90 21 L105 10 L120 4" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <p className="hp-caption">Illustration of a typical store project</p>
    </div>
  )
}


/** The process CTA follows the step in view and jumps to the contact form on this page. */
function StepCta({ stage }: { stage: number }) {
  const s = STAGES[stage]
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('contact')
    trackEvent('cta_click', { location: `home_process_${s.key}` })
    if (!target) return
    e.preventDefault()
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => document.getElementById('hc-name')?.focus({ preventScroll: true }), 900)
  }
  return (
    <a href="#contact" onClick={go} className={`hp-cta ${FOCUS_RING}`}>
      <span className="hp-cta-tile" key={`n${stage}`}>
        <span>0{stage + 1}</span>
      </span>
      <span className="hp-cta-label" key={`l${stage}`}>
        {s.cta}
      </span>
      <span className="hp-cta-arrow" aria-hidden>
        <svg viewBox="0 0 16 16" width="15" height="15">
          <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  )
}

/* ----------------------------------------------------------------- section */

function usePinned() {
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    const set = () => setPinned(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])
  return pinned
}

export function HomeProcess() {
  const pinned = usePinned()
  const trackRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLSpanElement>(null)
  const [stage, setStage] = useState(0)

  useEffect(() => {
    if (!pinned) return
    const el = trackRef.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)))
      if (railRef.current) railRef.current.style.transform = `scaleX(${p})`
      const s = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length * 0.999))
      setStage((prev) => (prev === s ? prev : s))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pinned])

  // Phones and tablets: the page scrolls natively and the step crossing a line a little
  // below mid-screen becomes the current one.
  //
  // Everything here is measured against a screen height that is read once and then held.
  // Some phone browsers resize the page every time their address bar slides away or comes
  // back, which happens constantly while scrolling. Sized in live viewport units, the steps
  // changed height under the reader's thumb and the "current step" line moved with them, so
  // the canvas flicked back and forth between two stages. Held still, none of that can happen.
  const sectionRef = useRef<HTMLElement>(null)
  const flowRef = useRef<HTMLOListElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (pinned) return
    const sec = sectionRef.current
    const list = flowRef.current
    if (!sec || !list) return
    const items = Array.from(list.children) as HTMLElement[]
    if (!items.length) return

    // The small viewport (bars showing) where the browser knows it, the window otherwise.
    const probe = document.createElement('div')
    probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'
    sec.appendChild(probe)
    const read = () => probe.offsetHeight || document.documentElement.clientHeight || window.innerHeight
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    let width = window.innerWidth
    let height = read()
    const publish = () => {
      sec.style.setProperty('--hp-vhu', `${(height / 100).toFixed(3)}px`)
      sec.dataset.h = height <= 620 ? 'short' : height <= 700 ? 'mid' : 'tall'
    }
    publish()

    // The current step only changes once the line is clearly inside another step, so a
    // thumb resting on a boundary cannot make the canvas flip between two stages.
    const SLACK = 24
    let current = 0
    let raf = 0
    const update = () => {
      raf = 0
      const line = height * 0.68
      const box = items[current].getBoundingClientRect()
      let next = current
      if (line > box.bottom + SLACK) {
        while (next < items.length - 1 && line > items[next].getBoundingClientRect().bottom) next++
      } else if (line < box.top - SLACK) {
        while (next > 0 && line < items[next].getBoundingClientRect().top) next--
      }
      if (next !== current) {
        current = next
        setStage(next)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      const w = window.innerWidth
      const h = read()
      if (w !== width || finePointer.matches) {
        // a rotated phone or a resized window: measure again
        width = w
        height = h
        publish()
      } else if (h < height && height - h <= 140) {
        // the browser's bars came back and the page is a little shorter: settle on that once
        height = h
        publish()
      }
      // anything else is the address bar sliding away or the keyboard opening: keep still
      onScroll()
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    // Each step is sized to fill the screen under the stuck canvas, so the canvas's
    // real height is published to CSS and kept current as the screen changes.
    const stageEl = stageRef.current
    const flow = list.parentElement
    let ro: ResizeObserver | undefined
    if (stageEl && flow && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        flow.style.setProperty('--hp-stage-h', `${Math.round(stageEl.offsetHeight)}px`)
        onScroll()
      })
      ro.observe(stageEl)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro?.disconnect()
      probe.remove()
    }
  }, [pinned])

  const jumpTo = useCallback((i: number) => {
    const el = trackRef.current
    if (!el) return
    const span = el.offsetHeight - window.innerHeight
    const top = el.getBoundingClientRect().top + window.scrollY + span * ((i + 0.5) / STAGES.length)
    window.scrollTo({ top, behavior: 'smooth' })
  }, [])

  const head = (
    <div className="hp-head">
      <div>
        <p className="hm-kicker">Process</p>
        <h2 id="hp-heading" className="hp-title">
          <Marked>{'How we ship ideas that [[work.]]'}</Marked>
        </h2>
      </div>
      <div className="hp-head-aside">
        <p>Five steps, one team, and something you can click at every stage.</p>
        {pinned ? <StepCta stage={stage} /> : null}
        <small className="hp-cta-note">Takes about two minutes, no call needed to start.</small>
      </div>
    </div>
  )

  if (!pinned) {
    return (
      <section ref={sectionRef} aria-labelledby="hp-heading" className="hp hp--flow hm-section">
        <div className="hm-shell">
          {head}
          <div className="hp-flow">
            <div className="hp-flow-stage" ref={stageRef}>
              <Canvas stage={stage} />
              <div className="hp-flow-bar">
                <span className="hp-flow-dots" aria-hidden>
                  {STAGES.map((s, i) => (
                    <i key={s.key} data-on={i < stage} data-now={i === stage} />
                  ))}
                </span>
                <StepCta stage={stage} />
              </div>
            </div>
            <ol className="hp-flow-steps" ref={flowRef}>
              {STAGES.map((s, i) => (
                <li key={s.key} className="hp-flow-step" data-state={i === stage ? 'on' : i < stage ? 'done' : 'next'}>
                  <div className="hp-flow-copy">
                    <p className="hp-num">
                      <span>0{i + 1}</span>
                      {s.tag}
                    </p>
                    <h3 className="hp-stage-title">{s.title}</h3>
                    <p className="hp-stage-body">{s.body}</p>
                  </div>
                  <div className="hp-flow-foot">
                    <p className="hp-get">
                      <span>You get</span>
                      <b>{s.get}</b>
                    </p>
                    {/* On a phone each step fills the screen under the canvas; this line closes it. */}
                    {i < STAGES.length - 1 ? (
                      <p className="hp-flow-next">
                        <span>Next</span>
                        <b>{STAGES[i + 1].tag}</b>
                        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                          <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </p>
                    ) : (
                      <p className="hp-flow-next hp-flow-next--end">Takes about two minutes, no call needed to start.</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="hp-heading" className="hp hp--pinned">
      <div ref={trackRef} className="hp-track" style={{ '--steps': STAGES.length } as CSSProperties}>
        <div className="hp-sticky">
          <div className="hm-shell hp-sticky-inner">
            {head}
            <div className="hp-body">
              <div className="hp-side">
                <span className="hp-bignum" aria-hidden key={stage}>
                  0{stage + 1}
                </span>
                <ol className="hp-steps">
                  {STAGES.map((s, i) => (
                    <li key={s.key} data-state={i < stage ? 'done' : i === stage ? 'on' : 'next'}>
                      <button type="button" onClick={() => jumpTo(i)} className={`hp-step-btn ${FOCUS_RING}`} aria-current={i === stage ? 'step' : undefined}>
                        <span className="hp-step-tile">{i < stage ? '✓' : `0${i + 1}`}</span>
                        <span className="hp-step-tag">{s.tag}</span>
                      </button>
                      <div className="hp-step-detail">
                        <div>
                          <h3 className="hp-stage-title">{s.title}</h3>
                          <p className="hp-stage-body">{s.body}</p>
                          <p className="hp-get">
                            <span>You get</span>
                            <b>{s.get}</b>
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="hp-stage-col">
                <Canvas stage={stage} />
                <div className="hp-rail" aria-hidden>
                  <span className="hp-rail-fill" ref={railRef} />
                  {STAGES.map((s, i) => (
                    <i key={s.key} data-on={i <= stage} style={{ left: `${(i / (STAGES.length - 1)) * 100}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
