'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { MARK_TILES, WORD_SILICONSCALE, WORD_TECH } from './brand/lockupPaths'

export interface IntroLoaderProps {
  /** Whether the loader should be visible (opacity/pointer-events). */
  visible: boolean
  /** Called when the curtain lift animation completes. */
  onExitComplete: () => void
  /** Called shortly after the curtain starts lifting, so the page can begin its entrance underneath. */
  onExitStart?: () => void
}

/** Progress toward ~95% while the mark builds, tile by tile. */
const FILL_TO_95_MS = 1150
/** Smooth completion 95→100 once assets are ready (or when already ready). */
const FILL_TO_100_MS = 260
/** Curtain lift into the Hero. */
const EXIT_MS = 760
/** Hard failsafe from mount → handoff. */
const FAILSAFE_MS = FILL_TO_95_MS + FILL_TO_100_MS + EXIT_MS + 500

/** Update the visible % counter at most this often — avoids React churn during fill. */
const COUNTER_INTERVAL_MS = 50
/** Progress at which each tile of the mark lands (TL, TR, BL, accent BR). */
const TILE_AT = [0.06, 0.3, 0.54, 0.8] as const

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n))
}

function waitCriticalAssets(signal: AbortSignal): Promise<void> {
  const fontsReady = (async () => {
    try {
      if (document.fonts?.load) {
        await Promise.all([
          document.fonts.load('600 48px "Sora"'),
          document.fonts.load('400 16px "Sora"'),
        ])
        await document.fonts.ready
      }
    } catch {
      /* ignore — failsafe still releases */
    }
  })()

  return new Promise((resolve) => {
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      resolve()
    }
    signal.addEventListener('abort', finish, { once: true })
    fontsReady.then(finish)
  })
}

