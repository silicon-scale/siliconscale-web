import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import markWhite from '@/assets/siliconscale-mark-white.svg'
import { CtaButton } from './CtaButton'
import './home.css'
import { Marked } from '@/i18n/Marked'

/*
 * Interactive demo of an AI sales agent, on WhatsApp or as a website chat.
 * Answers are scripted for a made-up demo store; the "behind the scenes"
 * log shows what a real agent would do in Shopify, payments and the CRM.
 */

type Channel = 'whatsapp' | 'web'
type Card =
  | { kind: 'product' }
  | { kind: 'pay'; paid: boolean }
  | { kind: 'track' }
type Msg = { id: number; from: 'me' | 'bot' | 'sys'; text: string; card?: Card; time: string }
type Step = { id: number; text: string; tool: string }
type IntentId = 'stock' | 'pay' | 'track' | 'delivery' | 'returns' | 'human' | 'unknown'

const SUGGESTIONS: { id: IntentId; q: string }[] = [
  { id: 'stock', q: 'Do you have the kundan bangle set in size 2.6?' },
  { id: 'pay', q: 'I’ll take it. Can I pay by UPI?' },
  { id: 'track', q: 'Where is my order #1032?' },
  { id: 'delivery', q: 'Do you deliver to Hyderabad?' },
  { id: 'returns', q: 'Can I exchange it if the size is wrong?' },
  { id: 'human', q: 'Can I talk to a person?' },
]

