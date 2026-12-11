'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { ToolIcon } from '@/components/toolIcons'
import { CtaButton } from '@/components/home/CtaButton'
import { FOCUS_RING } from '@/lib/focus'
import '@/components/home/home.css'

type Tool = {
  name: string
  icon: ReactNode
  url: string
  note?: string
}

type StackCategory = {
  title: string
  tools: Tool[]
}

const STACK: StackCategory[] = [
  {
    title: 'Design',
    tools: [
      {
        name: 'Figma',
        url: 'https://figma.com',
        icon: <ToolIcon id="figma" />,
        note: 'Where layouts, components, and client reviews all live before a line of code.',
      },
    ],
  },
  {
    title: 'Development',
    tools: [
      {
        name: 'HTML',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
        icon: <ToolIcon id="html" />,
        note: 'Semantic structure first — every page starts here.',
      },
      {
        name: 'CSS',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
        icon: <ToolIcon id="css" />,
        note: 'Layout, typography, and motion foundations without fighting the cascade.',
      },
      {
        name: 'TypeScript',
        url: 'https://www.typescriptlang.org',
        icon: <ToolIcon id="typescript" />,
        note: 'Typed JavaScript for safer components, APIs, and long-lived codebases.',
      },
      {
        name: 'React',
        url: 'https://react.dev',
        icon: <ToolIcon id="react" />,
        note: 'Component model we reach for on product UIs and custom storefronts.',
      },
      {
        name: 'Next.js',
        url: 'https://nextjs.org',
        icon: <ToolIcon id="nextjs" />,
        note: 'App Router, SSR, and routing when the product needs more than a SPA.',
      },
      {
        name: 'Tailwind CSS',
        url: 'https://tailwindcss.com',
        icon: <ToolIcon id="tailwind" />,
        note: 'Utility-first styling that keeps marketing and product surfaces consistent.',
      },
      {
        name: 'Framer',
        url: 'https://www.framer.com',
        icon: <ToolIcon id="framer" />,
        note: 'Prototypes and motion explorations before we commit to production code.',
      },
      {
        name: 'Shopify',
        url: 'https://shopify.dev',
        icon: <ToolIcon id="shopify" />,
        note: 'Storefront API and commerce tooling for headless and custom builds.',
      },
    ],
  },
  {
    title: 'Animation',
    tools: [
      {
        name: 'GSAP',
        url: 'https://gsap.com',
        icon: <ToolIcon id="gsap" />,
        note: 'Timeline-driven motion for scroll scenes and interaction sequences.',
      },
      {
        name: 'Three.js',
        url: 'https://threejs.org',
        icon: <ToolIcon id="threejs" />,
        note: 'WebGL scenes and 3D product moments when flat UI isn\'t enough.',
      },
    ],
  },
  {
    title: 'Artificial Intelligence',
    tools: [
      {
        name: 'Claude',
        url: 'https://claude.ai',
        icon: <ToolIcon id="claude" />,
        note: 'Drafting, debugging, and accelerating the boring parts of shipping.',
      },
      {
        name: 'Gemini',
        url: 'https://gemini.google.com',
        icon: <ToolIcon id="gemini" />,
        note: 'Research, multimodal checks, and a second opinion in the workflow.',
      },
      {
        name: 'Zapier',
        url: 'https://zapier.com',
        icon: <ToolIcon id="zapier" />,
        note: 'Quick integrations between SaaS tools without standing up a service.',
      },
      {
        name: 'n8n',
        url: 'https://n8n.io',
        icon: <ToolIcon id="n8n" />,
        note: 'Self-hosted workflows when automation needs to stay under our control.',
      },
    ],
  },
  {
    title: 'Project & Ops',
    tools: [
      {
        name: 'ClickUp',
        url: 'https://clickup.com',
        icon: <ToolIcon id="clickup" />,
        note: 'Tasks, timelines, and handoffs in one place for the team and the client.',
      },
      {
        name: 'Google Workspace',
        url: 'https://workspace.google.com',
        icon: <ToolIcon id="google" />,
        note: 'Docs, drive, and mail for day-to-day collaboration.',
      },
      {
        name: 'Vercel',
        url: 'https://vercel.com',
        icon: <ToolIcon id="vercel" />,
        note: 'Preview deploys and production hosting for frontends we ship.',
      },
    ],
  },
]

/** Icons drawn in white need a dark tile to be visible. */
const DARK_ICONS = new Set(['Three.js', 'Vercel'])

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

function Category({ c, n }: { c: StackCategory; n: number }) {
  const [ref, on] = useInView<HTMLElement>()
  const id = `stack-${c.title.toLowerCase().replace(/[^a-z]+/g, '-')}`
  return (
    <section ref={ref} className="ts-cat" data-on={on} aria-labelledby={id}>
      <div className="ts-cat-head">
        <span className="ts-cat-num">{String(n + 1).padStart(2, '0')}</span>
        <h2 id={id} className="ts-cat-title">
          {c.title}
        </h2>
        <p className="ts-cat-count">
          {c.tools.length} {c.tools.length === 1 ? 'tool' : 'tools'}
        </p>
      </div>
      <ul className="ts-tools">
        {c.tools.map((t, i) => (
          <li key={t.name} style={{ '--i': i } as CSSProperties}>
            <a href={t.url} target="_blank" rel="noopener noreferrer" className={`ts-tool ${FOCUS_RING}`}>
              <span className="ts-tool-icon" data-dark={DARK_ICONS.has(t.name) || undefined} aria-hidden>
                {t.icon}
              </span>
              <span className="ts-tool-name">{t.name}</span>
              {t.note ? <span className="ts-tool-note">{t.note}</span> : null}
              <svg className="ts-tool-go" viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function ToolStack() {
  const total = STACK.reduce((n, c) => n + c.tools.length, 0)
  return (
    <div className="hm ts">
      <section className="ts-hero" aria-labelledby="tool-stack-heading">
        <div className="hm-shell">
          <p className="hm-kicker tm-in">Tool stack</p>
          <h1 id="tool-stack-heading" className="ts-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
            The tools behind <span className="hm-mark">what we build.</span>
          </h1>
          <p className="hm-lede tm-in mt-6" style={{ '--d': '0.16s' } as CSSProperties}>
            {total} tools we actually use on client work, from the first design to the store going live. Not every
            logo on the internet.
          </p>
        </div>
      </section>

      <div className="hm-shell ts-list">
        {STACK.map((c, i) => (
          <Category key={c.title} c={c} n={i} />
        ))}
      </div>

      <section className="hm-section" aria-labelledby="ts-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Your project</p>
              <h2 id="ts-cta" className="tm-cta-title">
                Right tools, put together for your store.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue">
                Grow your business
              </CtaButton>
              <Link to="/services" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See our services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
