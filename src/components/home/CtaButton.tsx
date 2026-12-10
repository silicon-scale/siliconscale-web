import { useCallback, useRef, type MouseEvent, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'

import { FOCUS_RING } from '@/lib/focus'
import './home.css'

type Props = {
  to: string
  children: string
  /** ink on paper (default), blue on dark panels, compact for the navbar. */
  variant?: 'ink' | 'blue'
  size?: 'md' | 'sm'
  className?: string
  onClick?: () => void
  /** Marks an in-page primary CTA; the navbar hides its own while one is on screen. */
  primary?: boolean
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
      <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Primary call to action with its micro-interactions:
 * - magnetic pull towards the pointer (fine pointers only)
 * - label rolls to a second copy on hover / keyboard focus
 * - arrow leaves to the right while a new one slides in, the slanted tile squares up
 * - a light sweep across the pill, a press-down, and a ripple from the click point
 * All movement is skipped when the visitor prefers reduced motion.
 */
export function CtaButton({ to, children, variant = 'ink', size = 'md', className = '', onClick, primary = true }: Props) {
  const ref = useRef<HTMLAnchorElement>(null)
  const raf = useRef(0)

  const reduced = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onMove = useCallback((e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse' || reduced()) return
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
      const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
      el.style.setProperty('--mx', (x * 6).toFixed(2) + 'px')
      el.style.setProperty('--my', (y * 5).toFixed(2) + 'px')
    })
  }, [])

  const onLeave = useCallback(() => {
    cancelAnimationFrame(raf.current)
    ref.current?.style.setProperty('--mx', '0px')
    ref.current?.style.setProperty('--my', '0px')
  }, [])

  const onPress = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      const el = ref.current
      if (el && !reduced()) {
        const r = el.getBoundingClientRect()
        const dot = document.createElement('span')
        dot.className = 'hm-cta-ripple'
        dot.style.left = `${e.clientX - r.left}px`
        dot.style.top = `${e.clientY - r.top}px`
        el.appendChild(dot)
        window.setTimeout(() => dot.remove(), 700)
      }
      onClick?.()
    },
    [onClick],
  )

  return (
    <Link
      ref={ref}
      to={to}
      data-primary-cta={primary ? '' : undefined}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onPress}
      className={`hm-cta hm-cta--${variant} hm-cta--${size} ${FOCUS_RING} ${className}`}
    >
      <span className="hm-cta-roll" aria-hidden>
        <span>{children}</span>
        <span>{children}</span>
      </span>
      <span className="sr-only">{children}</span>
      <span className="hm-cta-icon" aria-hidden>
        <span className="hm-cta-arrows">
          <Arrow />
          <Arrow />
        </span>
      </span>
    </Link>
  )
}
