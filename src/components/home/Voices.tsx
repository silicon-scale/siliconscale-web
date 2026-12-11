import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { ResponsivePicture } from '@/types/images'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import siriLogo from '@/assets/clients/siri.webp'
import workmitraLogo from '@/assets/clients/workmitra.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import plaamShot from '@/assets/case-studies/plaam/2.webp?responsive'
import lavviShot from '@/assets/project-images/lavvi.webp?responsive'
import siriShot from '@/assets/hero/siri-desktop-full.webp?responsive'
import workmitraShot from '@/assets/project-images/workmitra.webp?responsive'
import ddenShot from '@/assets/project-images/dden.webp?responsive'
import './home.css'

/*
 * "In their words." One client at a time on a stage: their quote, with the
 * line that matters highlighted, beside the live site it's about and the
 * numbers behind it. Clients rotate on their own; tap a logo to choose.
 */

type Voice = {
  id: string
  brand: string
  name: string
  role: string
  logo: string
  focus: string
  /** The quote split around the phrase to highlight. */
  before: string
  mark: string
  after: string
  shot: ResponsivePicture
  url: string
  href: string
  internal?: boolean
  facts: { value: string; label: string }[]
}

const VOICES: Voice[] = [
  {
    id: 'lavvi',
    brand: 'Lavvi',
    name: 'Harsha Suggisetti',
    role: 'Lavvi',
    logo: lavviLogo,
    focus: 'Speed and independence',
    before: 'SiliconScale delivered a cost-efficient website ',
    mark: 'in under two weeks.',
    after: ' Their proactive approach made it effortless for our team to manage orders, upload products, and run updates on our own.',
    shot: lavviShot,
    url: 'lavvistore.com',
    href: 'https://www.lavvistore.com/',
    facts: [
      { value: '₹5.3L+', label: 'sold' },
      { value: '491', label: 'orders' },
      { value: '13.99%', label: 'of visitors buy' },
    ],
  },
  {
    id: 'siri',
    brand: 'Siri Bridal Bangles',
    name: 'Siri',
    role: 'Siri Bridal Bangles',
    logo: siriLogo,
    focus: 'Hands-on, start to finish',
    before:
      'SiliconScale turned our vision into a premium, user-friendly storefront while patiently answering every question we had. From setting up Razorpay to sorting out payment issues directly with Shopify, they ',
    mark: 'stayed hands-on until everything was ready to go.',
    after: '',
    shot: siriShot,
    url: 'siribridalbangles.in',
    href: 'https://www.siribridalbangles.in/',
    facts: [
      { value: 'Live', label: 'since Dec 2026' },
      { value: 'Razorpay', label: 'checkout set up' },
    ],
  },
  {
    id: 'workmitra',
    brand: 'WorkMitra',
    name: 'Eshwar',
    role: 'WorkMitra',
    logo: workmitraLogo,
    focus: 'From a rough idea to a platform',
    before: 'Even when our initial requirements were high-level, Pavan stepped directly into our users’ shoes to architect a sophisticated, intuitive platform—',
    mark: 'saving me from having to over-explain every detail',
    after: ' along the way.',
    shot: workmitraShot,
    url: 'workmitra.in',
    href: 'https://www.workmitra.in/',
    facts: [
      { value: '100+', label: 'customers every day' },
      { value: 'Kakinada', label: 'live city' },
    ],
  },
  {
    id: 'plaam',
    brand: 'Plaam',
    name: 'Prathysha',
    role: 'Founder, Plaam',
    logo: plaamLogo,
    focus: 'Design and iteration',
    before: 'Fast iterations, thoughtful design decisions, and ',
    mark: 'a final build we’re genuinely proud to share.',
    after: '',
    shot: plaamShot,
    url: 'plaam.in',
    href: '/work/plaam',
    internal: true,
    facts: [
      { value: '₹12.8L+', label: 'sold' },
      { value: '1,315', label: 'orders' },
      { value: '16.96%', label: 'of visitors buy' },
    ],
  },
  {
    id: 'dden',
    brand: 'DDEN',
    name: 'Sriram',
    role: 'CEO, DDEN',
    logo: ddenLogo,
    focus: 'Performance and communication',
    before: 'SiliconScale delivered a polished experience with ',
    mark: 'strong performance and clear communication',
    after: ' throughout.',
    shot: ddenShot,
    url: 'DDEN platform',
    href: '/work/dden',
    internal: true,
    facts: [{ value: 'Platform', label: 'for fashion designers' }],
  },
]

const ROTATE_MS = 8000

function reduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Words fade in one after another each time the quote changes. */
function Words({ text, start = 0 }: { text: string; start?: number }) {
  if (!text) return null
  return (
    <>
      {text.split(/(\s+)/).map((w, i) =>
        /\s+/.test(w) ? (
          w
        ) : (
          <span key={i} className="vc-w" style={{ '--w': start + i / 2 } as CSSProperties}>
            {w}
          </span>
        ),
      )}
    </>
  )
}

