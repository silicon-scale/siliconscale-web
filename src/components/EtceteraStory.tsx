'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { OptimizedImage } from '@/components/OptimizedImage'
import { CtaButton } from '@/components/home/CtaButton'
import { EtceteraFilm } from '@/components/work/EtceteraFilm'
import { ETCETERA_MARK } from '@/data/etcetera-mark'
import { Marked } from '@/i18n/Marked'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import plateCover from '@/assets/project-images/etcetera-story/plate-01.webp?responsive'
import plateLobby from '@/assets/project-images/etcetera-story/plate-02.webp?responsive'
import plateRooms from '@/assets/project-images/etcetera-story/plate-03.webp?responsive'
import platePiece from '@/assets/project-images/etcetera-story/plate-04.webp?responsive'
import platePhones from '@/assets/project-images/etcetera-story/plate-05.webp?responsive'
import plateBag from '@/assets/project-images/etcetera-story/plate-06.webp?responsive'
import plateStates from '@/assets/project-images/etcetera-story/plate-07.webp?responsive'
import plateKit from '@/assets/project-images/etcetera-story/plate-08.webp?responsive'
import type { ResponsivePicture } from '@/types/images'
import '@/components/home/home.css'

/*
 * How Etcetera was designed. Not a case study with results: Etcetera is our
 * own concept store, so this page tells the design decisions in the order we
 * made them, with the film and the plates from the brand kit.
 */

const STORE_URL = 'https://etcetera-store.vercel.app'

const LOBBY = [
  { name: 'Plaster', hex: '#EDE7DC', use: 'The lobby wall' },
  { name: 'Paper', hex: '#F7F3EC', use: 'Labels and reading pages' },
  { name: 'Ink', hex: '#14110F', use: 'Type, buttons, footer' },
  { name: 'Brass', hex: '#B8935A', use: 'The ring, the rail, pins' },
  { name: 'Butter', hex: '#E8C98B', use: 'Brass on dark walls' },
] as const

const ROOMS = [
  { name: 'Room I', hex: '#12372A', use: 'Bag charms' },
  { name: 'Room II', hex: '#1B2F8F', use: 'Phone charms' },
  { name: 'Room III', hex: '#3A1D45', use: 'For shades' },
  { name: 'Room IV', hex: '#5A1422', use: 'Lockets' },
  { name: 'Room V', hex: '#0F3B47', use: 'Keys and carabiners' },
] as const

const REAL = [
  { part: 'Storefront', how: 'Next.js, hosted on Vercel' },
  { part: 'Catalogue and stock', how: 'Kept in Shopify' },
  { part: 'Checkout', how: 'On the site, with every order recorded in Shopify' },
  { part: 'Payments', how: 'Razorpay in test mode, so no real money moves' },
] as const

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}

function Chapter({ id, title, children, media }: { id: string; title: string; children: ReactNode; media?: ReactNode }) {
  const [ref, on] = useInView<HTMLElement>()
  return (
    <section ref={ref} className="es-chapter cs-reveal" data-on={on} aria-labelledby={id}>
      <div className="es-chapter-head">
        <h2 id={id} className="es-h2">
          {title}
        </h2>
        <div className="es-prose">{children}</div>
      </div>
      {media}
    </section>
  )
}

function Plate({ src, alt, eager = false }: { src: ResponsivePicture; alt: string; eager?: boolean }) {
  return (
    <figure className="es-plate">
      <OptimizedImage src={src} alt={alt} fill loading={eager ? 'eager' : 'lazy'} decoding="async" sizes="(max-width: 1279px) 94vw, 1200px" />
    </figure>
  )
}

function Mark({ ring }: { ring: string }) {
  const m = ETCETERA_MARK
  return (
    <svg viewBox={m.viewBox} className="es-mark" role="img" aria-label="The Etcetera mark: &c. with a ring for its full stop">
      <path d={m.d} fill="currentColor" />
      <circle cx={m.ring.cx} cy={m.ring.cy} r={m.ring.r} fill="none" stroke={ring} strokeWidth={m.ring.strokeWidth} />
    </svg>
  )
}

