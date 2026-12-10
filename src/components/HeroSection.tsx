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
import lavviStore from '@/assets/project-images/lavvi.webp?responsive'
import siriStore from '@/assets/hero/siri-store.webp?responsive'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import siriLogo from '@/assets/clients/siri.webp'
import './home/home.css'
import type { ResponsivePicture } from '@/types/images'

/*
 * Hero — "the mark as the showcase".
 *
 * The SiliconScale mark is four tiles on a 14° slant: three neutral, one
 * Signal Blue. Here the same four tiles, in the same proportions, hold the
 * work itself: three shipped storefronts and, in the blue tile, the number
 * those stores are judged by. One orchestrated entrance (tiles settle into
 * the mark), nothing else moves.
 */

const SLANT = 14
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const MONO = '"DM Mono", ui-monospace, monospace'

/** Tile boxes in % of the mosaic, from the logo's construction grid (0–100). */
type TileBox = { left: number; top: number; size: number }
const TILE_TL: TileBox = { left: 4, top: 4, size: 42 }
const TILE_TR: TileBox = { left: 54, top: 21, size: 25 }
const TILE_BL: TileBox = { left: 21, top: 54, size: 25 }
const TILE_BR: TileBox = { left: 54, top: 54, size: 42 }

function clearWillChange(e: TransitionEvent<HTMLElement>) {
  if (e.target !== e.currentTarget) return
  if (e.propertyName !== 'transform' && e.propertyName !== 'opacity') return
  e.currentTarget.style.willChange = 'auto'
  e.currentTarget.classList.remove('is-animating')
}

type TileProps = {
  box: TileBox
  order: number
  shown: boolean
  animate: boolean
  accent?: boolean
  /** Full-bleed media, counter-skewed and scaled to cover the slanted tile. */
  media?: ReactNode
  /** Upright content laid over the tile (labels, the stat). Not scaled. */
  children?: ReactNode
}

function Tile({ box, order, shown, animate, accent, media, children }: TileProps) {
  const style: CSSProperties = {
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.size}%`,
    height: `${box.size}%`,
    borderRadius: 'clamp(10px, 1.6vw, 18px)',
    background: accent ? '#8FABD4' : '#FFFFFF',
    border: accent ? 'none' : '1px solid #D9DFE7',
    boxShadow: accent ? '0 30px 60px -36px rgba(47,74,112,0.7)' : '0 30px 50px -38px rgba(11,18,32,0.45)',
    opacity: shown ? 1 : 0,
    transform: shown ? 'translate3d(0,0,0)' : 'translate3d(0, 36px, 0)',
    transition: animate
      ? `transform 0.9s ${EASE} ${0.35 + order * 0.09}s, opacity 0.9s ${EASE} ${0.35 + order * 0.09}s`
      : 'none',
  }
  return (
    <div className="absolute overflow-hidden" style={style}>
      {media ? (
        <div
          className="absolute inset-0"
          style={{ transform: `skewX(${SLANT}deg) scale(1.32)`, transformOrigin: 'center' }}
        >
          {media}
        </div>
      ) : null}
      {/* Counter-skew so overlay content stays upright inside the slanted tile. */}
      <div className="absolute inset-0" style={{ transform: `skewX(${SLANT}deg)`, transformOrigin: 'center' }}>
        {children}
      </div>
    </div>
  )
}

function Shot({
  src,
  alt,
  position = 'top center',
}: {
  src: ResponsivePicture
  alt: string
  position?: string
}) {
  return (
    <OptimizedImage
        src={src}
        alt={alt}
        fill
        loading="eager"
        decoding="async"
        sizes="(max-width: 1023px) 45vw, 22vw"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: position }}
      />
  )
}

function Label({ children }: { children: ReactNode }) {
  return (
      <span
        className="absolute bottom-[9%] left-[14%] whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[11px]"
        style={{
          fontFamily: MONO,
          background: 'rgba(11,18,32,0.86)',
          color: '#F2F4F7',
          letterSpacing: '0.02em',
          backdropFilter: 'blur(6px)',
        }}
      >
        {children}
      </span>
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
      {/* Construction grid of the mark, faint, behind everything. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(11,18,32,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,18,32,0.05) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 70% 45%, #000 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 70% 45%, #000 20%, transparent 75%)',
        }}
      />
      <div className="hm-shell grid min-h-[100svh] grid-cols-1 content-center gap-y-12 pb-14 pt-28 sm:pt-32 lg:grid-cols-[1.12fr_1fr] lg:gap-x-12 lg:pb-20">
        {/* ---------------------------------------------------------- copy */}
        <div className="flex flex-col lg:self-center">
          <p className={itemClass(0, 'hm-kicker')} onTransitionEnd={clearWillChange}>
            Shopify Partner studio in Nellore, India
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

          <div
            className={itemClass(3, 'mt-9 flex flex-wrap items-center gap-3')}
            onTransitionEnd={clearWillChange}
          >
            <Link to="/contact" onClick={onStart} className={`${FOCUS_RING} hm-btn hm-btn--ink`}>
              Start a project
            </Link>
            <Link to="/work" onClick={onWork} className={`${FOCUS_RING} hm-btn hm-btn--ghost`}>
              See our work
            </Link>
          </div>

          <div
            className={itemClass(4, 'mt-10 flex items-center gap-4')}
            onTransitionEnd={clearWillChange}
          >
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
              <strong className="font-semibold" style={{ color: '#0B1220' }}>₹18L+ sold</strong> on stores we built
              for Plaam, Lavvi and more
            </p>
          </div>
        </div>

        {/* -------------------------------------------------------- mosaic */}
        <div className="relative mx-auto w-full max-w-[23rem] sm:max-w-[30rem] lg:max-w-[38rem] lg:self-center">
          <div
            className="relative aspect-square w-full"
            style={{ transform: `skewX(-${SLANT}deg)`, transformOrigin: 'center' }}
            role="img"
            aria-label="Storefronts built by SiliconScale: plaam.in, lavvistore.com and siribridalbangles.com, arranged as the SiliconScale mark"
          >
            <Tile box={TILE_TL} order={0} shown={revealClassOn} animate={animate} media={<Shot src={plaamStore} alt="" />}>
              <Label>plaam.in</Label>
            </Tile>
            <Tile box={TILE_TR} order={1} shown={revealClassOn} animate={animate} media={<Shot src={lavviStore} alt="" position="center 30%" />}>
              <Label>lavvi</Label>
            </Tile>
            <Tile box={TILE_BL} order={2} shown={revealClassOn} animate={animate} media={<Shot src={siriStore} alt="" position="center 18%" />}>
              <Label>siri</Label>
            </Tile>
            <Tile box={TILE_BR} order={3} shown={revealClassOn} animate={animate} accent>
              <div className="absolute inset-0 flex flex-col justify-center pl-[20%] pr-[8%]" style={{ color: '#07090C' }}>
                <span
                  className="font-semibold"
                  style={{ fontSize: 'clamp(1.35rem, 3.1vw, 2.6rem)', letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' }}
                >
                  14–17%
                </span>
                <span className="mt-2 text-[11px] leading-4 sm:text-[13px] sm:leading-5" style={{ fontWeight: 600 }}>
                  of visitors buy on stores we built
                </span>
                <span className="mt-1 text-[9px] leading-4 sm:text-[11px]" style={{ opacity: 0.72 }}>
                  a typical store: 1–3%
                </span>
              </div>
            </Tile>
          </div>
        </div>
      </div>
    </section>
  )
}

export const HeroSection = memo(HeroSectionComponent)
