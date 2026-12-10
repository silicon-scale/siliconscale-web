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
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import siriLogo from '@/assets/clients/siri.webp'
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

function HeroScene({ shown, motion }: { shown: boolean; motion: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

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

  // Play the store walkthrough only while the hero is on screen.
  useEffect(() => {
    const v = videoRef.current
    const stage = stageRef.current
    if (!v || !stage) return
    if (!motion) {
      v.pause()
      return
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void v.play().catch(() => {})
      else v.pause()
    })
    io.observe(stage)
    return () => io.disconnect()
  }, [motion])

  return (
    <div
      ref={stageRef}
      className="hs-stage"
      data-shown={shown}
      role="img"
      aria-label="A phone playing the Siri Bridal Bangles store in front of the Plaam store in a browser, with cards showing Plaam's sales, its 16.96% conversion rate and a new order"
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
          <video
            ref={videoRef}
            src="/videos/siri-bridal-bangles.mp4"
            poster="/videos/siri-bridal-bangles-poster.jpg"
            muted
            loop
            playsInline
            autoPlay={motion}
            preload="metadata"
          />
        </div>
      </Layer>

      <Layer className="hs-card hs-order" depth={36} order={3}>
        <span className="hs-order-icon">
          <span>₹</span>
        </span>
        <span className="hs-order-text">
          <b>New order on plaam.in</b>
          <small>Paid via UPI, just now</small>
        </span>
      </Layer>

      <Layer className="hs-card hs-conv" depth={30} order={4}>
        <Ring value={16.96} />
        <span>
          <b>16.96%</b>
          <small>of visitors buy</small>
        </span>
      </Layer>

      <Layer className="hs-card hs-sales" depth={32} order={5}>
        <small>Plaam, total sales</small>
        <b>₹12.8L+</b>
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
            <Link to="/contact" onClick={onStart} className={`${FOCUS_RING} hm-btn hm-btn--ink`}>
              Start a project
            </Link>
            <Link to="/work" onClick={onWork} className={`${FOCUS_RING} hm-btn hm-btn--ghost`}>
              See our work
            </Link>
          </div>

          <div className={itemClass(4, 'mt-10 flex items-center gap-4')} onTransitionEnd={clearWillChange}>
            <div className="flex shrink-0 -space-x-2.5" aria-hidden>
              {[plaamLogo, lavviLogo, ddenLogo, siriLogo].map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover"
                  style={{ boxShadow: '0 0 0 2.5px #F4F6F9' }}
                />
              ))}
            </div>
            <p className="max-w-[17rem] text-sm leading-5" style={{ color: '#4B5563' }}>
              <strong className="font-semibold" style={{ color: '#0B1220' }}>
                ₹18L+ sold
              </strong>{' '}
              on stores we built for Plaam, Lavvi and more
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
