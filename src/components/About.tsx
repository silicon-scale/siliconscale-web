'use client'
import { Marked } from '@/i18n/Marked'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { ResponsivePicture } from '@/types/images'
import plaamShot from '@/assets/case-studies/plaam/2.webp?responsive'
import siriShot from '@/assets/hero/siri-desktop-full.webp?responsive'
import workmitraShot from '@/assets/project-images/workmitra.webp?responsive'
import lavviShot from '@/assets/project-images/lavvi.webp?responsive'
import medfarerShot from '@/assets/project-images/medfarer.webp?responsive'
import labShot from '@/assets/project-images/mnrdc.webp?responsive'
import etceteraShot from '@/assets/project-images/etcetera.webp?responsive'
import pavanCut from '@/assets/team/pavan.webp'
import maniCut from '@/assets/team/mani.webp'
import { CtaButton } from '@/components/home/CtaButton'
import '@/components/home/home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * About — who we are first, then the story from the research lab to the stores,
 * told through what was actually shipped. A progress rail fills as you read;
 * each chapter reveals with its proof.
 */

type Chapter = {
  when: string
  title: string
  body: ReactNode
  visual: ReactNode
  more?: { to: string; label: string }
}

function Shot({ src, url, alt }: { src: ResponsivePicture; url: string; alt: string }) {
  return (
    <figure className="ab-shot">
      <div className="ab-shot-bar">
        <i />
        <i />
        <i />
        <span>{url}</span>
      </div>
      <div className="ab-shot-body">
        <OptimizedImage src={src} alt={alt} fill loading="lazy" decoding="async" sizes="(max-width: 1023px) 92vw, 46vw" />
      </div>
    </figure>
  )
}

function Trio() {
  const items: { src: ResponsivePicture; url: string }[] = [
    { src: lavviShot, url: 'lavvistore.com' },
    { src: workmitraShot, url: 'workmitra.in' },
    { src: siriShot, url: 'siribridalbangles.in' },
  ]
  return (
    <div className="ab-trio">
      {items.map((it, i) => (
        <div key={it.url} className="ab-trio-item" style={{ '--i': i } as CSSProperties}>
          <Shot src={it.src} url={it.url} alt={`Screenshot of ${it.url}`} />
        </div>
      ))}
      <div className="ab-trio-stat">
        <b><Money>₹18L+</Money></b>
        <small>sold on stores we built, 1,800+ orders</small>
      </div>
    </div>
  )
}

function Lab() {
  return (
    <div className="ab-lab">
      <Shot src={labShot} url="Micro-Nano R&D Center" alt="Micro-Nano Research and Development Center website, with its Resource Booking button" />
      <div className="ab-lab-stat">
        <b>Zero</b>
        <small>double bookings</small>
      </div>
    </div>
  )
}

function Own() {
  return (
    <div className="ab-own">
      <div className="ab-own-item">
        <Shot src={medfarerShot} url="medfarer.com" alt="MedFarer website" />
      </div>
      <div className="ab-own-item">
        <Shot src={etceteraShot} url="Etcetera" alt="Etcetera home page, with charms hanging from a brass rail" />
      </div>
    </div>
  )
}

function Next() {
  return (
    <div className="ab-next">
      <div className="ab-next-msg ab-next-msg--them">Do you have the gold set in size 2.6?</div>
      <div className="ab-next-msg ab-next-msg--us">Yes, 3 in stock. Here’s your UPI link.</div>
      <div className="ab-next-ok">✓ Order confirmed, Shopify updated</div>
      <p>Stores that answer, sell and follow up on their own.</p>
    </div>
  )
}

const CHAPTERS: Chapter[] = [
  {
    when: 'At university',
    title: 'A lab that could never double-book.',
    body: (
      <>
        As an intern at Parul University, our founder Pavan Sohith built the booking, payment and invoicing
        system for the Micro-Nano R&amp;D Center, where the lab equipment is worth more than <Money>₹6.7 crore</Money>.
        He set up the server, wrote the booking rules and rebuilt the admin screens himself. One rule mattered
        most: a slot could be booked only once.
      </>
    ),
    visual: <Lab />,
    more: { to: '/work/micronano-rnd', label: 'Read how it was built' },
  },
  {
    when: 'May 2025 – May 2026',
    title: 'The first store.',
    body: (
      <>
        We started SiliconScale Tech in May 2025 to build for shops with the same care. A year later we
        registered the business, became a Shopify Partner and shipped our first headless store. Plaam went
        live selling jewellery-making materials, and kept going.
      </>
    ),
    visual: <Shot src={plaamShot} url="plaam.in" alt="Plaam storefront" />,
  },
  {
    when: 'Aug – Dec 2026',
    title: 'Proof, in orders.',
    body: (
      <>
        Lavvi launched in August. WorkMitra now has 100+ customers using it every day in Kakinada.
        Siri Bridal Bangles went live in December. Across the stores we built, customers have bought
        more than <Money>₹18 lakh</Money> worth of products.
      </>
    ),
    visual: <Trio />,
  },
  {
    when: 'December 2026',
    title: 'Then we built for ourselves.',
    body: (
      <>
        MedFarer is our own product: a medical travel site that shows patients the whole cost of treatment
        in India before they book. Etcetera is our own store: fifty small pieces hung like a gallery, built
        to show how we think shopping online should feel. We run both ourselves.
      </>
    ),
    visual: <Own />,
    more: { to: '/work#etcetera', label: 'See Etcetera' },
  },
  {
    when: 'Now',
    title: 'Stores that sell for themselves.',
    body: (
      <>
        Our next chapter is agentic systems: AI agents built into the stores we make, answering
        customers, taking orders on WhatsApp and handling the follow-ups, so the owners can get back
        to running the business.
      </>
    ),
    visual: <Next />,
  },
]

