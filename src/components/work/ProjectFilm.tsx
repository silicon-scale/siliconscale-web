import { useRef, useState } from 'react'

import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'

type Props = {
  /** Short name for analytics, e.g. "etcetera". */
  film: string
  src: string
  poster: string
  /** Spoken label of the play button. */
  label: string
  /** Where on the site it is being played from, for analytics. */
  from: string
  className?: string
}

/**
 * A project film: a poster with a play button. The video file is only fetched
 * once someone asks for it, then plays with sound and native controls.
 */
export function ProjectFilm({ film, src, poster, label, from, className = '' }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)

  const play = () => {
    setStarted(true)
    trackEvent('film_play', { film, from })
    const el = video.current
    if (!el) return
    el.muted = false
    void el.play().catch(() => {
      // Autoplay with sound was refused: the native controls are showing, so one more tap plays it.
    })
  }

  return (
    <div className={`es-film ${className}`} data-started={started}>
      <video ref={video} src={src} poster={poster} preload="none" playsInline controls={started} width={1920} height={1080} />
      {started ? null : (
        <button type="button" className={`es-film-play ${FOCUS_RING}`} onClick={play} aria-label={label}>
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

export const ETCETERA_FILM = { film: 'etcetera', src: '/videos/etcetera-film.mp4', poster: '/videos/etcetera-film-poster.jpg', label: 'Play the Etcetera film' } as const
export const MEDFARER_FILM = { film: 'medfarer', src: '/videos/medfarer-film.mp4', poster: '/videos/medfarer-film-poster.jpg', label: 'Play the MedFarer film' } as const
