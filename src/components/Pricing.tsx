import './home/home.css'
import { Marked } from '@/i18n/Marked'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CtaButton } from '@/components/home/CtaButton'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'

/*
 * Pricing — every price on one page, and a quote that adds itself up.
 * Pick a build, a ChatOrder plan and a Store Ops plan on the left; the slip on
 * the right shows what is paid once, what is paid each month, and the launch
 * offer when it applies. These are the prices for businesses in India, so every
 * amount stays in rupees whatever currency the visitor has chosen; clients
 * elsewhere are quoted separately.
 */

/* ------------------------------------------------------------ the prices */

const STORE = 35000
const CHAT_SETUP = 5999
const CARE = 2999

type BuildId = 'headless' | 'existing'
type ChatId = 'none' | 'lite' | 'plus' | 'pro'
type OpsId = 'none' | 'care' | 'growth' | 'partner'

const CHAT: Record<Exclude<ChatId, 'none'>, { name: string; price: number; line: string }> = {
  lite: { name: 'Lite', price: 999, line: 'Up to 300 chats a month, on WhatsApp.' },
  plus: { name: 'Plus', price: 2499, line: 'Up to 1,200 chats a month, on WhatsApp and your website.' },
  pro: { name: 'Pro', price: 4999, line: 'Up to 3,000 chats a month, with priority support.' },
}

const OPS: Record<Exclude<OpsId, 'none'>, { name: string; price: number; line: string; chat?: string }> = {
  care: { name: 'Care', price: CARE, line: 'Keep it running, secure and backed up.' },
  growth: { name: 'Growth', price: 5499, line: 'Keep it running and keep it improving.', chat: 'ChatOrder Lite is included.' },
  partner: { name: 'Partner', price: 7499, line: 'A dev team on call.', chat: 'ChatOrder Plus is included.' },
}

const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

type Line = { label: string; amount: number; note?: string }

function quote(build: BuildId, chat: ChatId, ops: OpsId) {
  const once: Line[] = []
  const monthly: Line[] = []
  if (build === 'headless') once.push({ label: 'Headless Store', amount: STORE })
  if (chat !== 'none') {
    once.push({ label: 'ChatOrder setup', amount: CHAT_SETUP })
    monthly.push({ label: `ChatOrder ${CHAT[chat].name}`, amount: CHAT[chat].price })
  }
  if (ops !== 'none') {
    monthly.push({ label: `Store Ops ${OPS[ops].name}`, amount: OPS[ops].price })
    if (chat !== 'none') {
      // What each Store Ops plan gives back on ChatOrder.
      if (ops === 'care' && chat === 'lite') monthly.push({ label: 'Care and Lite together', amount: -499 })
      if (ops === 'growth') monthly.push({ label: 'Lite included in Growth', amount: -CHAT.lite.price })
      if (ops === 'partner') monthly.push({ label: 'Plus included in Partner', amount: -Math.min(CHAT.plus.price, CHAT[chat].price) })
    }
  }
  const sum = (lines: Line[]) => lines.reduce((n, l) => n + l.amount, 0)
  const onceTotal = sum(once)
  const monthlyTotal = sum(monthly)

  // The launch offer: a headless store with ChatOrder on any plan gets one month of Care free.
  const offer = build === 'headless' && chat !== 'none'
  let firstMonth = monthlyTotal
  if (offer && ops === 'care') firstMonth = CHAT[chat as Exclude<ChatId, 'none'>].price
  if (offer && (ops === 'growth' || ops === 'partner')) firstMonth = monthlyTotal - CARE
  return { once, monthly, onceTotal, monthlyTotal, offer, firstMonth }
}

function summary(build: BuildId, chat: ChatId, ops: OpsId) {
  const parts: string[] = []
  parts.push(build === 'headless' ? 'Headless Store' : 'my existing Shopify store')
  if (chat !== 'none') parts.push(`ChatOrder ${CHAT[chat].name}`)
  if (ops !== 'none') parts.push(`Store Ops ${OPS[ops].name}`)
  return parts.join(', ')
}

/* ------------------------------------------------------------- the parts */

