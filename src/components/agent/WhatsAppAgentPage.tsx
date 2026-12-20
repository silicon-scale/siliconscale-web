import type { CSSProperties } from 'react'

import { CtaButton } from '@/components/home/CtaButton'
import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import { LiveAgent } from './LiveAgent'
import '@/components/home/home.css'
import './live-agent.css'

/** The agent's public WhatsApp number, digits with country code. Empty until it is live. */
const WHATSAPP_NUMBER = ((import.meta.env.VITE_AGENT_WHATSAPP_NUMBER as string | undefined) ?? '').replace(/\D/g, '')

const FACTS = [
  {
    title: 'Catalogue on hello',
    text: 'A customer who says hi gets the store’s catalogue as a PDF, with pictures and prices, before the first reply.',
  },
  {
    title: 'Live stock and photos',
    text: 'Prices, stock and product photos come from Shopify at the moment the customer asks, never from memory.',
  },
  {
    title: 'Payment in the chat',
    text: 'After the customer confirms, a Razorpay link goes out. The paid order lands in Shopify and the customer is told at once.',
  },
  {
    title: 'Telugu, Hindi, Tamil',
    text: 'It replies in the customer’s language and script, including Telugu typed in English letters.',
  },
]

export default function WhatsAppAgentPage() {
  return (
    <div className="hm">
      <section className="la-hero" aria-labelledby="la-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in">Live demo</p>
          <h1 id="la-heading" className="sp-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            Order on WhatsApp, from a <span className="hm-mark">real agent.</span>
          </h1>
          <p className="hm-lede tm-in mt-6" style={{ '--d': '0.18s' } as CSSProperties}>
            This is our WhatsApp ordering agent, connected to a demo Shopify store. Ask for the catalogue, a photo or a
            price, place an order and pay in Razorpay test mode. Every step runs in real systems.
          </p>
        </div>
      </section>

      <section className="pb-12" aria-label="Chat with the agent">
        <div className="hm-shell">
          <LiveAgent />
        </div>
      </section>

      <section className="hm-section" aria-labelledby="la-what">
        <div className="hm-shell">
          <h2 id="la-what" className="hm-h3">
            What the agent does for a store
          </h2>
          <div className="la-facts">
            {FACTS.map((f) => (
              <div key={f.title} className="la-fact">
                <b>{f.title}</b>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16" aria-labelledby="la-video">
        <div className="hm-shell">
          <h2 id="la-video" className="hm-h3">
            The whole thing in 45 seconds
          </h2>
          <video
            className="la-video"
            controls
            playsInline
            preload="none"
            poster="/videos/chatorder-explainer-poster.jpg"
            aria-label="A 45-second video showing how the agent takes a WhatsApp order: catalogue, live price and stock, order confirmation, payment link and the paid order in Shopify. The video has no speech; all the words are on screen."
          >
            <source src="/videos/chatorder-explainer.mp4" type="video/mp4" />
          </video>
        </div>
      </section>

      <section className="pb-16" aria-labelledby="la-wa">
        <div className="hm-shell">
          <div className="la-wa">
            <div>
              <h2 id="la-wa">{WHATSAPP_NUMBER ? 'Try it on WhatsApp' : 'On WhatsApp next'}</h2>
              <p>
                {WHATSAPP_NUMBER
                  ? 'Message the same agent from your phone. Say hi and it sends the catalogue.'
                  : 'The same agent answers on WhatsApp. Its public number for this demo is being set up. Until then, the chat above runs the identical agent.'}
              </p>
            </div>
            {WHATSAPP_NUMBER ? (
              <a
                className={`la-wa-btn ${FOCUS_RING}`}
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi')}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('agent_live_whatsapp_open')}
              >
                Chat on WhatsApp
              </a>
            ) : (
              <span className="la-wa-soon">Coming soon</span>
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <CtaButton to="/contact?service=ai-agents" onClick={() => trackEvent('cta_click', { location: 'live_agent' })}>
              Get an agent like this
            </CtaButton>
            <p className="sp-hero-note">Built on your own Shopify store, payments and WhatsApp number.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
