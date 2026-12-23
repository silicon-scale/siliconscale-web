import { useRef, useState } from 'react'

import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'

/**
 * The Etcetera film: a poster with a play button. The video file is only
 * fetched once someone asks for it, then plays with sound and native controls.
 */
export function EtceteraFilm({ from, className = '' }: { from: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)

  const play = () => {
    setStarted(true)
    trackEvent('film_play', { film: 'etcetera', from })
    const el = video.current
    if (!el) return
    el.muted = false
    void el.play().catch(() => {
      // Autoplay with sound was refused: the native controls are showing, so one more tap plays it.
    })
  }

  return (
    <div className={`es-film ${className}`} data-started={started}>
      <video
        ref={video}
        src="/videos/etcetera-film.mp4"
        poster="/videos/etcetera-film-poster.jpg"
        preload="none"
        playsInline
        controls={started}
        width={1920}
        height={1080}
      />
      {started ? null : (
        <button type="button" className={`es-film-play ${FOCUS_RING}`} onClick={play} aria-label="Play the Etcetera film">
          <span className="es-film-cue">
            <span className="es-film-disc" aria-hidden>
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.4-6.8a.6.6 0 0 0 0-1L8.92 4.7a.6.6 0 0 0-.92.5Z" fill="currentColor" />
              </svg>
            </span>
            <span className="es-film-note">24 seconds, with sound</span>
          </span>
        </button>
      )}
    </div>
  )
}
