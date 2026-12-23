'use client'

import { useEffect, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'

import { CtaButton } from '@/components/home/CtaButton'
import { MEDFARER_FILM, ProjectFilm } from '@/components/work/ProjectFilm'
import { Chapter, Plate, Swatches } from '@/components/work/StoryParts'
import { MEDFARER_MARK } from '@/data/medfarer-mark'
import { Marked } from '@/i18n/Marked'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import plateHero from '@/assets/project-images/medfarer-story/hero.webp?responsive'
import platePhones from '@/assets/project-images/medfarer-story/phones.webp?responsive'
import plateStamps from '@/assets/project-images/medfarer-story/stamps.webp?responsive'
import plateSystem from '@/assets/project-images/medfarer-story/system.webp?responsive'
import plateEstimate from '@/assets/project-images/medfarer-story/estimate.webp?responsive'
import platePrices from '@/assets/project-images/medfarer-story/prices.webp?responsive'
import plateSteps from '@/assets/project-images/medfarer-story/steps.webp?responsive'
import plateConstruction from '@/assets/project-images/medfarer-story/construction.webp?responsive'
import '@/components/home/home.css'

/*
 * How MedFarer was designed. MedFarer is our own product and has no patients
 * yet, so this page has no results: it tells the design decisions in the order
 * we made them, with the film and the plates from the brand work.
 */

const SITE_URL = 'https://medfarer.com'

const COLOURS = [
  { name: 'Night', hex: '#10163F', use: 'Opening panels, type on paper' },
  { name: 'Indigo', hex: '#1F2A78', use: 'Links and the bars of other countries' },
  { name: 'Dawn', hex: '#FF8E5E', use: 'First light: buttons, stamps, India' },
  { name: 'Dawn soft', hex: '#FFE4D6', use: 'Quiet panels and highlights' },
  { name: 'Paper', hex: '#F6F6FA', use: 'Documents and reading pages' },
] as const

const DAWN_BANDS = ['#161d52', '#1f2a78', '#33348c', '#51439a', '#7a549c', '#a86493', '#d17786', '#ee8a70', '#ff9f6b', '#ffb97f', '#ffd29c'] as const

const REAL = [
  { part: 'Site', how: 'Next.js, hosted on Vercel' },
  { part: 'Enquiries', how: 'Cloudflare Workers and D1' },
  { part: 'Trip estimate', how: '18 treatments from 13 departure cities' },
  { part: 'Price ranges', how: '36 treatments, from public sources, December 2026' },
  { part: 'Hospital directory', how: '43 hospitals and clinic networks, with no commercial agreements yet' },
] as const

function Mark({ upper }: { upper: string }) {
  return (
    <svg viewBox={MEDFARER_MARK.viewBox} className="es-mark es-mark--disc" role="img" aria-label="The MedFarer mark: a disc, dark above and orange below, with an M-shaped path between">
      <path d={MEDFARER_MARK.upper} fill={upper} />
      <path d={MEDFARER_MARK.lower} fill="#FF8E5E" />
    </svg>
  )
}

export default function MedFarerStory() {
  useEffect(() => {
    trackEvent('case_study_view', { slug: 'medfarer' })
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
                Our own product
              </p>
              <h1 id="es-title" className="es-title tm-in" style={{ '--d': '0.1s' } as CSSProperties}>
                <Marked>{'How MedFarer was [[designed.]]'}</Marked>
              </h1>
              <p className="cs-lead tm-in" style={{ '--d': '0.18s' } as CSSProperties}>
                MedFarer plans surgery and treatment in India for patients travelling from abroad. We named it, drew
                its mark and built the site. Here is each decision, in the order we made it.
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
                  <span>Product design</span>
                  <span>Platform</span>
                  <span>SEO</span>
                </dd>
              </div>
              <div>
                <dt>Live at</dt>
                <dd>
                  <a
                    href={SITE_URL}
                    target="_blank"
                    rel="noopener"
                    className={`wk-visit ${FOCUS_RING}`}
                    onClick={() => trackEvent('work_open', { slug: 'medfarer', from: 'story-facts' })}
                  >
                    medfarer.com
                    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <figure className="es-hero-film tm-in" style={{ '--d': '0.34s' } as CSSProperties}>
            <ProjectFilm {...MEDFARER_FILM} from="story" />
            <figcaption>The product in 24 seconds. Every figure in it is an indicative range, not a quote.</figcaption>
          </figure>
        </div>
      </header>

      {/* ------------------------------------------------------ chapters */}
      <div className="hm-shell es-chapters">
        <Chapter
          id="es-question"
          title="Start with the question patients ask."
          media={<Plate src={plateHero} alt="The MedFarer home page: the headline Know the whole bill before you board, beside a sample estimate drawn as a boarding pass." />}
        >
          <p>
            Patients planning treatment abroad usually see a hospital price on its own. Flights, the visa and weeks of
            recovery are left for them to work out, so the real question, what will the whole trip cost, goes
            unanswered.
          </p>
          <p>
            MedFarer answers that one question first. The headline says it in seven words: Know the whole bill before
            you board.
          </p>
        </Chapter>

        <Chapter
          id="es-name"
          title="A name that says who it is for."
          media={
            <>
              <div className="es-marks">
                <figure style={{ background: '#FFFFFF', color: '#10163F' }}>
                  <Mark upper="#10163F" />
                  <figcaption>On paper, night is above and first light below.</figcaption>
                </figure>
                <figure style={{ background: '#10163F', color: '#F6F6FA' }} data-tone="dark">
                  <Mark upper="#FFFFFF" />
                  <figcaption>On night, the upper half turns white.</figcaption>
                </figure>
              </div>
              <Plate src={plateConstruction} alt="How the MedFarer mark is built: a disc 100 units across, with every stroke of the M-shaped path at 60 degrees." />
            </>
          }
        >
          <p>
            A farer is a traveller, as in wayfarer and seafarer. A MedFarer is someone who travels for treatment. The
            name says medical and it says journey.
          </p>
          <p>
            The mark is one disc. Night is above and first light is below, and the way between them is shaped like an
            M. It keeps one width from edge to edge and is open at both ends. It also reads as a far horizon and, more
            quietly, as one beat of a pulse.
          </p>
          <p>
            It uses no cross, no caduceus, no heartbeat line, no globe and no plane. Those are the symbols every
            medical and medical travel brand already has.
          </p>
        </Chapter>

        <Chapter
          id="es-colour"
          title="Night, and first light."
          media={
            <>
              <div className="es-palette">
                <Swatches label="The five colours" items={COLOURS} />
                <div className="es-bands" role="img" aria-label="The eleven dawn bands, stepping from deep blue through violet and rose to pale gold">
                  {DAWN_BANDS.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </div>
              </div>
              <Plate src={plateSystem} alt="The MedFarer brand system: logo, app icons, colour swatches, the eleven dawn bands and type samples." />
            </>
          }
        >
          <p>
            The brand has two colours that matter, the same two as the mark. Night opens every page. Dawn, a warm
            orange, is first light: it is the colour of the main button, the stamps and India’s bar in the charts.
          </p>
          <p>
            Between them sit eleven dawn bands, stepping from night to pale gold. They are printed as flat steps, like
            a screenprint, and never blended into a smooth gradient.
          </p>
        </Chapter>

        <Chapter
          id="es-type"
          title="Two typefaces, and money in ranges."
          media={<Plate src={platePhones} alt="Three phone screens: the home page, the open menu and the estimate pass with the three promise stamps." />}
        >
          <p>
            Bricolage Grotesque, set narrow and bold, carries the headlines and every figure. Onest carries the
            reading text. Two families, and each has one job.
          </p>
          <p>
            Money is always a range, set in the display face. A single number would be a promise the site cannot
            keep, so every price shows its low and its high.
          </p>
        </Chapter>

        <Chapter
          id="es-pass"
          title="A boarding pass that is also the bill."
          media={<Plate src={plateEstimate} alt="The trip estimate on a phone: the estimate pass, the form that asks about the trip, and the itemised whole-trip total." />}
        >
          <p>
            The centre of the product is one object: an estimate drawn as a boarding pass. Airport codes at the top,
            then the hospital, the flights, the visas, the stay and the food, each on its own line, and the whole
            trip at the bottom.
          </p>
          <p>
            It is marked Specimen, and it says in its own small print that the figures are indicative ranges from
            public sources and not a quote. The firm price comes from the hospital, after its doctors read the
            patient’s reports.
          </p>
        </Chapter>

        <Chapter
          id="es-stamps"
          title="Three promises, stamped."
          media={<Plate src={plateStamps} alt="Three stamps on a dark wall: Itemised in writing, Paid direct to the hospital, and Fee disclosed on your estimate." />}
        >
          <p>
            A patient is trusting people in another country, so the three promises are drawn as passport stamps, the
            everyday paperwork of travel. Itemised, in writing. Paid to the hospital, never held by MedFarer. Our
            fee, disclosed on the estimate.
          </p>
        </Chapter>

        <Chapter
          id="es-prices"
          title="Prices you can check by eye."
          media={
            <div className="es-pair">
              <Plate src={platePrices} alt="Treatment price pages on a phone, with one bar per country for the same operation." />
              <Plate src={plateSteps} alt="The how it works pages on a phone: six steps, from sending reports to follow-up at home." />
            </div>
          }
        >
          <p>
            Every comparison is one bar per country, and every bar is measured from zero on the same scale. The solid
            part runs to the lowest typical price and the lighter part carries on to the highest.
          </p>
          <p>
            The figures are printed beside every bar, so nothing depends on reading a colour. The whole site was
            worked out on a phone first.
          </p>
        </Chapter>

        <Chapter id="es-real" title="What is real, and what is not yet.">
          <p>
            MedFarer launched in December 2026. It has no patients, no reviews and no hospital agreements yet, so this
            page claims no results. What is live is the product: the trip estimate, the price ranges, the hospital
            directory and the enquiry form.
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
              <p className="hm-kicker">Your product next</p>
              <h2 id="es-cta" className="tm-cta-title">
                Want a product thought through like this?
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'story_medfarer' })}>
                Start a project
              </CtaButton>
              <a
                href={SITE_URL}
                target="_blank"
                rel="noopener"
                className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}
                onClick={() => trackEvent('work_open', { slug: 'medfarer', from: 'story-cta' })}
              >
                Visit MedFarer
              </a>
              <a href={`${SITE_URL}/brand`} target="_blank" rel="noopener" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See its brand kit
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}
