import { memo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bot, Plug, ShieldCheck } from 'lucide-react'

import { OptimizedImage } from '@/components/OptimizedImage'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { ResponsivePicture } from '@/types/images'

import plaamShot from '@/assets/case-studies/plaam/2.webp?responsive'
import plaamShot2 from '@/assets/case-studies/plaam/4.webp?responsive'
import lavviShot from '@/assets/project-images/lavvi.webp?responsive'
import ddenShot from '@/assets/project-images/dden.webp?responsive'
import mnrdcShot from '@/assets/project-images/mnrdc.webp?responsive'
import siriShot from '@/assets/hero/siri-store.webp?responsive'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import ddenLogo from '@/assets/clients/dden.webp'
import siriLogo from '@/assets/clients/siri.webp'
import mark from '@/assets/siliconscale-mark-white.svg'

import { CtaButton } from './CtaButton'
import './home.css'

/* ------------------------------------------------------------------ data */

const CLIENTS = [
  { name: 'Plaam', what: 'Craft & jewellery store', logo: plaamLogo },
  { name: 'Lavvi', what: 'Craft & jewellery store', logo: lavviLogo },
  { name: 'Siri Bridal Bangles', what: 'Bridal bangles store', logo: siriLogo },
  { name: 'DDEN', what: 'Platform for fashion designers', logo: ddenLogo },
] as const

type WorkItem = {
  name: string
  kind: string
  tags: string[]
  stats?: { value: string; label: string }[]
  note?: string
  shot?: ResponsivePicture
  video?: { src: string; poster: string }
  to?: string
  href?: string
}

const WORK: WorkItem[] = [
  {
    name: 'Plaam',
    kind: 'Headless Shopify store for jewellery-making materials',
    tags: ['E-commerce', 'Headless Shopify'],
    stats: [
      { value: '₹12.8L+', label: 'sales since May 2026' },
      { value: '16.96%', label: 'conversion rate' },
    ],
    shot: plaamShot,
    to: '/work/plaam',
  },
  {
    name: 'Lavvi',
    kind: 'Headless Shopify store for handmade craft materials',
    tags: ['E-commerce', 'Headless Shopify'],
    stats: [
      { value: '₹5.3L+', label: 'sales since Aug 2026' },
      { value: '13.99%', label: 'conversion rate' },
    ],
    shot: lavviShot,
    href: 'https://www.lavvistore.com/',
  },
  {
    name: 'Siri Bridal Bangles',
    kind: 'Bridal bangles store, handcrafted in Kakinada',
    tags: ['E-commerce', 'Mobile first'],
    href: 'https://www.siribridalbangles.in/',
    video: { src: '/videos/siri-bridal-bangles.mp4', poster: '/videos/siri-bridal-bangles-poster.jpg' },
  },
  {
    name: 'DDEN',
    kind: 'Where fashion designers show work and get hired',
    tags: ['Platform', 'Three portals'],
    shot: ddenShot,
    to: '/work/dden',
  },
]

type Service = {
  title: string
  body: string
  chips: string[]
  thumbs: ReactNode
}

const Thumb = ({ src }: { src: ResponsivePicture }) => (
  <span>
    <OptimizedImage src={src} alt="" fill loading="lazy" decoding="async" sizes="88px" />
  </span>
)
const IconThumb = ({ children, blue }: { children: ReactNode; blue?: boolean }) => (
  <span style={{ background: blue ? '#8FABD4' : '#12161D', display: 'grid', placeItems: 'center', color: blue ? '#07090C' : '#F2F4F7' }}>
    <span style={{ transform: 'skewX(14deg)', display: 'grid' }}>{children}</span>
  </span>
)

