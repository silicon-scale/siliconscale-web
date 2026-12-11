'use client'

import { Link } from 'react-router-dom'

import { HomeContact } from '@/components/home/HomeContact'
import { FOCUS_RING } from '@/lib/focus'
import '@/components/home/home.css'

/* Contact — the same form as the home page, with other ways to reach us. */

const CHANNELS = [
  { label: 'Email', value: 'contact@siliconscale.dev', href: 'mailto:contact@siliconscale.dev?subject=Let%27s%20build%20something' },
  { label: 'LinkedIn', value: 'SiliconScale Tech', href: 'https://www.linkedin.com/company/siliconscale' },
  { label: 'Instagram', value: '@siliconscale', href: 'https://www.instagram.com/siliconscale' },
] as const

export default function Contact() {
  return (
    <div className="hm ct">
      <div className="ct-top">
        <HomeContact headingAs="h1" />
      </div>

      <section className="hm-section !pt-14" aria-labelledby="ct-other">
        <div className="hm-shell ct-other">
          <div>
            <h2 id="ct-other" className="ct-other-title">
              Rather not fill a form?
            </h2>
            <p className="ct-other-body">Write to us wherever is easiest. The founders read every message.</p>
          </div>
          <ul className="ct-channels">
            {CHANNELS.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  className={`ct-channel ${FOCUS_RING}`}
                  {...(c.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  <small>{c.label}</small>
                  <b>{c.value}</b>
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                    <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="hm-shell">
          <p className="ct-also">
            Want to see what you’d get first?{' '}
            <Link to="/work" className={`hm-link ${FOCUS_RING}`}>
              See our work
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
