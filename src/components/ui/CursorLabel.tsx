import { useEffect, useRef, useState } from 'react'

const HOSTS = '[data-cursor], .hm-work-card'

/**
 * A small label that trails the pointer over things worth opening (work cards).
 * Pointer devices only; it is one element moved with transform, and it rests
 * (no frame loop) whenever the pointer is elsewhere.
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('View')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      root.classList.contains('fx-lite')
    ) {
      return
    }

    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let raf = 0
    let on = false

    const frame = () => {
      x += (tx - x) * 0.24
      y += (ty - y) * 0.24
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      raf = on || Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4 ? requestAnimationFrame(frame) : 0
    }

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      const host = e.target instanceof Element ? e.target.closest(HOSTS) : null
      if (host) {
        if (!on) {
          on = true
          x = tx
          y = ty
          setLabel(host.getAttribute('data-cursor') || 'View')
          el.dataset.on = 'true'
        }
        if (!raf) raf = requestAnimationFrame(frame)
      } else if (on) {
        on = false
        el.dataset.on = 'false'
      }
    }
    const hide = () => {
      on = false
      el.dataset.on = 'false'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', hide, { passive: true })
    document.addEventListener('pointerleave', hide)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', hide)
      document.removeEventListener('pointerleave', hide)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={ref} className="cl" data-on="false" aria-hidden>
      <span className="cl-pill">
        <span>{label}</span>
        <svg viewBox="0 0 16 16" width="11" height="11">
          <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  )
}