const SERVICES: Service[] = [
  {
    title: 'Headless Shopify stores',
    body: "Custom storefronts on Shopify's checkout and inventory, designed around your brand instead of a theme. Fast on phones, simple for your team to run.",
    chips: ['Storefront design', 'React frontends', 'Shopify checkout', 'Collections & search', 'Speed & SEO', 'Analytics'],
    thumbs: (<><Thumb src={plaamShot} /><Thumb src={lavviShot} /></>),
  },
  {
    title: 'Custom platforms & web apps',
    body: 'Booking systems, marketplaces, admin panels and customer portals that replace the spreadsheets and WhatsApp threads your team has outgrown.',
    chips: ['Booking & marketplaces', 'Admin panels', 'Payments', 'Customer portals', 'Reports'],
    thumbs: (<><Thumb src={ddenShot} /><Thumb src={mnrdcShot} /></>),
  },
  {
    title: 'Agentic systems & automation',
    body: 'AI agents that do real work: answering customers, qualifying leads, moving orders along and handling the repetitive admin in between.',
    chips: ['Customer reply agents', 'Lead qualification', 'Order workflows', 'CRM automation'],
    thumbs: (<><IconThumb blue><Bot size={18} /></IconThumb><IconThumb><Plug size={16} /></IconThumb></>),
  },
  {
    title: 'Integrations & care',
    body: "We connect the tools you already pay for, then look after the site once it's live so nothing breaks quietly while you run the business.",
    chips: ['CRM & payments', 'APIs & webhooks', 'Hosting & backups', 'Monthly improvements'],
    thumbs: (<><IconThumb><Plug size={16} /></IconThumb><IconThumb blue><ShieldCheck size={17} /></IconThumb></>),
  },
]

/** Maintenance plans. Prices are placeholders until confirmed by the founder. */
const PLANS = [
  {
    id: 'care',
    name: 'Care',
    line: 'Keep it running, secure and backed up.',
    best: 'Stores that just need to stay fast and safe after launch.',
    price: '₹2,999',
    items: ['Hosting, uptime checks and daily backups', 'Security and dependency updates', 'Up to 2 small content edits a month'],
  },
  {
    id: 'growth',
    name: 'Growth',
    line: 'Keep it running and keep it improving.',
    best: 'Live stores adding products, offers and pages every month.',
    price: '₹6,999',
    items: ['Everything in Care', '8 hours of changes every month', 'Speed and SEO upkeep', 'Monthly sales and traffic report'],
    featured: true,
  },
  {
    id: 'partner',
    name: 'Partner',
    line: 'A dev team on retainer.',
    best: 'Businesses where the site is the business.',
    price: '₹14,999',
    items: ['Everything in Growth', 'About 20 hours a month for new features', 'Priority fixes', 'Quarterly roadmap with the founders'],
  },
] as const

const QUOTES = [
  { quote: 'Fast iterations, thoughtful design decisions, and a final build we’re genuinely proud to share.', name: 'Prathysha', role: 'Founder, Plaam' },
  { quote: 'SiliconScale delivered a polished experience with strong performance and clear communication throughout.', name: 'Sriram', role: 'CEO, DDEN' },
  { quote: 'Great attention to detail and a smooth process end to end. The result feels modern and reliable.', name: 'Pranav Rathi', role: 'Web & Digital Media Associate, MNRDC' },
] as const

/* -------------------------------------------------------------- sections */

function SectionHead({
  kicker,
  title,
  count,
  aside,
  id,
}: {
  kicker: string
  title: ReactNode
  count?: string
  aside?: ReactNode
  id: string
}) {
  return (
    <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="hm-kicker">{kicker}</p>
        <h2 id={id} className="hm-h2 mt-5">
          {title}
          {count ? <sup className="hm-count ml-2 align-super">{count}</sup> : null}
        </h2>
      </div>
      {aside ? <div className="md:max-w-[22rem] md:pb-2">{aside}</div> : null}
    </div>
  )
}

const CAPABILITIES = [
  'Headless Shopify stores',
  'AI sales agents',
  'WhatsApp ordering',
  'Custom platforms',
  'UPI and payments',
  'CRM automation',
  'Admin dashboards',
  'Integrations',
] as const