const BELIEFS = [
  {
    title: 'Built to grow with you',
    body: "A system that works today and still works when you're ten times the size. We build for where you're going, not just where you are.",
  },
  {
    title: 'Function first, polish always',
    body: 'A tool nobody wants to use is a failed tool. We build things that work correctly and feel good to use, never one at the expense of the other.',
  },
  {
    title: 'We ship, not just plan',
    body: "Clean code, tested before hand-off and explained in plain language. Not a black box you're afraid to touch after we leave.",
  },
] as const

function ChapterBlock({ c, i }: { c: Chapter; i: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <li ref={ref} className="ab-ch" data-seen={seen}>
      <div className="ab-ch-copy">
        <p className="ab-ch-when">
          <span>{String(i + 1).padStart(2, '0')}</span>
          {c.when}
        </p>
        <h3 className="ab-ch-title">{c.title}</h3>
        <p className="ab-ch-body">{c.body}</p>
        {c.more ? (
          <Link to={c.more.to} className={`hm-link ab-ch-more ${FOCUS_RING}`}>
            {c.more.label}
          </Link>
        ) : null}
      </div>
      <div className="ab-ch-visual">{c.visual}</div>
    </li>
  )
}

export default function About() {
  const storyRef = useRef<HTMLElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = storyRef.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.55 - r.top) / r.height))
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="hm ab">
      {/* ------------------------------------------------------------ hero */}
      <section className="ab-hero" aria-labelledby="ab-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in">About</p>
          <h1 id="ab-heading" className="ab-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            <Marked>{'From a research lab to stores [[that sell.]]'}</Marked>
          </h1>
          <div className="ab-hero-row tm-in" style={{ '--d': '0.18s' } as CSSProperties}>
            <p className="hm-lede">
              SiliconScale Tech builds the stores, platforms and automations that businesses run on, and
              looks after them once they are live. It grew out of a booking system for a university lab,
              and the people you talk to are still the people who build it.
            </p>
            <dl className="ab-hero-stats">
              <div>
                <dt>Sold on stores we built</dt>
                <dd><Money>₹18L+</Money></dd>
              </div>
              <div>
                <dt>Orders placed</dt>
                <dd>1,800+</dd>
              </div>
              <div>
                <dt>Brands live</dt>
                <dd>4</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- people */}
      <section className="hm-section !pt-0" aria-labelledby="ab-people">
        <div className="hm-shell">
          <div className="ab-people">
            <div className="ab-people-faces" aria-hidden>
              <span data-tone="blue">
                <img src={pavanCut} alt="Pavan Sohith, Founder and CEO of SiliconScale Tech" width={900} height={1100} loading="lazy" />
              </span>
              <span data-tone="ink">
                <img src={maniCut} alt="Mani Jhaneswar, Co-Founder of SiliconScale Tech" width={900} height={1100} loading="lazy" />
              </span>
            </div>
            <div>
              <p className="hm-kicker">The people</p>
              <h2 id="ab-people" className="ab-people-title">
                Founder-led, start to finish.
              </h2>
              <p className="hm-lede mt-4 !text-[0.95rem]">
                Pavan Sohith leads engineering and Mani Jhaneswar leads design. You work with both of
                us, directly.
              </p>
              <Link to="/team" className={`hm-link mt-6 inline-block ${FOCUS_RING}`}>
                Meet the team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- story */}
      <section ref={storyRef} className="ab-story" aria-labelledby="ab-story-heading">
        <div className="hm-shell">
          <div className="ab-story-head">
            <p className="hm-kicker">Our story</p>
            <h2 id="ab-story-heading" className="hm-h2 mt-5">
              It began in a research lab.
            </h2>
            <p className="ab-thesis">
              <span>A lab cannot lend one instrument to two people at the same hour.</span>{' '}
              <span>A store cannot sell its last piece twice.</span>
            </p>
            <p className="hm-lede ab-thesis-note">
              We learned the first rule before we built for the second. Everything since has been the same
              job: software that keeps its promises when real people and real money depend on it.
            </p>
          </div>
          <div className="ab-story-grid">
            <div className="ab-rail" aria-hidden>
              <span className="ab-rail-fill" ref={fillRef} />
            </div>
            <ol className="ab-chapters">
              {CHAPTERS.map((c, i) => (
                <ChapterBlock key={c.title} c={c} i={i} />
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- beliefs */}
      <section className="hm-section !pt-0" aria-labelledby="ab-beliefs">
        <div className="hm-shell">
          <div className="hm-dark ab-beliefs">
            <div className="ab-beliefs-head">
              <p className="hm-kicker">What we believe</p>
              <h2 id="ab-beliefs" className="hm-h2 mt-5">
                Three rules we don’t bend.
              </h2>
            </div>
            <ol className="ab-beliefs-list">
              {BELIEFS.map((b, i) => (
                <li key={b.title}>
                  <span className="ab-b-num">0{i + 1}</span>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- facts */}
      <section className="hm-section !pt-0" aria-labelledby="ab-facts">
        <div className="hm-shell">
          <div className="ab-facts">
            <div>
              <p className="hm-kicker">At a glance</p>
              <h2 id="ab-facts" className="ab-people-title">
                SiliconScale Tech, in plain facts.
              </h2>
              <p className="hm-lede mt-4 !text-[0.95rem]">
                SiliconScale Tech is a commerce engineering studio and registered Shopify Partner based in
                Nellore, Andhra Pradesh. It builds headless Shopify stores, custom web platforms and AI
                agents for growing businesses, and runs them after launch on Store Ops monthly plans.
              </p>
            </div>
            <dl className="ab-facts-list">
              <div>
                <dt>What it is</dt>
                <dd>Commerce engineering studio and registered Shopify Partner</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>Nellore, Andhra Pradesh, India</dd>
              </div>
              <div>
                <dt>Founders</dt>
                <dd>Pavan Sohith, Founder &amp; CEO, and Mani Jhaneswar, Co‑Founder</dd>
              </div>
              <div>
                <dt>Founded</dt>
                <dd>May 2025</dd>
              </div>
              <div>
                <dt>Where it started</dt>
                <dd>
                  <Link to="/work/micronano-rnd" className={FOCUS_RING}>
                    A lab equipment booking system for Parul University’s Micro-Nano R&amp;D Center
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Registered</dt>
                <dd>MSME (Udyam) registered micro enterprise since May 2026</dd>
              </div>
              <div>
                <dt>What it builds</dt>
                <dd>Headless Shopify stores, custom web platforms and AI agents, including WhatsApp ordering agents</dd>
              </div>
              <div>
                <dt>After launch</dt>
                <dd>
                  <Money>Store Ops plans: Care ₹2,999, Growth ₹5,499 and Partner ₹7,499 a month</Money>
                </dd>
              </div>
              <div>
                <dt>Live work</dt>
                <dd>
                  <Link to="/work/plaam" className={FOCUS_RING}>Plaam</Link>,{' '}
                  <a href="https://www.lavvistore.com/" target="_blank" rel="noopener" className={FOCUS_RING}>Lavvi</a>,{' '}
                  <a href="https://www.siribridalbangles.in/" target="_blank" rel="noopener" className={FOCUS_RING}>Siri Bridal Bangles</a>,{' '}
                  <a href="https://www.workmitra.in/" target="_blank" rel="noopener" className={FOCUS_RING}>WorkMitra</a>
                </dd>
              </div>
              <div>
                <dt>Our own work</dt>
                <dd>
                  <a href="https://medfarer.com" target="_blank" rel="noopener" className={FOCUS_RING}>MedFarer</a>, a medical travel platform
                  <br />
                  <a href="https://etcetera-store.vercel.app" target="_blank" rel="noopener" className={FOCUS_RING}>Etcetera</a>, our concept store
                </dd>
              </div>
              <div>
                <dt>Works with</dt>
                <dd>Businesses across India and abroad, online</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  <a href="mailto:contact@siliconscale.dev" className={FOCUS_RING}>contact@siliconscale.dev</a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="hm-section !pt-0" aria-labelledby="ab-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">The next chapter</p>
              <h2 id="ab-cta" className="tm-cta-title">
                Your store could be the next one in this story.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'about' })}>
                Grow your business
              </CtaButton>
              <Link to="/work" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See our work
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
