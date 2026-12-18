import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import markWhite from '@/assets/siliconscale-mark-white.svg'
import '@/components/home/home.css'
import './live-agent.css'

/*
 * The live WhatsApp ordering agent, in the browser. Messages go to SiliconScale's
 * agent server, which runs the same agent as on WhatsApp against the Flip Phone
 * Club demo store (real Shopify catalogue and orders, Razorpay in test mode).
 */

const API = (import.meta.env.VITE_AGENT_API_URL as string | undefined)?.replace(/\/+$/, '') || 'https://35-244-3-29.sslip.io'
const STORE = 'y2k'
const STORE_NAME = 'Flip Phone Club'
const SESSION_KEY = 'ss-live-agent-session'

type Channel = 'whatsapp' | 'web'

type Item =
  | { seq: number; kind: 'text'; text: string }
  | { seq: number; kind: 'image'; url: string; text: string }
  | { seq: number; kind: 'document'; url: string; filename: string; text: string }
  | { seq: number; kind: 'link'; url: string; buttonText: string; text: string }
  | { seq: number; kind: 'step'; text: string; tool: string; ok: boolean }

type Msg =
  | { id: string; from: 'me'; text: string; time: string }
  | { id: string; from: 'bot'; item: Exclude<Item, { kind: 'step' }>; time: string }
  | { id: string; from: 'sys'; text: string; time: string }

type Step = { id: string; text: string; tool: string; ok: boolean }

const SUGGESTIONS = [
  'Hi',
  'Show me the butterfly hair clips',
  'Send a photo of the mini shoulder bag',
  'నా ఆర్డర్ ఎక్కడ ఉంది?',
  'Where is my order?',
]

function clock() {
  return new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

function newSession(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** The visitor's chat for this tab, and whether it was already going. */
function storedSession(): { sid: string; existing: boolean } {
  try {
    const s = sessionStorage.getItem(SESSION_KEY)
    if (s && /^[a-f0-9]{32}$/.test(s)) return { sid: s, existing: true }
    const fresh = newSession()
    sessionStorage.setItem(SESSION_KEY, fresh)
    return { sid: fresh, existing: false }
  } catch {
    return { sid: newSession(), existing: false }
  }
}

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** WhatsApp-style *bold*, with line breaks kept. */
function rich(text: string): ReactNode {
  return text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
    /^\*[^*\n]+\*$/.test(part) ? <b key={i}>{part.slice(1, -1)}</b> : <span key={i}>{part}</span>,
  )
}

/* ---------------------------------------------------------------- items */

function BotItem({ item }: { item: Exclude<Item, { kind: 'step' }> }) {
  if (item.kind === 'image') {
    return (
      <>
        <img className="la-img" src={item.url} alt={item.text || 'Product photo'} loading="lazy" />
        {item.text ? <span className="la-caption">{rich(item.text)}</span> : null}
      </>
    )
  }
  if (item.kind === 'document') {
    return (
      <>
        <a className={`la-doc ${FOCUS_RING}`} href={item.url} target="_blank" rel="noopener noreferrer">
          <span className="la-doc-icon" aria-hidden>
            PDF
          </span>
          <span className="min-w-0">
            <b>{item.filename}</b>
            <small>Tap to open</small>
          </span>
        </a>
        {item.text ? <span className="la-caption">{rich(item.text)}</span> : null}
      </>
    )
  }
  if (item.kind === 'link') {
    return (
      <>
        <span className="la-text">{rich(item.text)}</span>
        <a
          className={`la-pay ${FOCUS_RING}`}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('agent_live_pay_open')}
        >
          {item.buttonText}
        </a>
      </>
    )
  }
  return <span className="la-text">{rich(item.text)}</span>
}

/* ----------------------------------------------------------------- demo */