/** What we build, on a slow slanted ticker. Pauses on hover; static for reduced motion. */
function Capabilities() {
  const row = (hidden: boolean) => (
    <ul className="hm-ticker-row" aria-hidden={hidden || undefined}>
      {CAPABILITIES.map((c) => (
        <li key={c}>
          <span className="hm-ticker-tile" aria-hidden />
          {c}
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-label="What we build" className="hm-ticker">
      <div className="hm-ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  )
}

/** Brands we've built for: one quiet line, not a logo wall. */
function BuiltFor() {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3 md:mb-10">
      <span className="text-xs" style={{ color: '#6B7583' }}>Built for</span>
      {CLIENTS.map((c) => (
        <span key={c.name} className="inline-flex items-center gap-2 text-sm font-semibold tracking-[-0.01em]">
          <img src={c.logo} alt="" width={24} height={24} loading="lazy" decoding="async" className="h-6 w-6 rounded-md object-cover" />
          {c.name}
        </span>
      ))}
    </div>
  )
}

function WorkMedia({ item }: { item: WorkItem }) {
  if (item.video) {
    return (
      <div className="hm-work-media" style={{ background: '#0B1220', display: 'grid', placeItems: 'center' }}>
        <video
          src={item.video.src}
          poster={item.video.poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-label={`Screen recording of the ${item.name} store`}
          style={{ height: '88%', aspectRatio: '9 / 16', borderRadius: 16, objectFit: 'cover', boxShadow: '0 0 0 1px #23272E' }}
        />
      </div>
    )
  }
  return (
    <div className="hm-work-media">
      {item.shot ? (
        <OptimizedImage
          src={item.shot}
          alt={`${item.name} website`}
          fill
          loading="lazy"
          decoding="async"
          sizes="(max-width: 899px) 100vw, 45vw"
        />
      ) : null}
    </div>
  )
}

function WorkCard({ item }: { item: WorkItem }) {
  const body = (
    <>
      <WorkMedia item={item} />
      <div className="hm-work-body">
        <div className="min-w-0">
          <h3 className="hm-h3">{item.name}</h3>
          <p className="mt-1 text-sm" style={{ color: '#4B5563' }}>{item.kind}</p>
          {item.stats ? (
            <div className="hm-work-stats">
              {item.stats.map((s) => (
                <div key={s.label}>
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {item.note ? <span className="hm-chip" style={{ background: '#8FABD4' }}>{item.note}</span> : null}
            {item.tags.map((t) => (
              <span key={t} className="hm-chip">{t}</span>
            ))}
          </div>
        </div>
        {item.to || item.href ? (
          <span className="hm-go" aria-hidden>
            <ArrowUpRight size={20} />
          </span>
        ) : null}
      </div>
    </>
  )
  const track = () => trackEvent('project_click', { project_name: item.name, surface: 'home' })
  if (item.to)
    return (
      <Link to={item.to} onClick={track} className={`hm-work-card hm-card ${FOCUS_RING}`} aria-label={`${item.name} case study`}>
        {body}
      </Link>
    )
  if (item.href)
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={track} className={`hm-work-card hm-card ${FOCUS_RING}`} aria-label={`${item.name}, opens the live store`}>
        {body}
      </a>
    )
  return <article className="hm-work-card hm-card">{body}</article>
}

function Work() {
  return (
    <section id="work" aria-labelledby="hm-work" className="hm-section">
      <div className="hm-shell">
        <SectionHead
          id="hm-work"
          kicker="Selected work"
          title="Stores that are open for business."
          aside={
            <div className="flex flex-col items-start gap-4">
              <p className="hm-lede !text-[0.95rem]">Real orders on real stores. Every number below comes from the store's own Shopify analytics.</p>
              <Link to="/work" className={`hm-link ${FOCUS_RING}`}>View all work</Link>
            </div>
          }
        />
        <BuiltFor />
        <div className="hm-work">
          {WORK.map((w) => (
            <WorkCard key={w.name} item={w} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Services() {
  const [open, setOpen] = useState(0)
  return (
    <section aria-labelledby="hm-services" className="px-3 pt-4 sm:px-5 lg:px-6">
      <div className="hm-dark mx-auto max-w-[90rem] py-14 lg:py-24">
        <div className="hm-shell">
          <p className="hm-kicker">What we do</p>
          <h2 id="hm-services" className="hm-h2 mb-10 mt-5 lg:mb-14">
            Services.<sup className="hm-count ml-2 align-super" style={{ color: '#A9B4C2' }}>(4)</sup>
          </h2>
          <div>
            {SERVICES.map((s, i) => {
              const isOpen = open === i
              const panelId = `hm-svc-${i}`
              return (
                <div key={s.title} className="hm-svc-row" data-open={isOpen}>
                  <button
                    type="button"
                    className={`hm-svc-head ${FOCUS_RING}`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    onMouseEnter={(e) => {
                      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) setOpen(i)
                      void e
                    }}
                  >
                    <span className="hm-svc-num">(00{i + 1})</span>
                    <span className="hm-svc-thumbs" aria-hidden>{s.thumbs}</span>
                    <span className="hm-svc-title">{s.title}</span>
                    <span className="hm-svc-plus" aria-hidden />
                  </button>
                  <div id={panelId} className="hm-svc-body" role="region" aria-label={s.title}>
                    <div>
                      <div className="hm-svc-inner">
                        <p className="text-[0.95rem] leading-7" style={{ color: '#A9B4C2' }}>{s.body}</p>
                        <div>
                          <p className="mb-3 text-xs" style={{ color: '#A9B4C2' }}>Includes</p>
                          <div className="flex flex-wrap gap-2">
                            {s.chips.map((c) => (
                              <span key={c} className="hm-chip">{c}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm" style={{ color: '#A9B4C2' }}>Not sure which one you need? Tell us the problem and we'll suggest the build.</p>
            <Link to="/services" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>All services</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function MiniBrowser({ url, shot }: { url: string; shot: ResponsivePicture }) {
  return (
    <div className="hm-browser">
      <div className="hm-browser-bar"><i /><i /><i /><em>{url}</em></div>
      <div className="relative aspect-[4/5] overflow-hidden">
        <OptimizedImage src={shot} alt="" fill loading="lazy" decoding="async" sizes="160px" style={{ objectFit: 'cover', objectPosition: 'top center' }} />
      </div>
    </div>
  )
}

function WhyUs() {
  return (
    <section aria-labelledby="hm-why" className="hm-section">
      <div className="hm-shell">
        <SectionHead
          id="hm-why"
          kicker="Why SiliconScale"
          title={<>The shorter way to a store <span className="hm-mark">that sells.</span></>}
          aside={<p className="hm-lede !text-[0.95rem]">Small senior team, one owner per project, and numbers you can check on a live store.</p>}
        />
        <div className="hm-bento">
          <div className="hm-b-a hm-dark flex flex-col justify-between gap-10">
            <img src={mark} alt="" width={36} height={36} className="h-9 w-9" />
            <ol className="grid gap-0 text-sm" style={{ color: '#A9B4C2' }}>
              {['Design', 'Build', 'Launch', 'Care'].map((s, i) => (
                <li key={s} className="flex gap-4 border-t py-3" style={{ borderColor: '#23272E' }}>
                  <span className="tabular-nums">0{i + 1}</span>
                  <span style={{ color: '#F2F4F7' }}>{s}</span>
                </li>
              ))}
            </ol>
            <div>
              <h3 className="hm-h3" style={{ color: '#F2F4F7' }}>One team, start to finish.</h3>
              <p className="mt-2 text-sm leading-6" style={{ color: '#A9B4C2' }}>
                The people who design your store are the ones who build it, launch it and look after it.
              </p>
            </div>
          </div>

          <div className="hm-b-b hm-card flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <h3 className="hm-h3">Live stores, not mockups</h3>
              <Link to="/work" className={`hm-link shrink-0 !text-xs ${FOCUS_RING}`}>All projects</Link>
            </div>
            <div className="mt-6 grid grid-cols-3 items-end gap-2.5 sm:gap-3">
              <MiniBrowser url="plaam.in" shot={plaamShot2} />
              <div className="-translate-y-3"><MiniBrowser url="lavvistore.com" shot={lavviShot} /></div>
              <MiniBrowser url="siri" shot={siriShot} />
            </div>
          </div>

          <div className="hm-b-c hm-card flex flex-col justify-between gap-8">
            <p className="hm-tag">Plaam, May to Dec 2026</p>
            <div>
              <p className="text-[3.4rem] font-semibold leading-none tracking-[-0.06em]">16.96%</p>
              <p className="mt-3 text-sm leading-6" style={{ color: '#4B5563' }}>
                of visitors placed an order. Most online stores convert 1–3%.
              </p>
            </div>
          </div>

          <div className="hm-b-d hm-card flex flex-col justify-between gap-8">
            <p className="hm-tag">Credentials</p>
            <div>
              <h3 className="hm-h3">Registered and accountable.</h3>
              <ul className="mt-4 grid gap-2.5" style={{ color: '#0B1220' }}>
                <li className="hm-check">Shopify Partner</li>
                <li className="hm-check">MSME (Udyam) registered business</li>
                <li className="hm-check">Based in Nellore, building for clients across India</li>
              </ul>
            </div>
          </div>

          <div className="hm-b-e flex flex-col justify-between gap-8" style={{ background: '#8FABD4', color: '#07090C' }}>
            <p className="text-xs font-medium" style={{ color: '#1C2B44' }}>How we work with you</p>
            <div>
              <h3 className="hm-h3">Focus on the business. We'll handle the web.</h3>
              <ul className="mt-4 grid gap-2.5">
                <li className="hm-check">You talk to the people building it</li>
                <li className="hm-check">A working preview every week</li>
                <li className="hm-check">Support after launch</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Dots({ n }: { n: number }) {
  return (
    <span className="hm-dots" aria-hidden>
      {[0, 1, 2].map((i) => (
        <i key={i} data-on={i < n} />
      ))}
    </span>
  )
}

function Process() {
  return (
    <section aria-labelledby="hm-process" className="hm-section !pt-0">
      <div className="hm-shell">
        <SectionHead
          id="hm-process"
          kicker="Process"
          title="From brief to live store in weeks, not months."
          aside={
            <div className="flex flex-col items-start gap-5">
              <p className="hm-lede !text-[0.95rem]">Clear scope, a preview you can click every week, and a launch date we plan around.</p>
              <CtaButton to="/contact" onClick={() => trackEvent('cta_click', { location: 'home_process' })}>
                Start your business
              </CtaButton>
            </div>
          }
        />
        <ol className="hm-steps">
          <li className="hm-step hm-card">
            <p className="flex items-center justify-between text-xs" style={{ color: '#6B7583' }}>
              <span>Step</span>
              <span className="font-semibold" style={{ color: '#0B1220' }}>01<Dots n={1} /></span>
            </p>
            <h3 className="hm-h3 mt-6">Discover and scope</h3>
            <p className="mt-2 text-sm leading-6" style={{ color: '#4B5563' }}>We learn how you sell today, agree on what we're building, and fix the timeline.</p>
            <div className="hm-step-visual" aria-hidden>
              <div className="absolute inset-4 rounded-xl bg-white p-4 shadow-[0_0_0_1px_#D9DFE7]">
                <p className="text-[11px] font-semibold">Scope: new store</p>
                <ul className="mt-3 grid gap-2 text-[10px]" style={{ color: '#4B5563' }}>
                  {['Catalogue and collections', 'COD and UPI checkout', 'WhatsApp order alerts', 'Launch date agreed'].map((t, i) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="grid h-3.5 w-3.5 place-items-center rounded-[3px]" style={{ background: i < 3 ? '#0B1220' : '#D9DFE7', transform: 'skewX(-14deg)' }} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
          <li className="hm-step hm-card">
            <p className="flex items-center justify-between text-xs" style={{ color: '#6B7583' }}>
              <span>Step</span>
              <span className="font-semibold" style={{ color: '#0B1220' }}>02<Dots n={2} /></span>
            </p>
            <h3 className="hm-h3 mt-6">Design and build</h3>
            <p className="mt-2 text-sm leading-6" style={{ color: '#4B5563' }}>You see real screens early and a working store every week, not a big reveal at the end.</p>
            <div className="hm-step-visual" aria-hidden>
              <div className="absolute inset-x-6 top-5 bottom-0">
                <div className="hm-browser h-full">
                  <div className="hm-browser-bar"><i /><i /><i /><em>preview.plaam.in</em></div>
                  <div className="relative h-full">
                    <OptimizedImage src={plaamShot} alt="" fill loading="lazy" decoding="async" sizes="320px" style={{ objectFit: 'cover', objectPosition: 'top center' }} />
                  </div>
                </div>
              </div>
            </div>
          </li>
          <li className="hm-step hm-card">
            <p className="flex items-center justify-between text-xs" style={{ color: '#6B7583' }}>
              <span>Step</span>
              <span className="font-semibold" style={{ color: '#0B1220' }}>03<Dots n={3} /></span>
            </p>
            <h3 className="hm-h3 mt-6">Launch and care</h3>
            <p className="mt-2 text-sm leading-6" style={{ color: '#4B5563' }}>We ship, watch the first orders come in, and stay on to keep improving.</p>
            <div className="hm-step-visual" style={{ background: '#8FABD4' }} aria-hidden>
              <div
                className="absolute left-1/2 top-1/2 w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-3.5 shadow-[0_24px_40px_-24px_rgba(11,18,32,0.6)]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white" style={{ background: '#0B1220', transform: 'skewX(-14deg)' }}>
                    <span style={{ transform: 'skewX(14deg)' }}>₹</span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold">New order #1001</p>
                    <p className="truncate text-[10px]" style={{ color: '#6B7583' }}>Paid via UPI, ships tomorrow</p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}

function Plans() {
  return (
    <section aria-labelledby="hm-plans" className="hm-section !pt-0">
      <div className="hm-shell">
        <div className="mx-auto mb-10 max-w-[44rem] text-center md:mb-14">
          <p className="hm-kicker justify-center">After launch</p>
          <h2 id="hm-plans" className="hm-h2 mt-5">
            Care plans that keep your store <span className="hm-mark">selling.</span>
          </h2>
          <p className="hm-lede mx-auto mt-5">
            Pick a plan once your site is live, or ask us to take over one you already have.
          </p>
        </div>
        <div className="hm-plans">
          {PLANS.map((p) => {
            const featured = 'featured' in p && p.featured
            return (
              <div key={p.id} className={`hm-plan ${featured ? 'hm-dark' : 'hm-card'}`}>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold tracking-[-0.02em]">{p.name}</h3>
                  {featured ? <span className="hm-chip !min-h-6 !text-[0.7rem]" style={{ background: '#8FABD4', color: '#07090C' }}>Recommended</span> : null}
                </div>
                <p className="mt-1 text-sm" style={{ color: featured ? '#A9B4C2' : '#4B5563' }}>{p.line}</p>
                <p className="mt-6">
                  <span className="text-sm" style={{ color: featured ? '#A9B4C2' : '#6B7583' }}>from </span>
                  <span className="hm-price">{p.price}</span>
                  <span className="text-sm" style={{ color: featured ? '#A9B4C2' : '#6B7583' }}>/month</span>
                </p>
                <p className="mt-3 text-xs leading-5" style={{ color: featured ? '#A9B4C2' : '#6B7583' }}>Best for: {p.best}</p>
                <ul className="flex-1">
                  {p.items.map((it) => (
                    <li key={it} className="hm-check" style={{ color: featured ? '#F2F4F7' : '#0B1220' }}>{it}</li>
                  ))}
                </ul>
                <Link
                  to={`/contact?plan=${p.id}`}
                  onClick={() => trackEvent('cta_click', { location: `plan_${p.id}` })}
                  className={`hm-btn mt-8 w-full ${featured ? 'hm-btn--blue' : 'hm-btn--ghost'} ${FOCUS_RING}`}
                >
                  Choose {p.name}
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()
}

function Voices() {
  return (
    <section aria-labelledby="hm-voices" className="hm-section !pt-0">
      <div className="hm-shell">
        <SectionHead id="hm-voices" kicker="Clients" title="In their words." />
        <ul className="hm-quotes">
          {QUOTES.map((q) => (
            <li key={q.name} className="hm-quote hm-card">
              <blockquote>“{q.quote}”</blockquote>
              <div className="flex items-center gap-3">
                <span className="hm-avatar" aria-hidden><span>{initials(q.name)}</span></span>
                <div>
                  <p className="text-sm font-semibold">{q.name}</p>
                  <p className="text-xs" style={{ color: '#6B7583' }}>{q.role}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section aria-labelledby="hm-contact" className="px-3 pb-3 sm:px-5 sm:pb-5 lg:px-6 lg:pb-6">
      <div className="hm-dark relative mx-auto max-w-[90rem] overflow-hidden py-16 lg:py-28">
        {/* The mark's accent tile, oversized, bleeding off the corner. */}
        <span
          aria-hidden
          className="absolute -bottom-20 -right-24 h-44 w-44 rounded-[28px] opacity-90 sm:-right-16 sm:h-60 sm:w-60 lg:-bottom-32 lg:right-10 lg:h-[26rem] lg:w-[26rem] lg:rounded-[40px]"
          style={{ background: '#8FABD4', transform: 'skewX(-14deg)' }}
        />
        <div className="hm-shell relative pb-16 sm:pb-0">
          <p className="hm-kicker">Let’s talk</p>
          <h2 id="hm-contact" className="hm-display mt-6 max-w-[14ch]" style={{ fontSize: 'clamp(2.6rem, 8vw, 6rem)' }}>
            Have a store to build?
          </h2>
          <p className="mt-6 max-w-[30rem] text-base leading-7" style={{ color: '#A9B4C2' }}>
            Tell us what you sell and where it's stuck. We'll reply with how we'd build it, a timeline and a price.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'home_contact' })}>
              Start your business
            </CtaButton>
            <a href="mailto:contact@siliconscale.dev" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
              contact@siliconscale.dev
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function HomeSectionsComponent() {
  return (
    <div className="hm">
      <Capabilities />
      <Services />
      <Work />
      <WhyUs />
      <Process />
      <Plans />
      <Voices />
      <Contact />
    </div>
  )
}

export const HomeSections = memo(HomeSectionsComponent)
