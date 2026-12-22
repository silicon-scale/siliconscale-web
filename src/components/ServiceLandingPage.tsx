import { useMemo, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'

import { CtaButton } from '@/components/home/CtaButton'
import { FOCUS_RING } from '@/lib/focus'
import { linkProps } from '@/lib/anchor'
import { trackEvent } from '@/utils/analytics'
import NotFound from '@/pages/NotFound'
import { SERVICE_PAGES } from '../../lib/server/service-pages'
import '@/components/home/home.css'
import '@/components/agent/live-agent.css'
import './service-landing.css'
import { useMoney } from '@/context/CurrencyContext'
import { useI18n } from '@/i18n/I18nContext'
import { CurrencyNote } from '@/components/CurrencyControls'

/** Splits the h1 so the marked words sit on the Signal Blue band. */
function Headline({ text: sourceText, mark: sourceMark }: { text: string; mark: string }) {
  // Headline and highlighted phrase are translated together so the highlight still lands inside it.
  const { t } = useI18n()
  const text = t(sourceText)
  const mark = t(sourceMark)
  const at = text.lastIndexOf(mark)
  if (at < 0) return <>{text}</>
  return (
    <span data-no-i18n>
      {text.slice(0, at)}
      <span className="hm-mark">{mark}</span>
      {text.slice(at + mark.length)}
    </span>
  )
}

export default function ServiceLandingPage() {
  const { slug = '' } = useParams()
  const { mAll } = useMoney()
  const source = SERVICE_PAGES[slug]
  const page = useMemo(() => (source ? mAll(source) : source), [source, mAll])
  if (!page) return <NotFound />

  return (
    <div className="hm svl">
      <section className="la-hero" aria-labelledby="svl-heading">
        <div className="hm-shell">
          <nav aria-label="Breadcrumb" className="svl-crumbs tm-in">
            <Link to="/services" className={FOCUS_RING}>
              Services
            </Link>
            <span aria-hidden>/</span>
            <span>{page.name}</span>
          </nav>
          <p className="hm-kicker tm-in">{page.kicker}</p>
          <h1 id="svl-heading" className="sp-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            <Headline text={page.h1} mark={page.mark} />
          </h1>
          <p className="hm-lede tm-in mt-6" style={{ '--d': '0.18s' } as CSSProperties}>
            {page.lede}
          </p>
          <div className="svl-hero-cta tm-in" style={{ '--d': '0.26s' } as CSSProperties}>
            <CtaButton to={page.cta.to} onClick={() => trackEvent('cta_click', { location: `${page.cta.location}_hero` })}>
              {page.cta.label}
            </CtaButton>
            <p className="sp-hero-note">Shopify Partner, founder-led, reply within 4–6 hours.</p>
          </div>
        </div>
      </section>

      {page.answer && (
        <section className="hm-section !pt-0" aria-labelledby="svl-answer">
          <div className="hm-shell">
            <div className="svl-answer">
              <div>
                <p className="svl-answer-tag">
                  <span aria-hidden />
                  Short answer
                </p>
                <h2 id="svl-answer">{page.answer.q}</h2>
              </div>
              <p className="svl-answer-text">{page.answer.a}</p>
            </div>
          </div>
        </section>
      )}

      <section className="hm-section !pt-0" aria-labelledby="svl-includes">
        <div className="hm-shell">
          <h2 id="svl-includes" className="hm-h3">
            {page.includesHeading}
          </h2>
          <div className="la-facts">
            {page.includes.map((x) => (
              <div key={x.title} className="la-fact">
                <b>{x.title}</b>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {page.costs && (
        <section className="hm-section !pt-0" aria-labelledby="svl-costs">
          <div className="hm-shell">
            <h2 id="svl-costs" className="hm-h3">
              {page.costs.heading}
            </h2>
            <table className="svl-costs">
              <thead>
                <tr>
                  <th scope="col">What you pay for</th>
                  <th scope="col">What it costs</th>
                </tr>
              </thead>
              <tbody>
                {page.costs.rows.map((r) => (
                  <tr key={r.item}>
                    <th scope="row">{r.item}</th>
                    <td>{r.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {page.costs.note && <p className="svl-costs-note">{page.costs.note}</p>}
            <CurrencyNote className="mt-3" />
          </div>
        </section>
      )}

      {page.plans && (
        <section className="hm-section !pt-0" aria-labelledby="svl-plans">
          <div className="hm-shell">
            <h2 id="svl-plans" className="hm-h3">
              Three plans, priced monthly
            </h2>
            <ul className="svl-plans">
              {page.plans.map((p) => (
                <li key={p.name} className="svl-plan">
                  <h3>{p.name}</h3>
                  <p className="svl-price">{p.price}</p>
                  <p>{p.text}</p>
                  <Link
                    to={page.cta.to}
                    className={`hm-link mt-5 inline-block ${FOCUS_RING}`}
                    onClick={() => trackEvent('cta_click', { location: `${page.cta.location}_${p.name.toLowerCase()}` })}
                  >
                    {p.ask}
                  </Link>
                </li>
              ))}
            </ul>
            <CurrencyNote className="mt-6" />
          </div>
        </section>
      )}

      <section className="hm-section !pt-0" aria-labelledby="svl-proof">
        <div className="hm-shell">
          <div className="hm-dark svl-proof">
            <h2 id="svl-proof" className="hm-h2">
              {page.proofHeading}
            </h2>
            <ul>
              {page.proof.map((p) => {
                const inner = (
                  <>
                    <b>{p.value}</b>
                    <span>{p.label}</span>
                  </>
                )
                return (
                  <li key={p.label}>
                    {p.to ? (
                      <Link to={p.to} className={`svl-proof-a ${FOCUS_RING}`}>
                        {inner}
                      </Link>
                    ) : p.href ? (
                      <a {...linkProps(p.href)} className={`svl-proof-a ${FOCUS_RING}`}>
                        {inner}
                      </a>
                    ) : (
                      <span className="svl-proof-a">{inner}</span>
                    )}
                  </li>
                )
              })}
            </ul>
            {page.proofNote && <p className="svl-proof-note">{page.proofNote}</p>}
          </div>
        </div>
      </section>

      {page.steps && (
        <section className="hm-section !pt-0" aria-labelledby="svl-steps">
          <div className="hm-shell">
            <h2 id="svl-steps" className="hm-h3">
              {page.stepsHeading}
            </h2>
            <ol className="svl-steps">
              {page.steps.map((s) => (
                <li key={s.title}>
                  <b>{s.title}</b>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="hm-section !pt-0" aria-labelledby="svl-faq">
        <div className="hm-shell svl-faq-grid">
          <h2 id="svl-faq" className="hm-h3">
            Questions people ask
          </h2>
          <div className="svl-faq">
            {page.faqs.map((f) => (
              <details key={f.q}>
                <summary className={FOCUS_RING}>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-section !pt-0" aria-labelledby="svl-read">
        <div className="hm-shell">
          <h2 id="svl-read" className="hm-h3">
            Read next
          </h2>
          <ul className="svl-related">
            {page.related.map((r) => (
              <li key={r.to}>
                <Link to={r.to} className={`hm-link ${FOCUS_RING}`}>
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hm-section !pt-0" aria-labelledby="svl-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Not sure yet?</p>
              <h2 id="svl-cta" className="tm-cta-title">
                Tell us about your store. We’ll say honestly whether it’s a fit.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton
                to={page.cta.to}
                variant="blue"
                onClick={() => trackEvent('cta_click', { location: `${page.cta.location}_end` })}
              >
                {page.cta.label}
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
