'use client'

import { useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode, useMemo } from 'react'

import { OptimizedImage } from './OptimizedImage'
import { useI18n } from '@/i18n/I18nContext'
import { parseMarked, plainMarked } from '@/i18n/Marked'
import { useReveal } from '../context/RevealContext'
import { useSectionInView } from '@/hooks/useSectionInView'
import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import siriStore from '@/assets/hero/siri-desktop.webp?responsive'
import markWhite from '@/assets/siliconscale-mark-white.svg'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import siriLogo from '@/assets/clients/siri.webp'
import workmitraLogo from '@/assets/clients/workmitra.webp'
import { CtaButton } from './home/CtaButton'
import './home/home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * Hero — a live product scene instead of a picture of one.
 *
 * Back to front: the brand's slanted accent slab, a tilted browser on the
 * Plaam store, a phone actually playing the Siri store walkthrough, and three
 * small UI cards carrying real figures. One staggered entrance; on desktop the
 * layers drift with the pointer at different depths.
 */

const HEADLINE = 'We build software that [[sells.]]'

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

type ChatMsg =
  | { id: number; kind: 'me'; text: string; time: string; read: boolean }
  | { id: number; kind: 'agent'; text: string; time: string; extra?: 'product' | 'pay' }
  | { id: number; kind: 'sys'; text: string }

const FINAL_CHAT: ChatMsg[] = [
  { id: 1, kind: 'me', text: 'Hi! Do you have bridal bangle sets in size 2.6?', time: '10:42', read: true },
  { id: 2, kind: 'agent', text: 'Yes, 3 sets are in stock in 2.6. This one is our bestseller:', time: '10:42', extra: 'product' },
  { id: 3, kind: 'me', text: 'Lovely. Can I pay by UPI?', time: '10:43', read: true },
  { id: 4, kind: 'agent', text: 'Of course. Here is your secure link.', time: '10:43', extra: 'pay' },
  { id: 5, kind: 'sys', text: 'Paid. Order #1048 confirmed' },
]