const RULES: { id: IntentId; re: RegExp }[] = [
  { id: 'human', re: /\b(human|person|someone|agent|call|talk|speak|owner)\b/i },
  { id: 'track', re: /\b(track|where|status|#\d+|order\s*\d+|arriv)/i },
  { id: 'pay', re: /\b(pay|upi|buy|take it|order it|checkout|purchase|gpay|phonepe)\b/i },
  { id: 'returns', re: /\b(return|exchange|refund|replace|wrong size|doesn.?t fit)\b/i },
  { id: 'delivery', re: /\b(deliver|delivery|ship|shipping|courier|hyderabad|bangalore|chennai|mumbai|delhi|pincode|days)\b/i },
  { id: 'stock', re: /\b(stock|have|available|size|kundan|bangle|set|price|cost|how much)\b/i },
]

function detect(text: string): IntentId {
  return RULES.find((r) => r.re.test(text))?.id ?? 'unknown'
}

const REPLIES: Record<IntentId, { text: string; card?: Card; steps: [string, string][]; handoff?: boolean }> = {
  stock: {
    text: 'Yes! We have 3 sets in size 2.6. This one is our bestseller:',
    card: { kind: 'product' },
    steps: [
      ['Understood: stock question, size 2.6', 'AI'],
      ['Checked live stock: 3 left in size 2.6', 'Shopify'],
      ['Sent the product card with price', 'WhatsApp'],
    ],
  },
  pay: {
    text: 'Lovely choice. Here is your secure payment link. UPI, cards and wallets all work.',
    card: { kind: 'pay', paid: false },
    steps: [
      ['Reserved 1 set in size 2.6', 'Shopify'],
      ['Created a ₹1,850 payment link', 'Razorpay'],
      ['Saved the customer for follow-up', 'CRM'],
    ],
  },
  track: {
    text: 'Order #1032 left our studio yesterday and should reach you on Thursday.',
    card: { kind: 'track' },
    steps: [
      ['Found order #1032 for this number', 'Shopify'],
      ['Fetched live tracking', 'Shiprocket'],
    ],
  },
  delivery: {
    text: 'Yes, we deliver across India. Hyderabad usually takes 3–5 days, and shipping is free on orders above ₹999.',
    steps: [
      ['Checked the pincode is serviceable', 'Shiprocket'],
      ['Applied the store’s shipping rules', 'Shopify'],
    ],
  },
  returns: {
    text: 'Of course. If the size doesn’t fit, you can exchange it within 7 days. Just message us here and we’ll arrange a pickup.',
    steps: [['Answered from the store’s exchange policy', 'Store policy']],
  },
  human: {
    text: 'Sure, I’ve passed this chat to the team with everything so far. Someone will reply here shortly.',
    steps: [
      ['Summarised the chat for the team', 'AI'],
      ['Handed over to a person', 'Team inbox'],
    ],
    handoff: true,
  },
  unknown: {
    text: 'Good question. I don’t want to guess, so I’ve passed it to the team and they’ll reply here shortly.',
    steps: [
      ['Not confident about the answer', 'AI'],
      ['Handed over to a person', 'Team inbox'],
    ],
    handoff: true,
  },
}

const GREETING = 'Hi! I’m the store assistant. Ask me about stock, sizes, delivery or your order.'

function clock(offset = 0) {
  const d = new Date(Date.now() + offset * 60000)
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/* --------------------------------------------------------------- cards */

function ProductCard() {
  return (
    <span className="ad-card ad-product">
      <span className="ad-product-img" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      <span className="ad-product-info">
        <b>Kundan bangle set</b>
        <small>Size 2.6 · 3 left</small>
        <em>₹1,850</em>
      </span>
    </span>
  )
}

function PayCard({ paid, onPay }: { paid: boolean; onPay: () => void }) {
  return (
    <span className="ad-card ad-pay">
      <span className="ad-pay-top">
        <small>Secure payment link</small>
        <b>₹1,850</b>
      </span>
      <button type="button" className={`ad-pay-btn ${FOCUS_RING}`} data-paid={paid} onClick={onPay} disabled={paid}>
        {paid ? 'Paid' : 'Pay with UPI'}
      </button>
    </span>
  )
}

function TrackCard() {
  const steps = ['Packed', 'Shipped', 'Out for delivery', 'Delivered']
  return (
    <span className="ad-card ad-track">
      <span className="ad-track-head">
        <b>Order #1032</b>
        <small>Arriving Thursday</small>
      </span>
      <span className="ad-track-steps">
        {steps.map((s, i) => (
          <span key={s} data-done={i < 2}>
            <i />
            {s}
          </span>
        ))}
      </span>
    </span>
  )
}

/* ---------------------------------------------------------------- demo */

export function AgentDemo({ id = 'agent-demo' }: { id?: string }) {
  const [channel, setChannel] = useState<Channel>('whatsapp')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [steps, setSteps] = useState<Step[]>([])
  const [typing, setTyping] = useState(false)
  const [busy, setBusy] = useState(false)
  const [handoff, setHandoff] = useState(false)
  const [draft, setDraft] = useState('')
  const [used, setUsed] = useState<IntentId[]>([])
  const seq = useRef(0)
  const timers = useRef<number[]>([])
  const listRef = useRef<HTMLDivElement>(null)

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, prefersReduced() ? Math.min(ms, 120) : ms))
  }

  const reset = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    seq.current = 0
    setMsgs([{ id: ++seq.current, from: 'bot', text: GREETING, time: clock() }])
    setSteps([])
    setTyping(false)
    setBusy(false)
    setHandoff(false)
    setUsed([])
    setDraft('')
  }, [])

  useEffect(() => {
    reset()
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [channel, reset])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }, [msgs, typing])

  const ask = (text: string, forced?: IntentId) => {
    const q = text.trim()
    if (!q || busy) return
    const intent = forced ?? detect(q)
    const reply = REPLIES[intent]
    setBusy(true)
    setUsed((u) => (u.includes(intent) ? u : [...u, intent]))
    setMsgs((m) => [...m, { id: ++seq.current, from: 'me', text: q, time: clock() }])
    trackEvent('agent_demo_ask', { channel, intent })
    later(() => setTyping(true), 350)
    reply.steps.forEach(([t, tool], i) =>
      later(() => setSteps((s) => [...s, { id: ++seq.current, text: t, tool: tool === 'WhatsApp' && channel === 'web' ? 'Website chat' : tool }]), 500 + i * 420),
    )
    later(() => {
      setTyping(false)
      setMsgs((m) => [...m, { id: ++seq.current, from: 'bot', text: reply.text, card: reply.card, time: clock() }])
      if (reply.handoff) setHandoff(true)
      setBusy(false)
    }, 700 + reply.steps.length * 420)
  }

  const pay = (msgId: number) => {
    setMsgs((m) => m.map((x) => (x.id === msgId && x.card?.kind === 'pay' ? { ...x, card: { kind: 'pay', paid: true } } : x)))
    trackEvent('agent_demo_pay', { channel })
    later(() => setSteps((s) => [...s, { id: ++seq.current, text: 'Payment received: ₹1,850', tool: 'Razorpay' }]), 300)
    later(() => setSteps((s) => [...s, { id: ++seq.current, text: 'Order #1048 created, stock updated', tool: 'Shopify' }]), 750)
    later(() => setSteps((s) => [...s, { id: ++seq.current, text: 'GST invoice sent to the customer', tool: 'Invoice' }]), 1200)
    later(
      () =>
        setMsgs((m) => [
          ...m,
          { id: ++seq.current, from: 'sys', text: 'Payment received · Order #1048 confirmed', time: clock() },
          { id: ++seq.current, from: 'bot', text: 'Thank you! Your order is confirmed and will ship tomorrow. I’ll send tracking here.', time: clock() },
        ]),
      1400,
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
    setDraft('')
  }

  const next = SUGGESTIONS.filter((s) => !used.includes(s.id)).slice(0, 3)

  const thread: ReactNode = (
    <>
      <div className="ad-thread" ref={listRef} aria-live="polite">
        {msgs.map((m) =>
          m.from === 'sys' ? (
            <p key={m.id} className="ad-sys">
              {m.text}
            </p>
          ) : (
            <div key={m.id} className="ad-msg" data-from={m.from}>
              <p className="ad-bubble">
                {m.text}
                {m.card?.kind === 'product' ? <ProductCard /> : null}
                {m.card?.kind === 'pay' ? <PayCard paid={m.card.paid} onPay={() => pay(m.id)} /> : null}
                {m.card?.kind === 'track' ? <TrackCard /> : null}
                <small className="ad-time">
                  {m.time}
                  {m.from === 'me' ? <span className="ad-ticks" aria-hidden>✓✓</span> : null}
                </small>
              </p>
            </div>
          ),
        )}
        {typing ? (
          <div className="ad-msg" data-from="bot">
            <p className="ad-bubble ad-typing" aria-label="Assistant is typing">
              <i />
              <i />
              <i />
            </p>
          </div>
        ) : null}
      </div>
      <div className="ad-suggest" aria-label="Suggested questions">
        {next.map((s) => (
          <button key={s.id} type="button" className={`ad-chip ${FOCUS_RING}`} disabled={busy} onClick={() => ask(s.q, s.id)}>
            {s.q}
          </button>
        ))}
      </div>
      <form className="ad-input" onSubmit={submit}>
        <label className="sr-only" htmlFor={`${id}-input`}>
          Type a message to the demo assistant
        </label>
        <input
          id={`${id}-input`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your own question"
          autoComplete="off"
          maxLength={160}
        />
        <button type="submit" className={`ad-send ${FOCUS_RING}`} disabled={busy || !draft.trim()} aria-label="Send">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </>
  )

  return (
    <section id={id} className="hm-section ad" aria-labelledby={`${id}-h`}>
      <div className="hm-shell">
        <div className="ad-head">
          <div>
            <p className="hm-kicker">Try it</p>
            <h2 id={`${id}-h`} className="hm-h2 mt-5">
              <Marked>{'Chat with an agent [[right here.]]'}</Marked>
            </h2>
          </div>
          <p className="hm-lede ad-lede">
            Ask what your customers ask. Watch the agent answer, take payment and update your store, on WhatsApp or as a
            chat on your website.
          </p>
        </div>

        <div className="hm-dark ad-stage">
          <div className="ad-tabs" role="tablist" aria-label="Where the agent works">
            {(
              [
                ['whatsapp', 'On WhatsApp'],
                ['web', 'On your website'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={channel === k}
                className={`ad-tab ${FOCUS_RING}`}
                onClick={() => {
                  setChannel(k)
                  trackEvent('agent_demo_channel', { channel: k })
                }}
              >
                {label}
              </button>
            ))}
            <button type="button" className={`ad-reset ${FOCUS_RING}`} onClick={reset}>
              Start over
            </button>
          </div>

          <div className="ad-grid">
            {channel === 'whatsapp' ? (
              <div className="ad-phone">
                <div className="ad-phone-notch" aria-hidden />
                <div className="ad-wa-head">
                  <span className="ad-avatar" aria-hidden>
                    <img src={markWhite} alt="" width={14} height={14} />
                  </span>
                  <span>
                    <b>Demo Jewels</b>
                    <small>{typing ? 'typing…' : handoff ? 'Team notified' : 'AI assistant · online'}</small>
                  </span>
                </div>
                <div className="ad-wa-body">{thread}</div>
              </div>
            ) : (
              <div className="ad-browser">
                <div className="ad-browser-bar" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <span>demojewels.in</span>
                </div>
                <div className="ad-site" aria-hidden>
                  <div className="ad-site-nav">
                    <b>Demo Jewels</b>
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="ad-site-hero">
                    <span className="ad-site-line ad-site-line--lg" />
                    <span className="ad-site-line" />
                    <span className="ad-site-btn" />
                  </div>
                  <div className="ad-site-grid">
                    {Array.from({ length: 6 }, (_, i) => (
                      <span key={i} />
                    ))}
                  </div>
                </div>
                <div className="ad-widget">
                  <div className="ad-widget-head">
                    <span className="ad-avatar" aria-hidden>
                      <img src={markWhite} alt="" width={14} height={14} />
                    </span>
                    <span>
                      <b>Ask Demo Jewels</b>
                      <small>{typing ? 'typing…' : handoff ? 'Team notified' : 'Replies instantly'}</small>
                    </span>
                  </div>
                  <div className="ad-widget-body">{thread}</div>
                </div>
              </div>
            )}

            <aside className="ad-log" aria-label="What the agent did behind the scenes">
              <p className="ad-log-title">
                <span className="sv-live" aria-hidden />
                Behind the scenes
              </p>
              {steps.length === 0 ? (
                <p className="ad-log-empty">Ask a question and you’ll see each step the agent takes in your tools.</p>
              ) : (
                <ol className="ad-log-list">
                  {steps.map((s) => (
                    <li key={s.id}>
                      <span className="ad-log-tick" aria-hidden>
                        ✓
                      </span>
                      <span className="min-w-0">
                        <b>{s.text}</b>
                        <small>{s.tool}</small>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              {handoff ? (
                <p className="ad-handoff">You stay in control: anything the agent isn’t sure about goes to your team.</p>
              ) : null}
              <div className="ad-log-foot">
                <p>Demo store with sample answers. A real agent is connected to your own stock, payments and orders.</p>
                <CtaButton to="/whatsapp-agent" size="sm" primary={false} onClick={() => trackEvent('cta_click', { location: 'agent_demo_live' })}>
                  Try the live agent
                </CtaButton>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}