export function LiveAgent({ id = 'live-agent' }: { id?: string }) {
  const [channel, setChannel] = useState<Channel>('whatsapp')
  const [session, setSession] = useState<string>('')
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [steps, setSteps] = useState<Step[]>([])
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState('')
  const last = useRef(0)
  const listRef = useRef<HTMLDivElement>(null)
  const active = useRef(0)

  const absorb = useCallback((items: Item[]) => {
    const fresh = items.filter((i) => i.seq > last.current)
    if (!fresh.length) return
    last.current = Math.max(...fresh.map((i) => i.seq))
    const time = clock()
    setSteps((s) => [
      ...s,
      ...fresh
        .filter((i): i is Extract<Item, { kind: 'step' }> => i.kind === 'step')
        .map((i) => ({ id: `s${i.seq}`, text: i.text, tool: i.tool, ok: i.ok })),
    ])
    setMsgs((m) => [
      ...m,
      ...fresh
        .filter((i): i is Exclude<Item, { kind: 'step' }> => i.kind !== 'step')
        .map((item) => ({ id: `b${item.seq}`, from: 'bot' as const, item, time })),
    ])
  }, [])

  const start = useCallback(
    (sid: string, existing: boolean) => {
      last.current = 0
      setMsgs([])
      setSteps([])
      setSession(sid)
      // Pick up a chat that was going before a reload or on another page.
      // A new visitor has nothing to fetch, so the server isn't called.
      if (!existing) return
      fetch(`${API}/webchat/${STORE}?session=${sid}&after=0`)
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d: { items?: Item[] }) => absorb(d.items ?? []))
        .catch(() => undefined)
    },
    [absorb],
  )

  useEffect(() => {
    const { sid, existing } = storedSession()
    start(sid, existing)
  }, [start])

  const reset = () => {
    const sid = newSession()
    try {
      sessionStorage.setItem(SESSION_KEY, sid)
    } catch {
      // Private mode: the chat just won't survive a reload.
    }
    start(sid, false)
    setDraft('')
    trackEvent('agent_live_reset')
  }

  // Collect what arrives later, such as a payment confirmation.
  useEffect(() => {
    if (!session) return
    const t = window.setInterval(() => {
      if (document.hidden || busy || Date.now() - active.current > 15 * 60_000) return
      fetch(`${API}/webchat/${STORE}?session=${session}&after=${last.current}`)
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d: { items?: Item[] }) => absorb(d.items ?? []))
        .catch(() => undefined)
    }, 3000)
    return () => window.clearInterval(t)
  }, [session, busy, absorb])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }, [msgs, busy])

  const ask = async (text: string) => {
    const q = text.trim()
    if (!q || busy || !session) return
    active.current = Date.now()
    setBusy(true)
    setMsgs((m) => [...m, { id: `m${Date.now()}`, from: 'me', text: q, time: clock() }])
    trackEvent('agent_live_ask', { channel })
    try {
      const res = await fetch(`${API}/webchat/${STORE}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session, text: q }),
      })
      const data = (await res.json().catch(() => ({}))) as { items?: Item[]; error?: string }
      if (!res.ok) {
        setMsgs((m) => [...m, { id: `e${Date.now()}`, from: 'sys', text: data.error ?? 'The demo is busy. Try again in a moment.', time: clock() }])
      } else {
        absorb(data.items ?? [])
      }
    } catch {
      setMsgs((m) => [
        ...m,
        { id: `e${Date.now()}`, from: 'sys', text: 'Could not reach the demo agent. Check your connection and try again.', time: clock() },
      ])
    } finally {
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = draft
    setDraft('')
    void ask(q)
  }

  const greeting = `Hi! I'm ${STORE_NAME}'s assistant. Say hi for the catalogue, ask for a photo, or order something. Telugu, Hindi and Tamil work too.`

  const thread: ReactNode = (
    <>
      <div className="ad-thread" ref={listRef} aria-live="polite">
        <div className="ad-msg" data-from="bot">
          <p className="ad-bubble">
            <span className="la-text">{greeting}</span>
          </p>
        </div>
        {msgs.map((m) =>
          m.from === 'sys' ? (
            <p key={m.id} className="ad-sys la-sys">
              {m.text}
            </p>
          ) : (
            <div key={m.id} className="ad-msg" data-from={m.from}>
              <div className="ad-bubble">
                {m.from === 'me' ? <span className="la-text">{m.text}</span> : <BotItem item={m.item} />}
                <small className="ad-time">
                  {m.time}
                  {m.from === 'me' ? (
                    <span className="ad-ticks" aria-hidden>
                      ✓✓
                    </span>
                  ) : null}
                </small>
              </div>
            </div>
          ),
        )}
        {busy ? (
          <div className="ad-msg" data-from="bot">
            <p className="ad-bubble ad-typing" aria-label="Assistant is typing">
              <i />
              <i />
              <i />
            </p>
          </div>
        ) : null}
      </div>
      <div className="ad-suggest" aria-label="Suggested messages">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className={`ad-chip ${FOCUS_RING}`} disabled={busy} onClick={() => void ask(s)}>
            {s}
          </button>
        ))}
      </div>
      <form className="ad-input" onSubmit={submit}>
        <label className="sr-only" htmlFor={`${id}-input`}>
          Message {STORE_NAME}
        </label>
        <input
          id={`${id}-input`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message"
          autoComplete="off"
          maxLength={500}
        />
        <button type="submit" className={`ad-send ${FOCUS_RING}`} disabled={busy || !draft.trim()} aria-label="Send">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </>
  )

  const status = busy ? 'typing…' : 'AI assistant · online'

  return (
    <div className="hm-dark ad-stage ad">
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
              trackEvent('agent_live_channel', { channel: k })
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
                <b>{STORE_NAME}</b>
                <small>{status}</small>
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
              <span>flipphoneclub.example</span>
            </div>
            <div className="ad-site" aria-hidden>
              <div className="ad-site-nav">
                <b>{STORE_NAME}</b>
                <span />
                <span />
                <span />
              </div>
              <div className="ad-site-hero la-site-hero">
                <span className="ad-site-line ad-site-line--lg" />
                <span className="ad-site-line" />
                <span className="ad-site-btn" />
              </div>
              <div className="ad-site-grid la-site-grid">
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
                  <b>Ask {STORE_NAME}</b>
                  <small>{busy ? 'typing…' : 'Replies in seconds'}</small>
                </span>
              </div>
              <div className="ad-widget-body">{thread}</div>
            </div>
          </div>
        )}

        <aside className="ad-log" aria-label="What the agent did behind the scenes">
          <p className="ad-log-title">
            <span className="sv-live" aria-hidden />
            Behind the scenes, live
          </p>
          {steps.length === 0 ? (
            <p className="ad-log-empty">
              Every step the agent takes in Shopify and Razorpay shows here as it happens. These are real calls, not a
              script.
            </p>
          ) : (
            <ol className="ad-log-list">
              {steps.map((s) => (
                <li key={s.id} data-ok={s.ok}>
                  <span className="ad-log-tick" aria-hidden>
                    {s.ok ? '✓' : '↻'}
                  </span>
                  <span className="min-w-0">
                    <b>{s.text}</b>
                    <small>{s.tool}</small>
                  </span>
                </li>
              ))}
            </ol>
          )}
          <div className="ad-log-foot">
            <p>
              {STORE_NAME} is a made-up store. Orders are real Shopify test orders and payments run in Razorpay test
              mode, so no money moves. To pay, choose UPI and enter success@razorpay. Use a made-up name, address and
              phone number.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