export function IntroLoader({ visible, onExitComplete, onExitStart }: IntroLoaderProps) {
  const exitFiredRef = useRef(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const progressRef = useRef(0)
  const lastCounterAtRef = useRef(0)

  const [exiting, setExiting] = useState(false)
  const [animating, setAnimating] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const applyProgress = useCallback((p: number, forceCounter = false) => {
    const progress = clamp01(p)
    progressRef.current = progress
    const bar = barRef.current
    if (bar) bar.style.transform = `scaleX(${progress})`
    const root = rootRef.current
    if (root) {
      const step = TILE_AT.filter((t) => progress >= t).length
      if (root.dataset.step !== String(step)) root.dataset.step = String(step)
    }

    const now = performance.now()
    if (
      forceCounter ||
      now - lastCounterAtRef.current >= COUNTER_INTERVAL_MS ||
      progress >= 1
    ) {
      lastCounterAtRef.current = now
      const pct = Math.round(progress * 100)
      if (pctRef.current) pctRef.current.textContent = `${pct}%`
      if (root) root.setAttribute('aria-valuenow', String(pct))
    }
  }, [])

  const finish = useCallback(() => {
    if (exitFiredRef.current) return
    exitFiredRef.current = true
    setAnimating(false)
    onExitComplete()
  }, [onExitComplete])

  // Primary sequence: fill → asset gate → 100% → zoom exit
  useEffect(() => {
    if (reducedMotion) {
      applyProgress(1, true)
      const t = window.setTimeout(() => {
        setExiting(true)
        window.setTimeout(finish, 220)
      }, 120)
      return () => clearTimeout(t)
    }

    const abort = new AbortController()
    let cancelled = false
    let raf = 0
    let completeRaf = 0
    let assetsReady = false
    let fill95Done = false

    applyProgress(0, true)

    waitCriticalAssets(abort.signal).then(() => {
      assetsReady = true
      maybeCompleteTo100()
    })

    const start = performance.now()

    const tickFill95 = (now: number) => {
      if (cancelled) return
      const t = clamp01((now - start) / FILL_TO_95_MS)
      const eased = 1 - (1 - t) ** 2.2
      applyProgress(eased * 0.95)
      if (t < 1) {
        raf = requestAnimationFrame(tickFill95)
      } else {
        fill95Done = true
        maybeCompleteTo100()
      }
    }
    raf = requestAnimationFrame(tickFill95)

    function maybeCompleteTo100() {
      if (cancelled || !fill95Done || !assetsReady) return
      const completeStart = performance.now()
      const from = Math.max(progressRef.current, 0.95)
      const tick = (now: number) => {
        if (cancelled) return
        const t = clamp01((now - completeStart) / FILL_TO_100_MS)
        const eased = 1 - (1 - t) ** 1.6
        applyProgress(from + (1 - from) * eased, t >= 1)
        if (t < 1) {
          completeRaf = requestAnimationFrame(tick)
        } else {
          setExiting(true)
        }
      }
      completeRaf = requestAnimationFrame(tick)
    }

    return () => {
      cancelled = true
      abort.abort()
      cancelAnimationFrame(raf)
      cancelAnimationFrame(completeRaf)
    }
  }, [applyProgress, finish, reducedMotion])

  // Failsafe — viewport-independent hard release
  useEffect(() => {
    const t = window.setTimeout(finish, reducedMotion ? 500 : FAILSAFE_MS)
    return () => clearTimeout(t)
  }, [finish, reducedMotion])

  // Start the page entrance while the curtain is still lifting.
  const exitStartRef = useRef(onExitStart)
  exitStartRef.current = onExitStart
  useEffect(() => {
    if (!exiting) return
    const t = window.setTimeout(() => exitStartRef.current?.(), reducedMotion ? 0 : 220)
    return () => clearTimeout(t)
  }, [exiting, reducedMotion])

  // After exit transition ends (or duration fallback)
  useEffect(() => {
    if (!exiting) return
    const t = window.setTimeout(finish, EXIT_MS + 80)
    return () => clearTimeout(t)
  }, [exiting, finish])

  return (
    <div
      ref={rootRef}
      data-step="0"
      className={[
        'intro-loader',
        exiting ? 'intro-loader--exit' : '',
        visible ? '' : 'intro-loader--hidden',
        animating ? 'intro-loader--animating' : '',
        reducedMotion ? 'intro-loader--still' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onTransitionEnd={(e) => {
        if (exitFiredRef.current) return
        if (!exiting) return
        if (e.target !== e.currentTarget) return
        if (e.propertyName !== 'transform') return
        finish()
      }}
      role="progressbar"
      aria-label="Loading SiliconScale Tech"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <style>{`
        .intro-loader {
          --il-ink: #0B1220;
          --il-accent: #4A6890;
          --il-blue: #8FABD4;
          --il-ease: cubic-bezier(0.22, 1, 0.36, 1);
          --il-spring: cubic-bezier(0.34, 1.5, 0.64, 1);
          position: fixed;
          inset: 0;
          z-index: 300;
          display: grid;
          place-items: center;
          background: #F4F6F9;
          transform: translate3d(0, 0, 0);
          pointer-events: auto;
          transition: transform ${EXIT_MS}ms cubic-bezier(0.76, 0, 0.24, 1);
          backface-visibility: hidden;
        }
        /* Faint construction grid, the same one the hero sits on. */
        .intro-loader::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(to right, rgba(11, 18, 32, 0.045) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(11, 18, 32, 0.045) 1px, transparent 1px);
          background-size: 64px 64px;
          -webkit-mask-image: radial-gradient(45% 45% at 50% 50%, #000 10%, transparent 75%);
          mask-image: radial-gradient(45% 45% at 50% 50%, #000 10%, transparent 75%);
          transition: opacity 0.4s;
        }
        /* Exit: the paper lifts away like a curtain, with a blue edge. */
        .intro-loader::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: -6px;
          height: 6px;
          background: var(--il-blue);
        }
        .intro-loader--exit { transform: translate3d(0, -101%, 0); }
        .intro-loader--exit .il-stage { opacity: 0; transform: translate3d(0, -24px, 0); }
        .intro-loader--animating.intro-loader--exit { will-change: transform; }
        .intro-loader--hidden { opacity: 0; pointer-events: none; }

        .il-stage {
          position: relative;
          width: min(78vw, 30rem);
          transition: opacity 0.35s ease, transform 0.5s var(--il-ease);
        }
        .il-lockup { display: block; width: 100%; height: auto; overflow: visible; }

        .il-tile {
          transform-box: fill-box;
          transform-origin: 50% 50%;
          opacity: 0;
          transform: translate(-10px, 14px) scale(0.55);
          transition:
            opacity 0.35s var(--il-ease),
            transform 0.7s var(--il-spring);
        }
        .intro-loader[data-step='1'] .il-t0,
        .intro-loader[data-step='2'] :is(.il-t0, .il-t1),
        .intro-loader[data-step='3'] :is(.il-t0, .il-t1, .il-t2),
        .intro-loader[data-step='4'] .il-tile { opacity: 1; transform: none; }

        .il-word {
          transform: translate(0, 100px);
          transition: transform 0.9s var(--il-ease) 0.1s;
        }
        .il-tech { transition-delay: 0.22s; }
        .intro-loader:not([data-step='0']) .il-word { transform: none; }

        .il-meta {
          display: flex;
          align-items: center;
          gap: 0.9rem;
          margin-top: clamp(1.1rem, 3vw, 1.6rem);
          padding-left: 1.5%;
          font-family: 'Sora', 'Anek Telugu', 'Sora Fallback', system-ui, -apple-system, 'Segoe UI', sans-serif;
          font-size: clamp(0.7rem, 0.6rem + 0.35vw, 0.8rem);
          color: rgba(11, 18, 32, 0.55);
        }
        .il-track {
          position: relative;
          flex: 1;
          height: 4px;
          border-radius: 2px;
          overflow: hidden;
          background: rgba(11, 18, 32, 0.08);
          transform: skewX(-14deg);
        }
        .il-bar {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, var(--il-ink), var(--il-accent) 70%, var(--il-blue));
          transform-origin: 0 50%;
          transform: scaleX(0);
        }
        .il-pct {
          min-width: 2.6em;
          text-align: right;
          font-variant-numeric: tabular-nums;
          color: var(--il-ink);
          font-weight: 600;
        }

        .intro-loader--still .il-tile,
        .intro-loader--still .il-word { opacity: 1; transform: none; transition: none; }
        @media (prefers-reduced-motion: reduce) {
          .intro-loader, .il-stage, .il-tile, .il-word { transition: none; }
        }
      `}</style>

      <div className="il-stage" aria-hidden>
        <svg className="il-lockup" viewBox="0 0 651 100" role="presentation">
          <defs>
            <clipPath id="il-word-slot">
              <rect x="100" y="0" width="560" height="100" />
            </clipPath>
          </defs>
          <g transform="scale(1.0638) translate(-4 -3)">
            {MARK_TILES.map((d, i) => {
              const fill = i === 3 ? 'var(--il-accent)' : 'var(--il-ink)'
              return (
                <path
                  key={i}
                  className={`il-tile il-t${i}`}
                  d={d}
                  fill={fill}
                  stroke={fill}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
              )
            })}
          </g>
          <g clipPath="url(#il-word-slot)">
            <path className="il-word" d={WORD_SILICONSCALE} fill="var(--il-ink)" />
            <path className="il-word il-tech" d={WORD_TECH} fill="var(--il-accent)" />
          </g>
        </svg>

        <div className="il-meta">
          <span className="il-track">
            <span className="il-bar" ref={barRef} />
          </span>
          <span className="il-pct" ref={pctRef}>
            0%
          </span>
        </div>
      </div>
    </div>
  )
}
