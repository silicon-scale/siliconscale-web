import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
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
 * "In their words." All five clients at once. Each quote is dimmed except the
 * line that matters, so a visitor can read the wall in a glance; as it comes
 * into view those lines light up one client after another. Under every quote
 * is a peek at the live site it's about, which opens it.
 */

type Voice = {
  id: string
  brand: string
  name: string
  role: string
  logo: string
  /** The quote split around the phrase to light up. */
  before: string
  mark: string
  after: string
  shot: ResponsivePicture
  url: string
  href: string
  internal?: boolean
}

const VOICES: Voice[] = [
  {
    id: 'lavvi',
    brand: 'Lavvi',
    name: 'Harsha Suggisetti',
    role: 'Lavvi',
    logo: lavviLogo,
    before: 'SiliconScale delivered a cost-efficient website ',
    mark: 'in under two weeks.',
    after: ' Their proactive approach made it effortless for our team to manage orders, upload products, and run updates on our own.',
    shot: lavviShot,
    url: 'lavvistore.com',
    href: 'https://www.lavvistore.com/',
  },
  {
    id: 'siri',
    brand: 'Siri Bridal Bangles',
    name: 'Siri',
    role: 'Siri Bridal Bangles',
    logo: siriLogo,
    before:
      'SiliconScale turned our vision into a premium, user-friendly storefront while patiently answering every question we had. From setting up Razorpay to sorting out payment issues directly with Shopify, they ',
    mark: 'stayed hands-on until everything was ready to go.',
    after: '',
    shot: siriShot,
    url: 'siribridalbangles.in',
    href: 'https://www.siribridalbangles.in/',
  },
  {
    id: 'workmitra',
    brand: 'WorkMitra',
    name: 'Eshwar',
    role: 'WorkMitra',
    logo: workmitraLogo,
    before: 'Even when our initial requirements were high-level, Pavan stepped directly into our users’ shoes to architect a sophisticated, intuitive platform—',
    mark: 'saving me from having to over-explain every detail',
    after: ' along the way.',
    shot: workmitraShot,
    url: 'workmitra.in',
    href: 'https://www.workmitra.in/',
  },
  {
    id: 'plaam',
    brand: 'Plaam',
    name: 'Prathysha',
    role: 'Founder, Plaam',
    logo: plaamLogo,
    before: 'Fast iterations, thoughtful design decisions, and ',
    mark: 'a final build we’re genuinely proud to share.',
    after: '',
    shot: plaamShot,
    url: 'plaam.in',
    href: '/work/plaam',
    internal: true,
  },
  {
    id: 'dden',
    brand: 'DDEN',
    name: 'Sriram',
    role: 'CEO, DDEN',
    logo: ddenLogo,
    before: 'SiliconScale delivered a polished experience with ',
    mark: 'strong performance and clear communication',
    after: ' throughout.',
    shot: ddenShot,
    url: 'DDEN platform',
    href: '/work/dden',
    internal: true,
  },
]

function reduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function Card({ v, i }: { v: Voice; i: number }) {
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  const peek = (
    <>
      <span className="vc-bar" aria-hidden>
        <i />
        <i />
        <i />
        <span>{v.url}</span>
      </span>
      <span className="vc-shot">
        <OptimizedImage src={v.shot} alt="" fill loading="lazy" decoding="async" sizes="(max-width: 767px) 90vw, 40vw" />
      </span>
      <span className="vc-open-label">
        {v.internal ? 'Read the case study' : `Visit ${v.url}`}
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
          <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </>
  )
  const label = v.internal ? `Read the ${v.brand} case study` : `Visit ${v.url} (opens in a new tab)`
  const track = () => trackEvent('testimonial_open', { client: v.id })

  return (
    <figure className={`vc-card vc-card--${v.id}`} style={{ '--i': i } as CSSProperties} onPointerMove={onMove}>
      <figcaption className="vc-by">
        <img src={v.logo} alt="" width={40} height={40} />
        <span>
          <b>{v.name}</b>
          <small>{v.role}</small>
        </span>
      </figcaption>
      <blockquote className="vc-q">
        <p>
          {v.before}
          <mark className="vc-mark">{v.mark}</mark>
          {v.after}
        </p>
      </blockquote>
      {v.internal ? (
        <Link to={v.href} className={`vc-peek ${FOCUS_RING}`} aria-label={label} onClick={track}>
          {peek}
        </Link>
      ) : (
        <a href={v.href} target="_blank" rel="noopener noreferrer" className={`vc-peek ${FOCUS_RING}`} aria-label={label} onClick={track}>
          {peek}
        </a>
      )}
    </figure>
  )
}

export function Voices() {
  const wallRef = useRef<HTMLDivElement>(null)
  const [lit, setLit] = useState(false)

  useEffect(() => {
    const el = wallRef.current
    if (!el) return
    if (reduced()) {
      setLit(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLit(true)
          io.disconnect()
        }
      },
      { threshold: 0.25 },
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

        <div ref={wallRef} className="vc-wall hm-dark" data-lit={lit}>
          {VOICES.map((v, i) => (
            <Card key={v.id} v={v} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
