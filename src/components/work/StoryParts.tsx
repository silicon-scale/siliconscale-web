import { useEffect, useRef, useState, type ReactNode } from 'react'

import { OptimizedImage } from '@/components/OptimizedImage'
import type { ResponsivePicture } from '@/types/images'

/* Building blocks of the "how it was designed" pages under /work. */

export function useInView<T extends Element>() {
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
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

export function Chapter({ id, title, children, media }: { id: string; title: string; children: ReactNode; media?: ReactNode }) {
  const [ref, on] = useInView<HTMLElement>()
  return (
    <section ref={ref} className="es-chapter cs-reveal" data-on={on} aria-labelledby={id}>
      <div className="es-chapter-head">
        <h2 id={id} className="es-h2">
          {title}
        </h2>
        <div className="es-prose">{children}</div>
      </div>
      {media}
    </section>
  )
}

export function Plate({ src, alt, eager = false }: { src: ResponsivePicture; alt: string; eager?: boolean }) {
  return (
    <figure className="es-plate">
      <OptimizedImage src={src} alt={alt} fill loading={eager ? 'eager' : 'lazy'} decoding="async" sizes="(max-width: 1279px) 94vw, 1200px" />
    </figure>
  )
}

export function Swatches({ label, items }: { label: string; items: readonly { name: string; hex: string; use: string }[] }) {
  return (
    <div className="es-swatches">
      <h3>{label}</h3>
      <ul>
        {items.map((c) => (
          <li key={c.hex}>
            <i style={{ background: c.hex }} />
            <b>{c.name}</b>
            <code>{c.hex}</code>
            <span>{c.use}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