function Ticks({ read }: { read: boolean }) {
  return (
    <svg viewBox="0 0 18 10" className="hs-ticks" data-read={read} aria-hidden>
      <path d="M1 5.5 3.8 8.3 9.5 1.8M7 7.6l.7.7 5.7-6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * A customer chatting with a SiliconScale AI sales agent, played like a real
 * conversation: typing in the input bar, send, read ticks, "typing…", a
 * product card, a UPI link that gets tapped, and the order confirmation.
 */
function AgentChat({ run }: { run: boolean }) {
  const [msgs, setMsgs] = useState<ChatMsg[]>(FINAL_CHAT)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [paying, setPaying] = useState(false)
  const [fading, setFading] = useState(false)
  const [sent, setSent] = useState(0)

  useEffect(() => {
    if (!run) {
      setMsgs(FINAL_CHAT)
      setDraft('')
      setTyping(false)
      setPaying(false)
      setFading(false)
      return
    }
    let alive = true
    const timers = new Set<number>()
    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const t = window.setTimeout(() => {
          timers.delete(t)
          if (alive) resolve()
          else reject(new Error('stopped'))
        }, ms)
        timers.add(t)
      })
    let id = 100
    const push = (m: ChatMsg) => setMsgs((list) => [...list, m])

    const typeAndSend = async (text: string, time: string) => {
      for (let i = 1; i <= text.length; i++) {
        setDraft(text.slice(0, i))
        const ch = text[i - 1]
        await sleep(ch === ' ' ? 70 : ch === '?' || ch === '.' || ch === '!' ? 160 : 38)
      }
      await sleep(320)
      setDraft('')
      setSent((n) => n + 1)
      const mine = ++id
      push({ id: mine, kind: 'me', text, time, read: false })
      await sleep(650)
      setMsgs((list) => list.map((m) => (m.id === mine && m.kind === 'me' ? { ...m, read: true } : m)))
    }

    const play = async () => {
      for (;;) {
        setMsgs([])
        setPaying(false)
        setFading(false)
        await sleep(700)
        await typeAndSend('Hi! Do you have bridal bangle sets in size 2.6?', '10:42')
        await sleep(250)
        setTyping(true)
        await sleep(1500)
        setTyping(false)
        push({ id: ++id, kind: 'agent', text: 'Yes, 3 sets are in stock in 2.6. This one is our bestseller:', time: '10:42', extra: 'product' })
        await sleep(1900)
        await typeAndSend('Lovely. Can I pay by UPI?', '10:43')
        await sleep(200)
        setTyping(true)
        await sleep(1100)
        setTyping(false)
        push({ id: ++id, kind: 'agent', text: 'Of course. Here is your secure link.', time: '10:43', extra: 'pay' })
        await sleep(1500)
        setPaying(true)
        await sleep(900)
        push({ id: ++id, kind: 'sys', text: 'Paid. Order #1048 confirmed' })
        await sleep(3600)
        setFading(true)
        await sleep(650)
      }
    }
    play().catch(() => {})
    return () => {
      alive = false
      timers.forEach((t) => window.clearTimeout(t))
      timers.clear()
    }
  }, [run])

  return (
    <div className="hs-chat" data-fading={fading}>
      <div className="hs-chat-head">
        <span className="hs-chat-avatar">
          <img src={markWhite} alt="" width={14} height={14} />
        </span>
        <span className="hs-chat-who">
          <b>Store assistant</b>
          <small data-typing={typing}>{typing ? 'typing…' : 'AI agent by SiliconScale'}</small>
        </span>
      </div>
      <div className="hs-chat-body">
        {msgs.map((m) => (
          <div key={m.id} className="hs-row" data-kind={m.kind}>
            <div className="hs-row-inner">
              {m.kind === 'sys' ? (
                <div className="hs-sys">
                  <span className="hs-sys-tick">✓</span>
                  {m.text}
                </div>
              ) : (
                <div className={`hs-msg hs-msg--${m.kind}`}>
                  {m.text}
                  {m.kind === 'agent' && m.extra === 'product' ? (
                    <span className="hs-prod">
                      <span className="hs-prod-img" />
                      <span className="hs-prod-meta">
                        <b>Kundan set</b>
                        <small>₹1,850, size 2.6</small>
                      </span>
                    </span>
                  ) : null}
                  {m.kind === 'agent' && m.extra === 'pay' ? (
                    <span className="hs-pay" data-pressed={paying}>
                      {paying ? 'Paid with UPI ✓' : 'Pay ₹1,850 with UPI'}
                    </span>
                  ) : null}
                  <span className="hs-meta">
                    {m.time}
                    {m.kind === 'me' ? <Ticks read={m.read} /> : null}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
        {typing ? (
          <div className="hs-row" data-kind="agent">
            <div className="hs-row-inner">
              <div className="hs-msg hs-msg--agent hs-typing">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        ) : null}
      </div>
      <div className="hs-chat-input" data-active={draft.length > 0}>
        <span className="hs-draft">
          {draft ? (
            <>
              {draft}
              <span className="hs-caret" />
            </>
          ) : (
            'Message'
          )}
        </span>
        <i key={sent} className="hs-send">
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </i>
      </div>
    </div>
  )
}

function HeroScene({ shown, motion }: { shown: boolean; motion: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)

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


  return (
    <div
      ref={stageRef}
      className="hs-stage"
      data-shown={shown}
      role="img"
      aria-label="A SiliconScale AI agent taking an order over chat on a phone, in front of a store we built, with cards showing 18 lakh rupees sold, a 14 to 17 percent conversion rate and an order taken on WhatsApp"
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
            <span className="hs-url">siribridalbangles.in</span>
          </div>
          <div className="hs-window-body">
            <OptimizedImage
              src={siriStore}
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
          <AgentChat run={shown && motion} />
        </div>
      </Layer>

      <Layer className="hs-card hs-order" depth={36} order={3}>
        <span className="hs-order-icon">
          <span>₹</span>
        </span>
        <span className="hs-order-text">
          <b>Order taken on WhatsApp</b>
          <small>By your AI agent, just now</small>
        </span>
      </Layer>

      <Layer className="hs-card hs-conv" depth={30} order={4}>
        <Ring value={15.5} />
        <span>
          <b>14–17%</b>
          <small>of visitors buy</small>
        </span>
      </Layer>

      <Layer className="hs-card hs-sales" depth={32} order={5}>
        <small>Plaam sells every month</small>
        <b><Money>₹1.8L+</Money></b>
        <Sparkline />
        <small className="hs-sales-foot">on <Money>₹5.3K</Money> a month to run</small>
      </Layer>
    </div>
  )
}

function HeroSectionComponent() {
  const { revealStarted } = useReveal()
  const prefersReducedMotion = useReducedMotion()
  const hasRevealedRef = useRef(false)
  const sectionRef = useRef<HTMLElement>(null)
  // Phones and low-powered devices get the headline and lede in place at first render:
  // waiting on an entrance there only delays the largest paint. The scene still animates.
  const [revealClassOn, setRevealClassOn] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('fx-lite'),
  )

  useSectionInView(sectionRef, { initial: true })

  useEffect(() => {
    if (revealStarted) hasRevealedRef.current = true
  }, [revealStarted])

  const shouldReveal = hasRevealedRef.current || revealStarted || !!prefersReducedMotion

  useEffect(() => {
    if (!shouldReveal) return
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

  // The headline is animated word by word, so it is translated as a whole here
  // (word order differs by language) rather than by the page-level text layer.
  const { t } = useI18n()
  const headlineText = t(HEADLINE)
  // One animated unit per word; the highlighted phrase stays one unit. `gap` is
  // false where the language writes two units with no space between them.
  const headline = useMemo(() => {
    const units: { text: string; mark: boolean; gap: boolean }[] = []
    for (const part of parseMarked(headlineText)) {
      if (part.kind === 'mark') {
        units.push({ text: part.text, mark: true, gap: false })
        continue
      }
      if (/^\s/.test(part.text) && units.length) units[units.length - 1].gap = true
      // Japanese has no spaces: a comma is where the line may turn.
      const words = part.text.trim().split(/\s+/).filter(Boolean)
      words.forEach((w, i) => {
        const pieces = w.split(/(?<=[、，])/).filter(Boolean)
        pieces.forEach((piece, j) =>
          units.push({
            text: piece,
            mark: false,
            gap: j === pieces.length - 1 && (i < words.length - 1 || /\s$/.test(part.text)),
          }),
        )
      })
    }
    return units
  }, [headlineText])

  const onStart = useCallback(() => trackEvent('cta_click', { location: 'hero' }), [])
  const onWork = useCallback(() => trackEvent('cta_click', { location: 'hero_work' }), [])

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      className="hm hr-hero relative isolate w-full overflow-hidden"
      data-in={revealClassOn}
      style={{ contain: 'layout paint' }}
    >
      <div aria-hidden className="hs-backdrop" />

      <div className="hm-shell grid min-h-[100svh] grid-cols-1 content-center gap-y-12 pb-16 pt-28 sm:pt-32 lg:grid-cols-[1fr_1.08fr] lg:gap-x-8 lg:pb-20">
        {/* ---------------------------------------------------------- copy */}
        <div className="relative z-10 flex flex-col lg:self-center">
          <p className="hm-kicker hr-fade" style={{ '--hd': '0s' } as CSSProperties}>
            Commerce engineering studio
          </p>

          <h1 className="hm-display mt-6" aria-label={plainMarked(headlineText)} data-i18n-done>
            {headline.map((w, i) => (
              <Fragment key={`${i}-${w.text}`}>
                <span className="hr-line" aria-hidden>
                  <span className="hr-word" style={{ '--hd': `${0.12 + i * 0.075}s` } as CSSProperties}>
                    {w.mark ? (
                      <span className="hm-mark" data-ready={revealClassOn ? 'true' : 'false'}>
                        {w.text}
                      </span>
                    ) : (
                      w.text
                    )}
                  </span>
                </span>
                {w.gap && i < headline.length - 1 ? ' ' : null}
              </Fragment>
            ))}
          </h1>

          <p className="hm-lede hr-fade mt-7" style={{ '--hd': '0.6s' } as CSSProperties}>
            Headless Shopify stores, custom platforms and agentic systems for
            businesses that have outgrown templates and spreadsheets.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <span className="hr-pop" style={{ '--hd': '0.75s' } as CSSProperties}>
              <CtaButton to="/contact" onClick={onStart}>
                Grow your business
              </CtaButton>
            </span>
            <span className="hr-pop" style={{ '--hd': '0.84s' } as CSSProperties}>
              <Link to="/work" onClick={onWork} className={`${FOCUS_RING} hm-btn hm-btn--ghost`}>
                See our work
              </Link>
            </span>
          </div>

          <div className="mt-10 flex items-center gap-4 sm:gap-5">
            <div className="hs-logos hr-pop" style={{ '--hd': '0.95s' } as CSSProperties} aria-hidden>
              {[plaamLogo, lavviLogo, siriLogo, workmitraLogo, ddenLogo].map((src, i) => (
                <span
                  key={src}
                  className="hr-logo"
                  style={{ zIndex: 5 - i, '--hd': `${1.05 + i * 0.08}s` } as CSSProperties}
                >
                  <img src={src} alt="" width={44} height={44} />
                </span>
              ))}
            </div>
            <p
              className="hr-fade min-w-0 text-[0.8rem] leading-5 sm:text-sm sm:leading-6"
              style={{ color: '#4B5563', '--hd': '1.2s' } as CSSProperties}
            >
              <strong className="block text-[0.98rem] font-semibold tracking-[-0.02em] sm:text-[1.05rem]" style={{ color: '#0B1220' }}>
                Serving 2,900+ customers
              </strong>
              Trusted by 5 growing brands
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
