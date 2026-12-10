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
const SORA = 'Sora, system-ui, -apple-system, "Segoe UI", sans-serif'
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
    background: accent ? 'var(--brand-gold)' : '#12161D',
    border: accent ? 'none' : '1px solid #23272E',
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
          background: 'rgba(7,9,12,0.78)',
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
      className="relative isolate w-full overflow-hidden bg-page"
      style={{ contain: 'layout paint', fontFamily: SORA }}
    >
      <div className="mx-auto grid min-h-[100svh] w-full max-w-[84rem] grid-cols-1 content-center gap-y-12 px-5 pb-16 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-[1.08fr_1fr] lg:grid-rows-[auto_auto] lg:gap-x-10 lg:gap-y-0 lg:px-12 lg:pb-20 xl:px-16">
        {/* ---------------------------------------------------------- copy */}
        <div className="flex max-w-[38rem] flex-col lg:col-start-1 lg:row-start-1 lg:self-end">
          <p
            className={itemClass(0, 'text-sm sm:text-[0.95rem]')}
            style={{ color: '#A9B4C2' }}
            onTransitionEnd={clearWillChange}
          >
            Shopify Partner studio in Nellore, India
          </p>

          <h1
            className={itemClass(1, 'mt-5 font-semibold text-white')}
            style={{
              fontSize: 'clamp(2.75rem, 6.4vw, 6.4rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.045em',
              textWrap: 'balance',
            }}
            onTransitionEnd={clearWillChange}
          >
            We build software that sells.
          </h1>

          <p
            className={itemClass(2, 'mt-6 max-w-[33rem] text-base leading-7 sm:text-lg sm:leading-8')}
            style={{ color: '#A9B4C2' }}
            onTransitionEnd={clearWillChange}
          >
            Headless Shopify stores, custom platforms and agentic systems for
            businesses that have outgrown templates and spreadsheets.
          </p>

          <div
            className={itemClass(3, 'mt-9 flex flex-wrap items-center gap-x-7 gap-y-4')}
            onTransitionEnd={clearWillChange}
          >
            <Link
              to="/contact"
              onClick={onStart}
              className={`${FOCUS_RING} inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[0.95rem] font-semibold transition-colors duration-200 hover:bg-[#b9cde8]`}
              style={{ background: 'var(--brand-gold)', color: '#07090C' }}
            >
              Start a project
            </Link>
            <Link
              to="/work"
              onClick={onWork}
              className={`${FOCUS_RING} inline-flex min-h-12 items-center text-[0.95rem] font-semibold text-white underline decoration-white/30 underline-offset-[6px] transition-colors duration-200 hover:decoration-[var(--brand-gold)]`}
            >
              See the work
            </Link>
          </div>

        </div>

        {/* -------------------------------------------------------- mosaic */}
        <div className="relative mx-auto w-full max-w-[24rem] sm:max-w-[32rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[38rem] lg:self-center">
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
                <span className="mt-1 text-[9px] leading-4 sm:text-[11px]" style={{ fontFamily: MONO, opacity: 0.72 }}>
                  typical store: 1–3%
                </span>
              </div>
            </Tile>
          </div>
        </div>
        <dl
          className={itemClass(3, 'grid max-w-[38rem] grid-cols-3 gap-4 border-t pt-6 sm:gap-8 lg:col-start-1 lg:row-start-2 lg:mt-12 lg:self-start')}
          style={{ borderColor: '#23272E' }}
          onTransitionEnd={clearWillChange}
        >
          {[
            { value: '₹18L+', label: 'in sales on stores we built' },
            { value: '1,800+', label: 'orders since launch' },
            { value: '2,900+', label: 'customers served' },
          ].map((s) => (
            <div key={s.value} className="min-w-0">
              <dt className="sr-only">{s.label}</dt>
              <dd
                className="text-2xl font-semibold text-white sm:text-[1.9rem]"
                style={{ letterSpacing: '-0.03em', lineHeight: 1.1 }}
              >
                {s.value}
              </dd>
              <dd
                className="mt-2 text-[11px] leading-4 sm:text-xs sm:leading-5"
                style={{ fontFamily: MONO, color: '#A9B4C2' }}
                aria-hidden="true"
              >
                {s.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export const HeroSection = memo(HeroSectionComponent)
