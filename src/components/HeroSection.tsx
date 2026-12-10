'use client'

import { useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type TransitionEvent,
} from 'react'

import { OptimizedImage } from './OptimizedImage'
import { useReveal } from '../context/RevealContext'
import { useSectionInView } from '@/hooks/useSectionInView'
import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import plaamStore from '@/assets/case-studies/plaam/2.webp?responsive'
import markWhite from '@/assets/siliconscale-mark-white.svg'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import siriLogo from '@/assets/clients/siri.webp'
import { CtaButton } from './home/CtaButton'
import './home/home.css'

/*
 * Hero — a live product scene instead of a picture of one.
 *
 * Back to front: the brand's slanted accent slab, a tilted browser on the
 * Plaam store, a phone actually playing the Siri store walkthrough, and three
 * small UI cards carrying real figures. One staggered entrance; on desktop the
 * layers drift with the pointer at different depths.
 */

function clearWillChange(e: TransitionEvent<HTMLElement>) {
  if (e.target !== e.currentTarget) return
  if (e.propertyName !== 'transform' && e.propertyName !== 'opacity') return
  e.currentTarget.style.willChange = 'auto'
  e.currentTarget.classList.remove('is-animating')
}

function Layer({
  className,
  depth,
  order,
  children,
}: {
  className: string
  depth: number
  order: number
  children: ReactNode
}) {
  return (
    <div className={`hs-layer ${className}`} style={{ '--d': depth, '--o': order } as CSSProperties}>
      <div className="hs-inner">{children}</div>
    </div>
  )
}

