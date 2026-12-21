'use client'
import { Marked } from '@/i18n/Marked'

import { useCallback, useRef, type CSSProperties, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { Github, Linkedin } from 'lucide-react'

import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import pavanCut from '@/assets/team/pavan.webp'
import maniCut from '@/assets/team/mani.webp'
import { CtaButton } from '@/components/home/CtaButton'
import '@/components/home/home.css'
import { Money } from '@/context/CurrencyContext'

/*
 * Team — founder-led, in the brand kit.
 * Each founder stands in front of a slanted tile from the logo and breaks out
 * of the card's top edge; the card tilts gently towards the pointer.
 */

type Person = {
  name: string
  role: string
  photo: string
  tone: 'blue' | 'ink'
  owns: string
  bio: string
  askAbout: string[]
  links: { href: string; label: string; Icon: typeof Linkedin }[]
}

const PEOPLE: Person[] = [
  {
    name: 'Pavan Sohith',
    role: 'Founder & CEO',
    photo: pavanCut,
    tone: 'blue',
    owns: 'Engineering, architecture and delivery',
    bio: "Pavan designs and builds the technical side of every project: headless Shopify storefronts, custom platforms and the AI agents that run on top of them. He's the person on your call about how it will work and when it ships.",
    askAbout: ['Headless Shopify', 'System architecture', 'AI agents', 'Integrations'],
    links: [
      { href: 'https://www.linkedin.com/in/pavansohith/', label: 'Pavan on LinkedIn', Icon: Linkedin },
      { href: 'https://github.com/pavansohith', label: 'Pavan on GitHub', Icon: Github },
    ],
  },
  {
    name: 'Mani Jhaneswar',
    role: 'Co-Founder',
    photo: maniCut,
    tone: 'ink',
    owns: 'Design, brand and product experience',
    bio: 'Mani leads creative direction and product design, turning brands into storefronts and interfaces that feel considered, from the first screen to the checkout.',
    askAbout: ['Brand & UI', 'Product design', 'UX flows', 'Design systems'],
    links: [],
  },
]

const PRINCIPLES = [
  { title: 'Founders on every project', body: 'No account managers or hand-offs. The people you meet are the people who build.' },
  { title: 'A working preview every week', body: 'You see real progress you can click, not status reports.' },
  { title: 'We stay after launch', body: 'Hosting, fixes and steady improvements, from the same two people.' },
] as const

const STACK = ['React', 'TypeScript', 'Shopify', 'Node.js', 'Prisma', 'Supabase', 'Razorpay', 'Claude'] as const

function PersonCard({ p, index }: { p: Person; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const raf = useRef(0)

  const onMove = useCallback((e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -6).toFixed(2) + 'deg')
      el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + 'deg')
      el.style.setProperty('--gx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%')
    })
  }, [])
  const onLeave = useCallback(() => {
    cancelAnimationFrame(raf.current)
    ref.current?.style.setProperty('--rx', '0deg')
    ref.current?.style.setProperty('--ry', '0deg')
  }, [])

  return (
    <article
      ref={ref}
      className="tm-card"
      data-tone={p.tone}
      style={{ '--d': `${0.15 + index * 0.15}s` } as CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="tm-portrait" aria-hidden>
        <span className="tm-tile tm-tile--big" />
        <span className="tm-tile tm-tile--small" />
        <img src={p.photo} alt={`${p.name}, ${p.role}`} width={900} height={1100} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
        <span className="tm-shine" />
      </div>
      <div className="tm-info">
        <p className="tm-role">
          <span>{p.role}</span>
          {p.owns}
        </p>
        <h2 className="tm-name">{p.name}</h2>
        <p className="tm-bio">{p.bio}</p>
        <div className="tm-ask">
          <p>Ask {p.name.split(' ')[0]} about</p>
          <ul>
            {p.askAbout.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        {p.links.length ? (
          <div className="tm-links">
            {p.links.map(({ href, label, Icon }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`tm-link ${FOCUS_RING}`}>
                <span>
                  <Icon size={17} strokeWidth={1.8} aria-hidden />
                </span>
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  )
}

export default function Team() {
  return (
    <div className="hm tm">
      {/* ------------------------------------------------------------ hero */}
      <section className="tm-hero" aria-labelledby="tm-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in" style={{ '--d': '0s' } as CSSProperties}>
            Team
          </p>
          <h1 id="tm-heading" className="tm-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            <Marked>{'The people building [[your store.]]'}</Marked>
          </h1>
          <p className="hm-lede tm-in mt-6" style={{ '--d': '0.16s' } as CSSProperties}>
            SiliconScale is founder-led. The two of us design, build and look after every project, so
            you always know exactly who is doing the work.
          </p>
        </div>
      </section>

      {/* -------------------------------------------------------- founders */}
      <section aria-label="Founders" className="tm-people">
        <div className="hm-shell">
          <div className="tm-grid">
            {PEOPLE.map((p, i) => (
              <PersonCard key={p.name} p={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- how we work */}
      <section aria-labelledby="tm-how" className="hm-section !pb-0">
        <div className="hm-shell">
          <div className="tm-how">
            <div>
              <p className="hm-kicker">How we work</p>
              <h2 id="tm-how" className="hm-h2 mt-5">
                Small on purpose.
              </h2>
              <p className="hm-lede mt-5 !text-[0.95rem]">
                Two founders, close to every project, and the full attention that comes with it.
              </p>
            </div>
            <ol className="tm-principles">
              {PRINCIPLES.map((pr, i) => (
                <li key={pr.title}>
                  <span className="tm-p-num">0{i + 1}</span>
                  <div>
                    <h3>{pr.title}</h3>
                    <p>{pr.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="tm-proof">
            <dl>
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
                <dd>5</dd>
              </div>
            </dl>
            <div className="tm-stack">
              <p>What we build with</p>
              <ul>
                {STACK.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section aria-labelledby="tm-cta" className="hm-section">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Work with us</p>
              <h2 id="tm-cta" className="tm-cta-title">
                Meet the team on a call, not in a sales funnel.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'team' })}>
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
