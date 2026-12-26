import { memo, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

import { OptimizedImage } from '@/components/OptimizedImage'
import { LazyVideo } from '@/components/ui/LazyVideo'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { ResponsivePicture } from '@/types/images'

import plaamShot from '@/assets/case-studies/plaam/2.webp?responsive'
import lavviShot from '@/assets/project-images/lavvi.webp?responsive'
import plaamLogo from '@/assets/clients/plaam.webp'
import lavviLogo from '@/assets/clients/lavvi.webp'
import siriLogo from '@/assets/clients/siri.webp'
import workmitraLogo from '@/assets/clients/workmitra.webp'
import workmitraShot from '@/assets/project-images/workmitra.webp?responsive'
import medfarerShot from '@/assets/project-images/medfarer-card.webp?responsive'

import { CtaButton } from './CtaButton'
import { HomeBento } from './HomeBento'
import { HomeServices } from './HomeServices'
import { HomeContact } from './HomeContact'
import { HomeProcess } from './HomeProcess'
import { HomeNumbers } from './HomeNumbers'
import { AgentDemo } from './AgentDemo'
import { Voices } from './Voices'
import { HomeGuides } from './HomeGuides'
import './home.css'
import { Money } from '@/context/CurrencyContext'
import { CurrencyNote } from '@/components/CurrencyControls'
import { Marked } from '@/i18n/Marked'

/* ------------------------------------------------------------------ data */

const CLIENTS = [
  { name: 'Plaam', what: 'Craft & jewellery store', logo: plaamLogo },
  { name: 'Lavvi', what: 'Craft & jewellery store', logo: lavviLogo },
  { name: 'Siri Bridal Bangles', what: 'Bridal bangles store', logo: siriLogo },
  { name: 'WorkMitra', what: 'Home services platform', logo: workmitraLogo },
] as const

type WorkItem = {
  featured?: boolean
  name: string
  kind: string
  tags: string[]
  stats?: { value: string; label: string }[]
  note?: string
  shot?: ResponsivePicture
  video?: { src: string; poster: string }
  to?: string
  href?: string
  /** Our own product, not a client's. Keep it out of CLIENTS. */
  own?: boolean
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
    featured: true,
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
    name: 'WorkMitra',
    kind: 'Home services you can book in minutes, in Kakinada',
    tags: ['Platform', 'Bookings & payments'],
    stats: [{ value: '100+', label: 'customers every day' }],
    shot: workmitraShot,
    href: 'https://www.workmitra.in/',
  },
  {
    name: 'MedFarer',
    kind: 'Treatment in India, with the whole trip priced before you book',
    tags: ['Platform', 'Brand to launch'],
    note: 'Our own product',
    shot: medfarerShot,
    href: 'https://medfarer.com',
    own: true,
  },
]

/** Maintenance plans (prices confirmed Dec 2026). */
const PLANS = [
  {
    id: 'care',
    name: 'Care',
    line: 'Keep it running, secure and backed up.',
    best: 'Stores that just need to stay fast and safe after launch.',
    price: '₹2,999',
    items: ['Hosting, uptime checks and daily backups', 'Security and app updates', 'Small content edits'],
  },
  {
    id: 'growth',
    name: 'Growth',
    line: 'Keep it running and keep it improving.',
    best: 'Live stores adding products, offers and pages every month.',
    price: '₹5,499',
    items: ['Everything in Care', 'New pages, offers and banners each month', 'Speed and SEO upkeep', 'Monthly sales and traffic report'],
    featured: true,
  },
  {
    id: 'partner',
    name: 'Partner',
    line: 'A dev team on call.',
    best: 'Businesses where the site is the business.',
    price: '₹7,499',
    items: ['Everything in Growth', 'New features every month', 'Priority fixes', 'Monthly call with the founders'],
  },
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
      <span className="text-xs" style={{ color: '#626c7a' }}>Built for</span>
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
        <LazyVideo
          src={item.video.src}
          poster={item.video.poster}
          label={`Screen recording of the ${item.name} store`}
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
                  <b><Money>{s.value}</Money></b>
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
      <Link to={item.to} onClick={track} className={`hm-work-card hm-card ${item.featured ? 'hm-work-card--wide' : ''} ${FOCUS_RING}`} aria-label={`${item.name} case study`}>
        {body}
      </Link>
    )
  if (item.href)
    return (
      <a href={item.href} target="_blank" rel={item.own ? 'noopener' : 'noopener noreferrer'} onClick={track} className={`hm-work-card hm-card ${FOCUS_RING}`} aria-label={item.own ? `${item.name}, opens the live site` : `${item.name}, opens the live store`}>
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

/* Plaam's own numbers: what the plan costs them against what the store sells. */
const PLAAM_PLAN = { cost: 2999, sales: 170000 } as const

function PlaamExample() {
  const share = (PLAAM_PLAN.cost / PLAAM_PLAN.sales) * 100
  return (
    <figure className="po">
      <figcaption className="po-who">
        <img src={plaamLogo} alt="" width={48} height={48} loading="lazy" />
        <span>
          <b>Plaam, on the Care plan</b>
          <small>Handmade jewellery-making materials, plaam.in</small>
        </span>
      </figcaption>
      <div className="po-bars">
        <div className="po-bar">
          <p>
            <span>Hosting and infrastructure</span>
            <b><Money>₹2,999</Money><small>/month</small></b>
          </p>
          <span className="po-track">
            <span className="po-fill po-fill--cost" style={{ '--w': `${share}%` } as CSSProperties} />
          </span>
        </div>
        <div className="po-bar">
          <p>
            <span>Sales the store brings in</span>
            <b><Money>₹1.7L+</Money><small>/month</small></b>
          </p>
          <span className="po-track">
            <span className="po-fill po-fill--sales" style={{ '--w': '100%' } as CSSProperties} />
          </span>
        </div>
      </div>
      <Link to="/work/plaam" className={`po-link ${FOCUS_RING}`}>
        See how Plaam’s store was built
        <ArrowUpRight size={14} aria-hidden />
      </Link>
    </figure>
  )
}

function Plans() {
  return (
    <section aria-labelledby="hm-plans" className="hm-section !pt-0">
      <div className="hm-shell">
        <div className="mx-auto mb-10 max-w-[44rem] text-center md:mb-14">
          <p className="hm-kicker justify-center">Store Ops</p>
          <h2 id="hm-plans" className="hm-h2 mt-5">
            <Marked>{'We keep it running. You keep [[selling.]]'}</Marked>
          </h2>
          <p className="hm-lede mx-auto mt-5">
            Pick a plan once your site is live, or ask us to take over one you already have.
          </p>
        </div>
        <PlaamExample />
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
                  <span className="hm-price"><Money>{p.price}</Money></span>
                  <span className="text-sm" style={{ color: featured ? '#A9B4C2' : '#626c7a' }}>/month</span>
                </p>
                <p className="mt-3 text-xs leading-5" style={{ color: featured ? '#A9B4C2' : '#626c7a' }}>Best for: {p.best}</p>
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
                  Ask about {p.name}
                </Link>
              </div>
            )
          })}
        </div>
        <CurrencyNote className="mt-6" />
      </div>
    </section>
  )
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()
}

function HomeSectionsComponent() {
  return (
    <div className="hm">
      <HomeBento />
      <Capabilities />
      <HomeServices />
      <AgentDemo />
      <Work />
      <HomeNumbers />
      <HomeProcess />
      <Plans />
      <Voices />
      <HomeGuides />
      <HomeContact />
    </div>
  )
}

export const HomeSections = memo(HomeSectionsComponent)