export function Voices() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
  const v = VOICES[active]

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Rotate only while the block is on screen, not paused, and motion is allowed.
  // On phones the quotes differ a lot in height, so rotating would shift the page; let people tap instead.
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const set = () => setWide(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])
  const running = wide && inView && !paused && !reduced()

  // Keep the chosen client visible in the sideways-scrolling row on phones.
  useEffect(() => {
    const tab = tabsRef.current[active]
    const row = tab?.parentElement
    if (!tab || !row || row.scrollWidth <= row.clientWidth) return
    row.scrollTo({ left: tab.offsetLeft - 8, behavior: reduced() ? 'auto' : 'smooth' })
  }, [active])
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setActive((a) => (a + 1) % VOICES.length), ROTATE_MS)
    return () => window.clearTimeout(t)
  }, [running, active])

  const choose = useCallback((i: number, focus = false) => {
    setActive(i)
    trackEvent('testimonial_select', { client: VOICES[i].id })
    if (focus) tabsRef.current[i]?.focus()
  }, [])

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      choose((active + 1) % VOICES.length, true)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      choose((active - 1 + VOICES.length) % VOICES.length, true)
    }
  }

  const beforeWords = v.before.split(/\s+/).filter(Boolean).length
  const markWords = v.mark.split(/\s+/).filter(Boolean).length

  return (
    <section
      ref={rootRef}
      aria-labelledby="hm-voices"
      className="hm-section !pt-0 vc"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hm-shell">
        <div className="vc-head">
          <div>
            <p className="hm-kicker">Clients</p>
            <h2 id="hm-voices" className="hm-h2 mt-5">
              In their words.
            </h2>
          </div>
          <p className="vc-head-note">
            Every quote is from a client whose site is live today. Open any of them and see for yourself.
          </p>
        </div>

        <div className="vc-stage hm-dark">
          {/* client switcher */}
          <div className="vc-tabs" role="tablist" aria-label="Choose a client" onKeyDown={onKey}>
            {VOICES.map((c, i) => (
              <button
                key={c.id}
                ref={(el) => {
                  tabsRef.current[i] = el
                }}
                type="button"
                role="tab"
                id={`vc-tab-${c.id}`}
                aria-selected={i === active}
                aria-controls="vc-panel"
                tabIndex={i === active ? 0 : -1}
                className={`vc-tab ${FOCUS_RING}`}
                onClick={() => choose(i)}
              >
                <img src={c.logo} alt="" width={36} height={36} />
                <span className="vc-tab-text">
                  <b>{c.brand}</b>
                  <small>{c.focus}</small>
                </span>
                <span className="vc-tab-bar" aria-hidden>
                  <span key={`${active}-${running}`} data-run={i === active && running} />
                </span>
              </button>
            ))}
          </div>

          {/* the quote and its proof */}
          <div id="vc-panel" role="tabpanel" aria-labelledby={`vc-tab-${v.id}`} className="vc-panel" key={v.id}>
            <figure className="vc-quote">
              <span className="vc-open" aria-hidden>
                “
              </span>
              <blockquote>
                <Words text={v.before} />
                {v.mark ? (
                  <span className="vc-mark" style={{ '--md': `${0.35 + (beforeWords + markWords) * 0.035}s` } as CSSProperties}>
                    <Words text={v.mark} start={beforeWords} />
                  </span>
                ) : null}
                <Words text={v.after} start={beforeWords + markWords} />
              </blockquote>
              <figcaption className="vc-by">
                <img src={v.logo} alt="" width={44} height={44} />
                <span>
                  <b>{v.name}</b>
                  <small>{v.role}</small>
                </span>
              </figcaption>
            </figure>

            <div className="vc-proof">
              <div className="vc-browser">
                <div className="vc-browser-bar" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <span>{v.url}</span>
                </div>
                <div className="vc-browser-body">
                  <OptimizedImage src={v.shot} alt={`${v.brand} website`} fill loading="lazy" decoding="async" sizes="(max-width: 1023px) 90vw, 36vw" />
                </div>
              </div>
              <dl className="vc-facts">
                {v.facts.map((f, i) => (
                  <div key={f.label} style={{ '--i': i } as CSSProperties}>
                    <dd>{f.value}</dd>
                    <dt>{f.label}</dt>
                  </div>
                ))}
              </dl>
              {v.internal ? (
                <Link to={v.href} className={`vc-visit ${FOCUS_RING}`}>
                  Read the case study
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              ) : (
                <a href={v.href} target="_blank" rel="noopener noreferrer" className={`vc-visit ${FOCUS_RING}`}>
                  Visit {v.url}
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                    <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
