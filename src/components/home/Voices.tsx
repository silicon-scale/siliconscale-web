import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'

import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import siriLogo from '@/assets/clients/siri.webp'
import workmitraLogo from '@/assets/clients/workmitra.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import './home.css'

/*
 * "In their words." A quiet list: each client's key line set large, in their
 * own words, with the full quote underneath and who said it beside it.
 */

type Voice = {
  id: string
  /** The line that matters, word for word from the quote. */
  line: string
  brand: string
  name: string
  role: string
  logo: string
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
    before: 'SiliconScale delivered a polished experience with ',
    mark: 'strong performance and clear communication',
    after: ' throughout.',
    url: 'DDEN platform',
    href: '/work/dden',
    internal: true,
  },
]

function Row({ v, i }: { v: Voice; i: number }) {
  const track = () => trackEvent('testimonial_open', { client: v.id })
  const arrow = (
    <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden>
      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
  return (
    <figure className="vc-row" style={{ '--i': i } as CSSProperties}>
      <p className="vc-line" aria-hidden>
        “{v.line}”
      </p>
      <div className="vc-side">
        <blockquote className="vc-full">
          <p>
            “{v.before}
            {v.mark}
            {v.after}”
          </p>
        </blockquote>
        <figcaption className="vc-by">
          <img src={v.logo} alt="" width={40} height={40} loading="lazy" />
          <span className="vc-who">
            <b>{v.name}</b>
            <small>{v.role}</small>
          </span>
          {v.internal ? (
            <Link to={v.href} className={`vc-link ${FOCUS_RING}`} onClick={track}>
              Case study {arrow}
            </Link>
          ) : (
            <a href={v.href} target="_blank" rel="noopener noreferrer" className={`vc-link ${FOCUS_RING}`} onClick={track}>
              {v.url} {arrow}
            </a>
          )}
        </figcaption>
      </div>
    </figure>
  )
}

export function Voices() {
  const listRef = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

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
      { threshold: 0.15 },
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
        <div ref={listRef} className="vc-list" data-shown={shown}>
          {VOICES.map((v, i) => (
            <Row key={v.id} v={v} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
