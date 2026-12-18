import { Link } from 'react-router-dom'

import { LiveAgent } from '@/components/agent/LiveAgent'
import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import './home.css'

/*
 * "Try it" section on the home and services pages. It runs the real
 * WhatsApp ordering agent against the Flip Phone Club demo store, the
 * same one as on /whatsapp-agent.
 */

export function AgentDemo({ id = 'agent-demo' }: { id?: string }) {
  return (
    <section id={id} className="hm-section ad" aria-labelledby={`${id}-h`}>
      <div className="hm-shell">
        <div className="ad-head">
          <div>
            <p className="hm-kicker">Try it</p>
            <h2 id={`${id}-h`} className="hm-h2 mt-5">
              Chat with an agent <span className="hm-mark">right here.</span>
            </h2>
          </div>
          <p className="hm-lede ad-lede">
            This is our real ordering agent, connected to a demo Shopify store. Say hi for the catalogue, ask for a photo,
            then order and pay in Razorpay test mode, on WhatsApp or as a chat on a website.
          </p>
        </div>

        <LiveAgent id={`${id}-live`} />

        <p className="ad-more">
          <Link
            to="/whatsapp-agent"
            className={`ad-more-link ${FOCUS_RING}`}
            onClick={() => trackEvent('cta_click', { location: 'agent_demo_page' })}
          >
            More about the WhatsApp ordering agent
          </Link>
        </p>
      </div>
    </section>
  )
}