/** Plaam's sales climbing since launch: shape only, drawn for the card. */
function Sparkline() {
  const line = 'M0 32 L10 30 L20 31 L30 27 L40 28 L50 23 L60 24 L70 18 L80 19 L90 12 L100 13 L110 6 L120 3'
  return (
    <svg viewBox="0 0 120 36" className="hs-spark" aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id="hs-spark-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8FABD4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#8FABD4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L120 36 L0 36 Z`} fill="url(#hs-spark-fill)" />
      <path
        className="hs-spark-line"
        d={line}
        pathLength={1}
        fill="none"
        stroke="#2F4A70"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Ring({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 36 36" className="hs-ring" aria-hidden>
      <circle cx="18" cy="18" r="15" fill="none" stroke="#E6EBF2" strokeWidth="4" />
      <circle
        className="hs-ring-arc"
        cx="18"
        cy="18"
        r="15"
        fill="none"
        stroke="#2F4A70"
        strokeWidth="4.5"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${value} 100`}
        transform="rotate(-90 18 18)"
      />
    </svg>
  )
}

type ChatItem =
  | { at: number; kind: 'them' | 'us'; text: string; extra?: 'product' | 'pay' }
  | { at: number; kind: 'typing' }
  | { at: number; kind: 'system'; text: string }

const CHAT: ChatItem[] = [
  { at: 0, kind: 'them', text: 'Hi! Do you have bridal bangle sets in size 2.6?' },
  { at: 1, kind: 'typing' },
  { at: 2, kind: 'us', text: 'Yes, 3 sets in stock in 2.6. This one is our bestseller:', extra: 'product' },
  { at: 3, kind: 'them', text: 'Lovely. Can I pay by UPI?' },
  { at: 4, kind: 'typing' },
  { at: 5, kind: 'us', text: 'Of course. Here is your secure link.', extra: 'pay' },
  { at: 6, kind: 'system', text: 'Order #1048 confirmed' },
]
const STEP_MS = [1500, 1300, 2300, 1700, 1200, 2300, 3200]
const LAST = STEP_MS.length - 1

/** A SiliconScale AI sales agent taking an order over chat, on a loop. */
function AgentChat({ run }: { run: boolean }) {
  const [step, setStep] = useState(LAST)

  useEffect(() => {
    if (!run) {
      setStep(LAST)
      return
    }
    let t = 0
    const tick = (n: number) => {
      setStep(n)
      const wait = n < 0 ? 700 : STEP_MS[n]
      t = window.setTimeout(() => tick(n >= LAST ? -1 : n + 1), wait)
    }
    // Start from a full conversation so the first paint is never empty.
    t = window.setTimeout(() => tick(-1), 2600)
    return () => window.clearTimeout(t)
  }, [run])

  return (
    <div className="hs-chat" data-reset={step < 0}>
      <div className="hs-chat-head">
        <span className="hs-chat-avatar">
          <img src={markWhite} alt="" width={14} height={14} />
        </span>
        <span className="hs-chat-who">
          <b>Store assistant</b>
          <small>AI agent by SiliconScale</small>
        </span>
      </div>
      <div className="hs-chat-body">
        {CHAT.map((m, i) => {
          if (m.kind === 'typing') {
            return step === m.at ? (
              <div key={i} className="hs-msg hs-msg--us hs-typing">
                <i />
                <i />
                <i />
              </div>
            ) : null
          }
          if (step < m.at) return null
          if (m.kind === 'system') {
            return (
              <div key={i} className="hs-sys">
                <span className="hs-sys-tick">✓</span>
                {m.text}
              </div>
            )
          }
          return (
            <div key={i} className={`hs-msg hs-msg--${m.kind}`}>
              {m.text}
              {m.extra === 'product' ? (
                <span className="hs-prod">
                  <span className="hs-prod-img" />
                  <span className="hs-prod-meta">
                    <b>Kundan set</b>
                    <small>₹1,850, size 2.6</small>
                  </span>
                </span>
              ) : null}
              {m.extra === 'pay' ? <span className="hs-pay">Pay ₹1,850 with UPI</span> : null}
            </div>
          )
        })}
      </div>
      <div className="hs-chat-input">
        <span>Message</span>
        <i />
      </div>
    </div>
  )
}

function HeroScene({ shown, motion }: { shown: boolean; motion: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)

  // Pointer parallax: desktop pointers only, rAF-throttled, off for reduced motion.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !motion) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        stage.style.setProperty('--px', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        stage.style.setProperty('--py', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [motion])


  return (
    <div
      ref={stageRef}
      className="hs-stage"
      data-shown={shown}
      role="img"
      aria-label="A SiliconScale AI agent taking an order over chat on a phone, in front of a store we built, with cards showing 18 lakh rupees sold, a 14 to 17 percent conversion rate and an order taken on WhatsApp"
    >
      <Layer className="hs-slab" depth={5} order={0}>
        <span />
      </Layer>

      <Layer className="hs-browser" depth={12} order={1}>
        <div className="hs-window">
          <div className="hs-window-bar">
            <i />
            <i />
            <i />
            <span className="hs-url">plaam.in</span>
          </div>
          <div className="hs-window-body">
            <OptimizedImage
              src={plaamStore}
              alt=""
              fill
              loading="eager"
              decoding="async"
              sizes="(max-width: 1023px) 80vw, 36vw"
            />
          </div>
        </div>
      </Layer>

      <Layer className="hs-phone" depth={24} order={2}>
        <div className="hs-device">
          <span className="hs-island" />
          <AgentChat run={shown && motion} />
        </div>
      </Layer>

      <Layer className="hs-card hs-order" depth={36} order={3}>
        <span className="hs-order-icon">
          <span>₹</span>
        </span>
        <span className="hs-order-text">
          <b>Order taken on WhatsApp</b>
          <small>By your AI agent, just now</small>
        </span>
      </Layer>

      <Layer className="hs-card hs-conv" depth={30} order={4}>
        <Ring value={15.5} />
        <span>
          <b>14–17%</b>
          <small>of visitors buy</small>
        </span>
      </Layer>

      <Layer className="hs-card hs-sales" depth={32} order={5}>
        <small>Sold on stores we built</small>
        <b>₹18L+</b>
        <Sparkline />
        <small className="hs-sales-foot">Since May 2026</small>
      </Layer>
    </div>
  )
}

function HeroSectionComponent() {
  const { revealStarted } = useReveal()
  const prefersReducedMotion = useReducedMotion()
  const hasRevealedRef = useRef(false)
  const sectionRef = useRef<HTMLElement>(null)
  const [revealClassOn, setRevealClassOn] = useState(false)

  useSectionInView(sectionRef, { initial: true })

  useEffect(() => {
    if (revealStarted) hasRevealedRef.current = true
  }, [revealStarted])

  const shouldReveal = hasRevealedRef.current || revealStarted || !!prefersReducedMotion

  useEffect(() => {
    if (!shouldReveal) {
      setRevealClassOn(false)
      return
    }
    if (prefersReducedMotion) {
      setRevealClassOn(true)
      return
    }
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setRevealClassOn(true))
    })
    return () => cancelAnimationFrame(id)
  }, [shouldReveal, prefersReducedMotion])

  const animate = !prefersReducedMotion

  const itemClass = (index: number, extra = '') =>
    [
      'reveal-item',
      `reveal-item--${index}`,
      extra,
      revealClassOn ? 'is-revealed' : '',
      revealClassOn && animate ? 'is-animating' : '',
    ]
      .filter(Boolean)
      .join(' ')

  const onStart = useCallback(() => trackEvent('cta_click', { location: 'hero' }), [])
  const onWork = useCallback(() => trackEvent('cta_click', { location: 'hero_work' }), [])

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      className="hm relative isolate w-full overflow-hidden"
      style={{ contain: 'layout paint' }}
    >
      <div aria-hidden className="hs-backdrop" />

      <div className="hm-shell grid min-h-[100svh] grid-cols-1 content-center gap-y-12 pb-16 pt-28 sm:pt-32 lg:grid-cols-[1fr_1.08fr] lg:gap-x-8 lg:pb-20">
        {/* ---------------------------------------------------------- copy */}
        <div className="relative z-10 flex flex-col lg:self-center">
          <p className={itemClass(0, 'hm-kicker')} onTransitionEnd={clearWillChange}>
            Shopify Partner studio
          </p>

          <h1 className={itemClass(1, 'hm-display mt-6')} onTransitionEnd={clearWillChange}>
            We build software that{' '}
            <span className="hm-mark" data-ready={revealClassOn ? 'true' : 'false'}>
              sells.
            </span>
          </h1>

          <p className={itemClass(2, 'hm-lede mt-7')} onTransitionEnd={clearWillChange}>
            Headless Shopify stores, custom platforms and agentic systems for
            businesses that have outgrown templates and spreadsheets.
          </p>

          <div className={itemClass(3, 'mt-9 flex flex-wrap items-center gap-3')} onTransitionEnd={clearWillChange}>
            <CtaButton to="/contact" onClick={onStart}>
              Start your business
            </CtaButton>
            <Link to="/work" onClick={onWork} className={`${FOCUS_RING} hm-btn hm-btn--ghost`}>
              See our work
            </Link>
          </div>

          <div className={itemClass(4, 'mt-10 flex items-center gap-4 sm:gap-5')} onTransitionEnd={clearWillChange}>
            <div className="hs-logos" aria-hidden>
              {[plaamLogo, lavviLogo, ddenLogo, siriLogo].map((src, i) => (
                <span key={src} style={{ zIndex: 4 - i }}>
                  <img src={src} alt="" width={44} height={44} />
                </span>
              ))}
            </div>
            <p className="min-w-0 text-[0.8rem] leading-5 sm:text-sm sm:leading-6" style={{ color: '#4B5563' }}>
              <strong className="block text-[0.98rem] font-semibold sm:text-[1.05rem] tracking-[-0.02em]" style={{ color: '#0B1220' }}>
                Serving 2,900+ customers
              </strong>
              Trusted by 4 growing brands
            </p>
          </div>
        </div>

        {/* --------------------------------------------------------- scene */}
        <div className="relative w-full lg:self-center">
          <HeroScene shown={revealClassOn} motion={animate} />
        </div>
      </div>
    </section>
  )
}

export const HeroSection = memo(HeroSectionComponent)