/** A number that runs to its new value when the quote changes. */
function Amount({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = from.current
    if (start === value) return
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value
      setShown(value)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 420)
      const eased = 1 - Math.pow(1 - p, 3)
      const now = start + (value - start) * eased
      from.current = now
      setShown(now)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return (
    <span className="qt-num">
      {prefix}
      {rupees(shown)}
    </span>
  )
}

function Group({ label, title, note, children }: { label: string; title: string; note?: ReactNode; children: ReactNode }) {
  const id = useId()
  return (
    <div className="qt-group" role="radiogroup" aria-labelledby={id}>
      <p className="hm-kicker">{label}</p>
      <h2 id={id} className="qt-group-title">
        {title}
      </h2>
      {note ? <p className="qt-group-note">{note}</p> : null}
      <div className="qt-options">{children}</div>
    </div>
  )
}

function Option({
  name,
  value,
  checked,
  onChange,
  title,
  price,
  per,
  line,
  children,
}: {
  name: string
  value: string
  checked: boolean
  onChange: () => void
  title: string
  price?: string
  per?: string
  line?: string
  children?: ReactNode
}) {
  return (
    <label className="qt-option" data-on={checked}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      <span className="qt-dot" aria-hidden />
      <span className="qt-option-main">
        <span className="qt-option-title">{title}</span>
        {line ? <span className="qt-option-line">{line}</span> : null}
      </span>
      {price ? (
        <span className="qt-option-price">
          <b>{price}</b>
          {per ? <small>{per}</small> : null}
        </span>
      ) : null}
      {children ? <span className="qt-option-more">{children}</span> : null}
    </label>
  )
}

const STORE_PARTS = [
  'A custom storefront, designed for your brand and built for phones first',
  'Shopify set up for you: products, payments, shipping and policies',
  'Built on a development store, so Shopify bills you nothing until launch',
  'Your domain connected and the store launched',
  'Eleven pages are included. More pages, or features rebuilt from apps, are quoted before work starts',
] as const

const GLANCE = [
  { label: 'Headless Store', amount: STORE, per: 'once, from' },
  { label: 'ChatOrder', amount: 999, per: 'a month, from' },
  { label: 'Store Ops', amount: CARE, per: 'a month, from' },
  { label: 'Custom software', amount: 50000, per: 'from' },
] as const

const OTHERS = [
  { who: 'Shopify', what: 'Your Shopify plan, from the day the store goes live.' },
  { who: 'Meta', what: 'WhatsApp message charges, at Meta’s own rates. We add no markup.' },
  { who: 'Your payment gateway', what: 'Its fee on each payment your customers make.' },
] as const

/* ---------------------------------------------------------------- page */