function Swatches({ label, items }: { label: string; items: readonly { name: string; hex: string; use: string }[] }) {
  return (
    <div className="es-swatches">
      <h3>{label}</h3>
      <ul>
        {items.map((c) => (
          <li key={c.hex}>
            <i style={{ background: c.hex }} />
            <b>{c.name}</b>
            <code>{c.hex}</code>
            <span>{c.use}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function EtceteraStory() {
  useEffect(() => {
    trackEvent('case_study_view', { slug: 'etcetera' })
  }, [])

  return (
    <article className="hm cs es" aria-labelledby="es-title">
      {/* ---------------------------------------------------------- hero */}
      <header className="cs-hero">
        <div className="hm-shell">
          <Link to="/work" className={`bp-back tm-in ${FOCUS_RING}`}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M13 8H3M7 4 3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            All work
          </Link>
          <div className="cs-hero-grid">
            <div>
              <p className="hm-kicker tm-in" style={{ '--d': '0.05s' } as CSSProperties}>
                Our own store
              </p>
              <h1 id="es-title" className="es-title tm-in" style={{ '--d': '0.1s' } as CSSProperties}>
                <Marked>{'How Etcetera was [[designed.]]'}</Marked>
              </h1>
              <p className="cs-lead tm-in" style={{ '--d': '0.18s' } as CSSProperties}>
                Etcetera is a concept store we made from nothing: the name, the mark, the colours, fifty products and
                the shop they hang in. Here is each decision, in the order we made it.
              </p>
            </div>
            <dl className="cs-facts tm-in" style={{ '--d': '0.26s' } as CSSProperties}>
              <div>
                <dt>Year</dt>
                <dd>2026</dd>
              </div>
              <div>
                <dt>What we did</dt>
                <dd className="cs-services">
                  <span>Naming</span>
                  <span>Brand kit</span>
                  <span>Store design</span>
                  <span>Headless Shopify</span>
                </dd>
              </div>
              <div>
                <dt>Live at</dt>
                <dd>
                  <a
                    href={STORE_URL}
                    target="_blank"
                    rel="noopener"
                    className={`wk-visit ${FOCUS_RING}`}
                    onClick={() => trackEvent('work_open', { slug: 'etcetera', from: 'story-facts' })}
                  >
                    etcetera-store.vercel.app
                    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <figure className="es-hero-film tm-in" style={{ '--d': '0.34s' } as CSSProperties}>
            <EtceteraFilm from="story" />
            <figcaption>The store in 24 seconds.</figcaption>
          </figure>
        </div>
      </header>

      {/* ------------------------------------------------------ chapters */}
      <div className="hm-shell es-chapters">
        <Chapter
          id="es-shelf"
          title="Start with what is on the shelf."
          media={<Plate src={plateCover} alt="Nine charms hanging from a brass rail on a plaster wall, above the line: Accessories for your accessories." />}
        >
          <p>
            Etcetera sells the small things that finish a bag, a phone, a pair of shades or a set of keys: charms,
            straps, lockets, carabiners. Things this small get lost on an ordinary shop page, in a grid of fifty
            near-identical tiles.
          </p>
          <p>
            So the shop became a small museum of small things. A light lobby, five coloured rooms, and every piece
            numbered and labelled like an exhibit.
          </p>
        </Chapter>

        <Chapter
          id="es-name"
          title="A name from the end of the list."
          media={
            <div className="es-marks">
              <figure style={{ background: '#EDE7DC', color: '#14110F' }}>
                <Mark ring="#B8935A" />
                <figcaption>On plaster, the ring is Brass.</figcaption>
              </figure>
              <figure style={{ background: '#12372A', color: '#F7F3EC' }} data-tone="dark">
                <Mark ring="#E8C98B" />
                <figcaption>On a wall, the ring is Butter.</figcaption>
              </figure>
            </div>
          }
        >
          <p>
            These are the things at the end of every list: bag, phone, keys, and so on. Etcetera is the word for “and
            so on”, so it became the name. The line under it says what the shop sells in four words: Accessories for
            your accessories.
          </p>
          <p>
            The mark is “&c.”, the way printers once wrote etcetera. Its full stop is a jump ring, the small loop
            every charm hangs from. That ring, a brass rail and a thin cord are the only ornaments the brand allows
            itself.
          </p>
        </Chapter>

        <Chapter
          id="es-colour"
          title="One wall colour for each room."
          media={
            <>
              <div className="es-palette">
                <Swatches label="The lobby" items={LOBBY} />
                <Swatches label="The five rooms" items={ROOMS} />
              </div>
              <Plate src={plateRooms} alt="Five tall wall panels in green, blue, purple, red and teal, one piece hanging in each, labelled Room I to Room V." />
            </>
          }
        >
          <p>
            The lobby is plaster, paper and ink, with brass for the rail. Each of the five rooms then gets one deep
            colour that covers the whole wall, so you always know which room you are standing in.
          </p>
          <p>
            One rule keeps it calm: a room colour is only ever a wall. It is never used for text, borders or buttons,
            and type on a wall is always Paper.
          </p>
        </Chapter>

        <Chapter
          id="es-type"
          title="Two typefaces, two jobs."
          media={<Plate src={plateKit} alt="The Etcetera kit: the mark on ink, ten colour swatches hung as tags, and specimens of Host Grotesk and Caslon italic." />}
        >
          <p>
            Host Grotesk does everything you read or tap: headlines, labels, prices and buttons. Headlines are set
            tight, in sentence case, with a full stop.
          </p>
          <p>
            Libre Caslon Text Italic appears only for the names of pieces, the room numerals and “&c.” It is how a
            museum label sets the title of a work.
          </p>
          <p>
            The words follow the same idea: short, exact, a little dry. A padlock charm is “A lock with nothing to
            guard.” A carabiner “Clips to anything. Climbs nothing.” No exclamation marks, and sold out says Sold out.
          </p>
        </Chapter>

        <Chapter
          id="es-rail"
          title="Every piece hangs, and swings."
          media={
            <div className="es-pair">
              <Plate src={plateLobby} alt="The Etcetera home page on desktop and phone: a row of charms hanging from one brass rail." />
              <Plate src={platePiece} alt="The Glass cherries product page: the piece hanging on a green wall beside its name, price and Add to bag." />
            </div>
          }
        >
          <p>
            The whole shop rests on one interaction. Everything hangs from a brass rail by a thin cord, and it moves
            when you touch it. Push a charm in the lobby and it swings. Drag one on its own page, let go, and it swings
            back to rest.
          </p>
          <p>
            Each piece has two pictures to make that work: a plate seen from directly above on plaster, and a cut-out
            that hangs on its room colour from a brass pin.
          </p>
        </Chapter>

        <Chapter
          id="es-phone"
          title="Worked out for one thumb."
          media={<Plate src={platePhones} alt="Four phone screens on a purple wall: the home page, the Keys and carabiners room, a product page and the bag." />}
        >
          <p>
            Most people will meet a shop like this on a phone. Rooms, the swing and the bag all work with one thumb,
            and the desktop layout is the same shop with more wall.
          </p>
        </Chapter>

        <Chapter
          id="es-states"
          title="The screens nobody screenshots."
          media={
            <div className="es-pair">
              <Plate src={plateBag} alt="The bag drawer open over a product page, and the check out page behind it." />
              <Plate src={plateStates} alt="Three hung cards for not found, back soon and offline, each with a small drawing and two buttons." />
            </div>
          }
        >
          <p>
            A shop is judged at its worst moments. The bag remembers what you put in it. Not found, back soon and
            offline each get their own drawing and a way out, written in the same voice as everything else.
          </p>
        </Chapter>

        <Chapter id="es-real" title="What is real behind it.">
          <p>
            Etcetera is a concept, so the fifty pieces are invented and their pictures were made for the store. The
            shop itself is real: a headless Shopify storefront you can browse, fill a bag in and check out of.
          </p>
          <dl className="es-real">
            {REAL.map((r) => (
              <div key={r.part}>
                <dt>{r.part}</dt>
                <dd>{r.how}</dd>
              </div>
            ))}
          </dl>
        </Chapter>
      </div>

      {/* ---------------------------------------------------------- next */}
      <section className="hm-section" aria-labelledby="es-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Your brand next</p>
              <h2 id="es-cta" className="tm-cta-title">
                Want a store thought through like this?
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'story_etcetera' })}>
                Start a project
              </CtaButton>
              <a
                href={STORE_URL}
                target="_blank"
                rel="noopener"
                className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}
                onClick={() => trackEvent('work_open', { slug: 'etcetera', from: 'story-cta' })}
              >
                Visit Etcetera
              </a>
              <a href={`${STORE_URL}/brand`} target="_blank" rel="noopener" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See its brand kit
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}
