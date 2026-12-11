import { useEffect, useRef, useState, type CSSProperties } from 'react'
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
 * "In their words." Each client's key line, in their own words, set large in a
 * list. As you scroll (or point at one), the line in focus darkens, the rest
 * step back, and the panel beside it shows that client's live site, full
 * quote and name. On phones every row carries its own quote and link.
 */

type Voice = {
  id: string
  /** The line that matters, word for word from the quote. */
  line: string
  brand: string
  name: string
  role: string
  logo: string
  shot: ResponsivePicture
  before: string
  mark: string
  after: string
  url: string
  href: string
  internal?: boolean
}

const VOICES: Voice[] = [
  {
    id: 'lavvi',
    line: 'In under two weeks.',
    brand: 'Lavvi',
    name: 'Harsha Suggisetti',
    role: 'Lavvi',
    logo: lavviLogo,
    shot: lavviShot,
    before: 'SiliconScale delivered a cost-efficient website ',
    mark: 'in under two weeks.',
    after: ' Their proactive approach made it effortless for our team to manage orders, upload products, and run updates on our own.',
    url: 'lavvistore.com',
    href: 'https://www.lavvistore.com/',
  },
  {
    id: 'siri',
    line: 'Stayed hands-on until everything was ready to go.',
    brand: 'Siri Bridal Bangles',
    name: 'Siri',
    role: 'Siri Bridal Bangles',
    logo: siriLogo,
    shot: siriShot,
    before:
      'SiliconScale turned our vision into a premium, user-friendly storefront while patiently answering every question we had. From setting up Razorpay to sorting out payment issues directly with Shopify, they ',
    mark: 'stayed hands-on until everything was ready to go.',
    after: '',
    url: 'siribridalbangles.in',
    href: 'https://www.siribridalbangles.in/',
  },
  {
    id: 'workmitra',
    line: 'Saving me from having to over-explain every detail.',
    brand: 'WorkMitra',
    name: 'Eshwar',
    role: 'WorkMitra',
    logo: workmitraLogo,
    shot: workmitraShot,
    before: 'Even when our initial requirements were high-level, Pavan stepped directly into our users’ shoes to architect a sophisticated, intuitive platform—',
    mark: 'saving me from having to over-explain every detail',
    after: ' along the way.',
    url: 'workmitra.in',
    href: 'https://www.workmitra.in/',
  },
  {
    id: 'plaam',
    line: 'A final build we’re genuinely proud to share.',
    brand: 'Plaam',
    name: 'Prathysha',
    role: 'Founder, Plaam',
    logo: plaamLogo,
    shot: plaamShot,
    before: 'Fast iterations, thoughtful design decisions, and ',
    mark: 'a final build we’re genuinely proud to share.',
    after: '',
    url: 'plaam.in',
    href: '/work/plaam',
    internal: true,
  },
  {
    id: 'dden',
    line: 'Strong performance and clear communication.',
    brand: 'DDEN',
    name: 'Sriram',
    role: 'CEO, DDEN',
    logo: ddenLogo,
    shot: ddenShot,
    before: 'SiliconScale delivered a polished experience with ',
    mark: 'strong performance and clear communication',
    after: ' throughout.',
    url: 'DDEN platform',
    href: '/work/dden',
    internal: true,
  },
]

const arrow = (
  <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden>
    <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function SiteLink({ v, className = '' }: { v: Voice; className?: string }) {
  const track = () => trackEvent('testimonial_open', { client: v.id })
  return v.internal ? (
    <Link to={v.href} className={`vc-link ${FOCUS_RING} ${className}`} onClick={track}>
      Read the case study {arrow}
    </Link>
  ) : (
    <a href={v.href} target="_blank" rel="noopener noreferrer" className={`vc-link ${FOCUS_RING} ${className}`} onClick={track}>
      Visit {v.url} {arrow}
    </a>
  )
}

function By({ v }: { v: Voice }) {
  return (
    <span className="vc-by">
      <img src={v.logo} alt="" width={40} height={40} loading="lazy" />
      <span>
        <b>{v.name}</b>
        <small>{v.role}</small>
      </span>
    </span>
  )
}

const fullQuote = (v: Voice) => `“${v.before}${v.mark}${v.after}”`

export function Voices() {
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(false)
  const listRef = useRef<HTMLOListElement>(null)
  const rowsRef = useRef<(HTMLLIElement | null)[]>([])
  const v = VOICES[active]

  // The row crossing the middle of the screen is the one in focus.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    rowsRef.current.forEach((r) => r && io.observe(r))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section aria-labelledby="hm-voices" className="hm-section !pt-0 vc">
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

        <div className="vc-layout" data-shown={shown}>
          <ol ref={listRef} className="vc-list">
            {VOICES.map((c, i) => (
              <li
                key={c.id}
                ref={(el) => {
                  rowsRef.current[i] = el
                }}
                data-i={i}
                data-active={i === active}
                className="vc-row"
                style={{ '--i': i } as CSSProperties}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              >
                <figure>
                  <p className="vc-line">
                    <span className="vc-tile" aria-hidden />“{c.line}”
                  </p>
                  <figcaption className="vc-who">
                    {c.name}, {c.role}
                  </figcaption>
                  {/* phones: the whole quote and link live in the row */}
                  <div className="vc-inline">
                    <blockquote className="vc-full">
                      <p>{fullQuote(c)}</p>
                    </blockquote>
                    <div className="vc-inline-foot">
                      <By v={c} />
                      <SiteLink v={c} />
                    </div>
                  </div>
                </figure>
              </li>
            ))}
          </ol>

          {/* desktop: one panel that follows the line in focus */}
          <aside className="vc-panel" aria-label={`${v.brand}: the full quote and live site`}>
            <div className="vc-browser">
              <div className="vc-bar" aria-hidden>
                <i />
                <i />
                <i />
                <span key={v.id}>{v.url}</span>
              </div>
              <div className="vc-shots">
                {VOICES.map((c, i) => (
                  <div key={c.id} className="vc-shot" data-on={i === active}>
                    <OptimizedImage src={c.shot} alt={i === active ? `${c.brand} website` : ''} fill loading="lazy" decoding="async" sizes="34vw" />
                  </div>
                ))}
              </div>
            </div>
            <div className="vc-panel-body" key={v.id}>
              <blockquote className="vc-full">
                <p>{fullQuote(v)}</p>
              </blockquote>
              <div className="vc-panel-foot">
                <By v={v} />
                <SiteLink v={v} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