export default function Pricing() {
  const [build, setBuild] = useState<BuildId>('headless')
  const [chat, setChat] = useState<ChatId>('lite')
  const [ops, setOps] = useState<OpsId>('none')
  const id = useId()
  const q = useMemo(() => quote(build, chat, ops), [build, chat, ops])
  const nothing = q.once.length === 0 && q.monthly.length === 0
  const contact = `/contact?quote=${encodeURIComponent(summary(build, chat, ops))}`

  // On phones the quote sits below the choices, so a slim bar carries the totals until the quote itself is on screen.
  const builderRef = useRef<HTMLElement>(null)
  const slipRef = useRef<HTMLElement>(null)
  const [bar, setBar] = useState(false)
  useEffect(() => {
    const builder = builderRef.current
    const slip = slipRef.current
    if (!builder || !slip || typeof IntersectionObserver === 'undefined') return
    let inBuilder = false
    let slipSeen = false
    const update = () => setBar(inBuilder && !slipSeen)
    const a = new IntersectionObserver(([e]) => { inBuilder = e.isIntersecting; update() }, { rootMargin: '-35% 0px -35% 0px' })
    const b = new IntersectionObserver(([e]) => { slipSeen = e.isIntersecting; update() }, { threshold: 0.12 })
    a.observe(builder)
    b.observe(slip)
    return () => { a.disconnect(); b.disconnect() }
  }, [])

  return (
    <div className="hm qt">
      {/* ------------------------------------------------------------ hero */}
      <section className="ab-hero qt-hero" aria-labelledby="qt-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in">Pricing</p>
          <h1 id="qt-heading" className="ab-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            <Marked>{'Every price, [[in full.]]'}</Marked>
          </h1>
          <div className="qt-hero-row tm-in" style={{ '--d': '0.18s' } as CSSProperties}>
            <p className="hm-lede qt-lede">
              Choose what you need and the quote adds itself up. These are our prices. What you pay Shopify, Meta and
              your payment gateway is listed further down, because it is not ours to hide.
            </p>
            <dl className="qt-glance">
              {GLANCE.map((g) => (
                <div key={g.label}>
                  <dt>{g.label}</dt>
                  <dd>
                    {rupees(g.amount)}
                    <small>{g.per}</small>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="qt-india tm-in" style={{ '--d': '0.26s' } as CSSProperties}>
            These prices are for businesses in India. Based elsewhere?{' '}
            <Link to="/contact" className={`hm-link ${FOCUS_RING}`}>
              Ask us for a quote
            </Link>
          </p>
        </div>
      </section>

      {/* --------------------------------------------------------- builder */}
      <section ref={builderRef} className="hm-shell qt-builder" aria-label="Build your quote">
        <div className="qt-choices">
          <p className="qt-offer">
            <span className="qt-tag">Launch offer</span>
            <span>
              Take a headless store with ChatOrder on any plan and the first month of Store Ops Care is free.
            </span>
          </p>

          <Group label="Build" title="Your store">
            <Option
              name={`${id}-build`}
              value="headless"
              checked={build === 'headless'}
              onChange={() => setBuild('headless')}
              title="Headless Store"
              price={rupees(STORE)}
              per="once, from"
              line="A custom storefront on Shopify, with the Shopify setup included."
            >
              <ul className="qt-parts">
                {STORE_PARTS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Option>
            <Option
              name={`${id}-build`}
              value="existing"
              checked={build === 'existing'}
              onChange={() => setBuild('existing')}
              title="I already have a Shopify store"
              line="We connect ChatOrder or Store Ops to the store you run today."
            />
          </Group>

          <Group
            label="ChatOrder"
            title="Orders on WhatsApp"
            note={
              <>
                ChatOrder is our WhatsApp ordering agent. It sends your catalogue, takes the order, sends the payment
                link and records the paid order in Shopify, in English, Hindi, Telugu and Tamil.{' '}
                <Link to="/whatsapp-agent" className={`hm-link ${FOCUS_RING}`}>
                  Try the live demo
                </Link>
              </>
            }
          >
            {(Object.keys(CHAT) as Exclude<ChatId, 'none'>[]).map((k) => (
              <Option
                key={k}
                name={`${id}-chat`}
                value={k}
                checked={chat === k}
                onChange={() => setChat(k)}
                title={`ChatOrder ${CHAT[k].name}`}
                price={rupees(CHAT[k].price)}
                per="a month"
                line={CHAT[k].line}
              />
            ))}
            <Option
              name={`${id}-chat`}
              value="none"
              checked={chat === 'none'}
              onChange={() => setChat('none')}
              title="No ChatOrder for now"
            />
            <p className="qt-foot" role="note">
              {`Setup is ${rupees(CHAT_SETUP)} once on every plan: your WhatsApp number and Meta account, the Shopify and payment connections, a catalogue PDF in your brand, and test orders before launch. A chat is one customer’s conversation within 24 hours.`}
            </p>
          </Group>

          <Group label="Store Ops" title="Looked after each month">
            {(Object.keys(OPS) as Exclude<OpsId, 'none'>[]).map((k) => (
              <Option
                key={k}
                name={`${id}-ops`}
                value={k}
                checked={ops === k}
                onChange={() => setOps(k)}
                title={`Store Ops ${OPS[k].name}`}
                price={rupees(OPS[k].price)}
                per="a month"
                line={OPS[k].chat ? `${OPS[k].line} ${OPS[k].chat}` : OPS[k].line}
              />
            ))}
            <Option
              name={`${id}-ops`}
              value="none"
              checked={ops === 'none'}
              onChange={() => setOps('none')}
              title="No Store Ops for now"
            />
            <p className="qt-foot" role="note">
              <Link to="/services/store-ops" className={`hm-link ${FOCUS_RING}`}>
                See what each Store Ops plan covers
              </Link>
            </p>
          </Group>
        </div>

        {/* ------------------------------------------------------ the slip */}
        <aside ref={slipRef} id="your-quote" className="qt-slip hm-dark" aria-live="polite" aria-label="Your quote">
          <p className="qt-slip-head">
            <span className="hm-kicker">Your quote</span>
            <span>Updates as you choose</span>
          </p>

          {nothing ? (
            <p className="qt-empty">Pick a ChatOrder or Store Ops plan and the quote appears here.</p>
          ) : (
            <>
              {q.once.length > 0 ? (
                <div className="qt-block">
                  <h2>Pay once</h2>
                  <dl>
                    {q.once.map((l) => (
                      <div key={l.label}>
                        <dt>{l.label}</dt>
                        <dd>{rupees(l.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="qt-total">
                    <span>Once</span>
                    <Amount value={q.onceTotal} />
                  </p>
                </div>
              ) : null}

              {q.monthly.length > 0 ? (
                <div className="qt-block">
                  <h2>Pay monthly</h2>
                  <dl>
                    {q.monthly.map((l) => (
                      <div key={l.label} data-credit={l.amount < 0}>
                        <dt>{l.label}</dt>
                        <dd>{l.amount < 0 ? `−${rupees(-l.amount)}` : rupees(l.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="qt-total">
                    <span>Each month</span>
                    <Amount value={q.monthlyTotal} />
                  </p>
                </div>
              ) : null}

              <div className="qt-offer-line" data-on={q.offer}>
                <span className="qt-tag qt-tag--blue">Launch offer</span>
                {q.offer ? (
                  ops === 'none' ? (
                    <p>{`One month of Store Ops Care is included free, worth ${rupees(CARE)}.`}</p>
                  ) : (
                    <p>
                      Your first month is <Amount value={q.firstMonth} />: one month of Store Ops Care is free.
                    </p>
                  )
                ) : (
                  <p>Add ChatOrder to a headless store and the first month of Store Ops Care is free.</p>
                )}
              </div>
            </>
          )}

          <CtaButton
            to={contact}
            variant="blue"
            className="qt-send"
            onClick={() => trackEvent('cta_click', { location: 'pricing_quote', build, chat, ops })}
          >
            Send us this quote
          </CtaButton>
          <p className="qt-slip-note">No payment now. We reply within 4 to 6 hours.</p>
        </aside>

        <a className="qt-bar" href="#your-quote" data-on={bar && !nothing} aria-hidden={!(bar && !nothing)} tabIndex={bar && !nothing ? 0 : -1}>
          <span className="qt-bar-sums">
            {q.onceTotal > 0 ? (
              <span>
                <b className="qt-num">{rupees(q.onceTotal)}</b> once
              </span>
            ) : null}
            {q.monthlyTotal > 0 ? (
              <span>
                <b className="qt-num">{rupees(q.monthlyTotal)}</b> a month
              </span>
            ) : null}
          </span>
          <span className="qt-bar-go">See quote</span>
        </a>
      </section>

      {/* -------------------------------------------------- custom software */}
      <section className="hm-shell qt-band" aria-labelledby="qt-custom">
        <div className="qt-custom hm-card">
          <div>
            <p className="hm-kicker">Custom software</p>
            <h2 id="qt-custom" className="qt-h2">
              {`Not a store? From ${rupees(50000)}.`}
            </h2>
          </div>
          <div className="qt-custom-copy">
            <p>
              Booking systems, dashboards and the internal tools a business runs on. Each one is quoted for its own
              scope after a first call, so there is no plan to pick here.
            </p>
            <div className="qt-custom-actions">
              <Link to="/contact?service=development" className={`hm-btn hm-btn--ink ${FOCUS_RING}`}>
                Tell us what you need
              </Link>
              <Link to="/work/workmitra" className={`hm-link ${FOCUS_RING}`}>
                See WorkMitra
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- paid to others */}
      <section className="hm-shell qt-band" aria-labelledby="qt-others">
        <div className="qt-others">
          <div>
            <p className="hm-kicker">Not in our price</p>
            <h2 id="qt-others" className="qt-h2">
              What you pay others, directly.
            </h2>
          </div>
          <dl>
            {OTHERS.map((o) => (
              <div key={o.who}>
                <dt>{o.who}</dt>
                <dd>{o.what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="hm-section" aria-labelledby="qt-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Still deciding</p>
              <h2 id="qt-cta" className="tm-cta-title">
                Ask us anything about a price before you choose.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'pricing' })}>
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
