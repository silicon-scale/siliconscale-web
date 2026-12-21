import { useEffect, useRef, type CSSProperties } from 'react'

type LazyVideoProps = {
  src: string
  poster: string
  label: string
  style?: CSSProperties
  className?: string
}

/**
 * A muted, looping clip that costs nothing until it is about to be seen.
 * The file is fetched only when the clip nears the viewport, plays only while
 * on screen, and stays a still poster for visitors on Data Saver or who prefer
 * reduced motion.
 */
export function LazyVideo({ src, poster, label, style, className }: LazyVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || typeof IntersectionObserver === 'undefined') return
    const root = document.documentElement
    const still =
      root.classList.contains('save-data') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) return

    let loaded = false
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!loaded) {
              loaded = true
              video.src = src
            }
            void video.play().catch(() => {})
          } else if (loaded) {
            video.pause()
          }
        }
      },
      { rootMargin: '240px 0px' },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [src])

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      style={style}
      className={className}
    />
  )
}
