import { entityByName, entityThing } from "./entities.js"
import { SERVICE_PAGES } from "./service-pages.js"
import { getSiteUrl } from "./site.js"

/** Default Open Graph / Twitter share image (1200×630). */
export function defaultOgImage(siteUrl = getSiteUrl()): string {
  return `${siteUrl}/og/siliconscale.png`
}

export interface PageSeoMeta {
  /** Document title (may include brand). */
  title: string
  description: string
  /** Absolute canonical URL. */
  canonicalPath: string
  ogType?: "website" | "article"
  /** Absolute image URL; defaults to site OG image. */
  ogImage?: string
  /** When true, inject noindex,nofollow. */
  noindex?: boolean
  /** Extra JSON-LD graphs to inject (Organization, WebSite, BreadcrumbList, etc.). */
  jsonLd?: Record<string, unknown>[]
}

/** Static public routes — titles ≤60, descriptions ≤160. */
export const STATIC_ROUTE_SEO: Record<
  string,
  Omit<PageSeoMeta, "canonicalPath" | "ogImage"> & {
    path: string
    /** Share image for this page, as a path under the site (1200×630). */
    ogImagePath?: string
  }
> = {
  "/": {
    path: "/",
    title: "SiliconScale Tech | Headless Shopify, Platforms & AI Agents",
    description:
      "Commerce engineering studio and registered Shopify Partner in India. Headless Shopify stores, custom platforms and AI agents built to sell.",
    ogType: "website",
  },
  "/about": {
    path: "/about",
    title: "About SiliconScale Tech — Commerce Engineering Studio",
    description:
      "A registered Shopify Partner from Nellore, India. Founders work directly with the people building their stores, platforms and AI agents.",
    ogType: "website",
  },
  "/services": {
    path: "/services",
    title: "Shopify & Headless Commerce Development | SiliconScale",
    description:
      "Headless Shopify stores, Shopify builds, custom web platforms and WhatsApp AI agents for D2C brands in India and abroad. Our live stores convert 14–17%.",
    ogType: "website",
  },
  "/work": {
    path: "/work",
    title: "Shopify & Commerce Case Studies | SiliconScale",
    description:
      "Live stores and platforms we built: Plaam (₹12.8 lakh+ sold, about 17% of visitors buy), Lavvi, Siri Bridal Bangles and WorkMitra.",
    ogType: "website",
  },
  "/blog": {
    path: "/blog",
    title: "Blog: Shopify, Headless Commerce and AI Agents | SiliconScale",
    description:
      "Practical notes on systems, Shopify builds, and AI agents — written for operators who care how products actually ship.",
    ogType: "website",
  },
  "/contact": {
    path: "/contact",
    title: "Contact SiliconScale — Start a Shopify or Platform Project",
    description:
      "Tell us what you’re building. We’ll say honestly whether it’s a fit — and if it is, how we’d approach the work.",
    ogType: "website",
  },
  "/team": {
    path: "/team",
    title: "Pavan Sohith, Founder & CEO — SiliconScale Team",
    description:
      "Meet Pavan Sohith, Founder & CEO of SiliconScale Tech, and the team that designs, ships, and owns the systems your business runs on.",
    ogType: "website",
  },
  "/whatsapp-agent": {
    path: "/whatsapp-agent",
    title: "WhatsApp Ordering Agent: Live Demo | SiliconScale",
    description:
      "Chat with our WhatsApp ordering agent on a demo Shopify store: catalogue, photos, live stock, Razorpay payment and order status, in Telugu too.",
    ogType: "website",
    ogImagePath: "/og/whatsapp-agent.png",
  },
  "/pricing": {
    path: "/pricing",
    title: "Pricing: Headless Stores, ChatOrder and Store Ops | SiliconScale",
    description:
      "Every SiliconScale price on one page: a headless Shopify store from ₹35,000, ChatOrder WhatsApp ordering from ₹999 a month, Store Ops plans and custom software from ₹50,000.",
    ogType: "website",
  },
  "/tool-stack": {
    path: "/tool-stack",
    title: "Tool Stack: Shopify, React, Next.js and AI Tools | SiliconScale",
    description:
      "The technologies SiliconScale uses to design, build, and operate high-performance web products and commerce systems.",
    ogType: "website",
  },
  "/privacy": {
    path: "/privacy",
    title: "Privacy Policy — SiliconScale",
    description: "How SiliconScale collects, uses, and protects information when you use our website and services.",
    ogType: "website",
  },
  "/cookies": {
    path: "/cookies",
    title: "Cookie Policy — SiliconScale",
    description: "Which cookies siliconscale.dev uses, why, and how to change your choice. Analytics load only after you accept.",
    ogType: "website",
  },
  "/terms": {
    path: "/terms",
    title: "Terms of Service — SiliconScale",
    description: "Terms that govern use of the SiliconScale website and related services.",
    ogType: "website",
  },
}

for (const page of Object.values(SERVICE_PAGES)) {
  STATIC_ROUTE_SEO[`/services/${page.slug}`] = {
    path: `/services/${page.slug}`,
    title: page.title,
    description: page.description,
    ogType: "website",
  }
}

/** Lean SEO fields for case studies (edge-safe — no image imports). */
export const CASE_STUDY_SEO: Record<
  string,
  {
    title: string
    description: string
    headline?: string
    /** The business the work was built for, named in the Article schema. */
    client?: { name: string; url?: string }
  }
> = {
  plaam: {
    title: "Plaam: Headless Shopify Case Study | SiliconScale",
    description:
      "From WhatsApp orders to a headless Shopify storefront — PLAAM’s craft & jewellery catalog, built for how customers actually shop.",
    headline: "PLAAM — Craft & Jewellery Store",
    client: { name: "Plaam", url: "https://www.plaam.in/" },
  },
  medfarer: {
    title: "How MedFarer Was Designed: Name, Mark and Medical Travel Platform | SiliconScale",
    description:
      "MedFarer is our own product for patients travelling to India for treatment. How we chose its name, drew its mark and built an estimate that shows the whole bill.",
    headline: "How MedFarer was designed",
  },
  etcetera: {
    title: "How Etcetera Was Designed: Brand and Headless Shopify Store | SiliconScale",
    description:
      "Etcetera is our own concept store. How we chose its name, mark, colours and type, and built it as a headless Shopify store where every piece hangs from a brass rail.",
    headline: "How Etcetera was designed",
  },
  "micronano-rnd": {
    title: "Micro-Nano R&D Booking Platform Case Study | SiliconScale",
    description:
      "A solo-built booking, payment, and invoicing platform for Parul University’s Micro-Nano R&D Center — end to end.",
    headline: "Micro-Nano R&D Booking Platform",
    client: { name: "Micro-Nano R&D Center, Parul University" },
  },
}

export const CASE_STUDY_SLUGS = Object.keys(CASE_STUDY_SEO)

/** Stable lastmod for static marketing URLs (YYYY-MM-DD). Bump when content materially changes. */
export const STATIC_SITEMAP_LASTMOD = "2026-12-24"

/** Founder profile — keep in sync with src/components/Team.tsx and index.html. */
export const FOUNDER = {
  name: "Pavan Sohith",
  alternateName: ["Ratakonda Venkata Pavan Sohith", "R V Pavan Sohith"],
  jobTitle: "Founder & CEO",
  description:
    "Pavan Sohith is the Founder and CEO of SiliconScale Tech, a software agency in Nellore, India building custom software, headless Shopify stores and AI agents.",
  imagePath: "/team/pavan-sohith.webp",
  sameAs: ["https://www.linkedin.com/in/pavansohith/", "https://github.com/pavansohith"],
} as const

/** Co-founder profile — keep in sync with src/components/Team.tsx. */
export const CO_FOUNDER = {
  name: "Mani Jhaneswar",
  jobTitle: "Co-Founder",
  description:
    "Mani leads creative direction and product design, turning brands into storefronts and interfaces that feel considered, from the first screen to the checkout.",
} as const

export function coFounderId(siteUrl = getSiteUrl()): string {
  return `${siteUrl}/team#mani-jhaneswar`
}

export function coFounderPersonJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": coFounderId(siteUrl),
    name: CO_FOUNDER.name,
    jobTitle: CO_FOUNDER.jobTitle,
    description: CO_FOUNDER.description,
    url: `${siteUrl}/team`,
    worksFor: { "@id": organizationId(siteUrl) },
  }
}

export function founderId(siteUrl = getSiteUrl()): string {
  return `${siteUrl}/team#pavan-sohith`
}

export function organizationId(siteUrl = getSiteUrl()): string {
  return `${siteUrl}/#organization`
}

export function founderPersonJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": founderId(siteUrl),
    name: FOUNDER.name,
    alternateName: [...FOUNDER.alternateName],
    jobTitle: FOUNDER.jobTitle,
    description: FOUNDER.description,
    image: `${siteUrl}${FOUNDER.imagePath}`,
    url: `${siteUrl}/team`,
    worksFor: { "@id": organizationId(siteUrl) },
    knowsAbout: [
      "Software architecture",
      "Shopify development",
      "Headless commerce",
      "Salesforce",
      "AI agents",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Nellore",
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
    sameAs: [...FOUNDER.sameAs],
  }
}

/** ProfilePage wrapper so Google treats /team as the founder's profile page. */
export function founderProfilePageJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${siteUrl}/team`,
    name: `${FOUNDER.name} — ${FOUNDER.jobTitle}, SiliconScale Tech`,
    mainEntity: { "@id": founderId(siteUrl) },
  }
}

export function organizationJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": organizationId(siteUrl),
    name: "SiliconScale Tech",
    legalName: "SiliconScale Tech",
    alternateName: ["SiliconScale", "Silicon Scale"],
    description:
      "Commerce engineering studio and registered Shopify Partner in Nellore, India, building headless Shopify stores, custom web platforms and AI agents for D2C brands.",
    slogan: "We build software that sells.",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/android-chrome-512x512.png`,
    image: defaultOgImage(siteUrl),
    email: "contact@siliconscale.dev",
    // Started in May 2025; registered with Udyam in May 2026 (shown on /about).
    foundingDate: "2025-05",
    priceRange: "₹₹",
    founder: [
      {
        "@type": "Person",
        "@id": founderId(siteUrl),
        name: FOUNDER.name,
        jobTitle: FOUNDER.jobTitle,
      },
      {
        "@type": "Person",
        "@id": coFounderId(siteUrl),
        name: CO_FOUNDER.name,
        jobTitle: CO_FOUNDER.jobTitle,
      },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: "contact@siliconscale.dev",
      url: `${siteUrl}/contact`,
      availableLanguage: ["English", "Telugu"],
    },
    memberOf: {
      "@type": "ProgramMembership",
      programName: "Shopify Partner Program",
      hostingOrganization: {
        "@type": "Organization",
        name: "Shopify",
        sameAs: ["https://en.wikipedia.org/wiki/Shopify", "https://www.shopify.com/"],
      },
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Nellore",
      addressRegion: "Andhra Pradesh",
      postalCode: "524004",
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Place", name: "Worldwide" },
    ],
    knowsAbout: [
      ...["Shopify", "Headless commerce", "Razorpay", "WhatsApp", "Unified Payments Interface"]
        .map(entityByName)
        .filter((e): e is NonNullable<typeof e> => Boolean(e))
        .map(entityThing),
      "Shopify development",
      "Shopify Storefront API",
      "E-commerce conversion optimisation",
      "Custom web application development",
      "AI agents",
      "WhatsApp automation",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "SiliconScale Tech services",
      itemListElement: Object.values(SERVICE_PAGES)
        .filter((page) => !page.areaServed)
        .map((page) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": `${siteUrl}/services/${page.slug}#service`,
            name: page.name,
            url: `${siteUrl}/services/${page.slug}`,
          },
        })),
    },
    // The studio's own profiles. Add one here only when the profile is live
    // and uses the same name, descriptor and website as this page.
    sameAs: [
      "https://www.linkedin.com/company/siliconscale",
      "https://www.instagram.com/siliconscale",
      "https://www.facebook.com/siliconscale",
      "https://x.com/siliconscale",
      "https://siliconscale.substack.com/",
      "https://www.fiverr.com/siliconscale",
    ],
  }
}

/** The WhatsApp ordering agent, for /whatsapp-agent. */
export function whatsappAgentServiceJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteUrl}/whatsapp-agent#service`,
    name: "WhatsApp ordering agent for Shopify",
    serviceType: "AI agent development",
    description:
      "An AI agent that answers customers on WhatsApp from the store's live Shopify catalogue, takes the order in the chat, sends a Razorpay payment link and records the paid order in Shopify.",
    url: `${siteUrl}/whatsapp-agent`,
    provider: { "@id": organizationId(siteUrl) },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Place", name: "Worldwide" },
    ],
    about: ["WhatsApp", "Shopify", "Razorpay"]
      .map(entityByName)
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .map(entityThing),
  }
}

/** Client stores and platforms shown on /work, in page order, then our own product. */
const WORK_ITEMS: { name: string; description: string; url: string }[] = [
  {
    name: "Plaam",
    description: "Headless Shopify store for jewellery-making and craft materials, live since May 2026.",
    url: "/work/plaam",
  },
  {
    name: "Lavvi",
    description: "Headless Shopify storefront for handmade jewellery-making materials, live since August 2026.",
    url: "https://www.lavvistore.com/",
  },
  {
    name: "Siri Bridal Bangles",
    description: "Shopify storefront for a bridal bangles brand, live since December 2026, with Razorpay checkout.",
    url: "https://www.siribridalbangles.in/",
  },
  {
    name: "WorkMitra",
    description: "Home services booking platform in Kakinada, used by 100+ customers every day.",
    url: "https://www.workmitra.in/",
  },
  {
    name: "MedFarer",
    description:
      "Medical travel platform that shows the whole cost of a treatment trip to India. SiliconScale Tech's own product, live since December 2026.",
    url: "https://medfarer.com/",
  },
]

export function workListJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Stores and platforms built by SiliconScale Tech",
    itemListElement: WORK_ITEMS.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "CreativeWork",
        name: item.name,
        description: item.description,
        url: item.url.startsWith("/") ? `${siteUrl}${item.url}` : item.url,
        creator: { "@id": organizationId(siteUrl) },
      },
    })),
  }
}

export function websiteJsonLd(siteUrl = getSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "SiliconScale Tech",
    alternateName: "SiliconScale",
    url: `${siteUrl}/`,
    inLanguage: "en-IN",
    publisher: { "@id": organizationId(siteUrl) },
  }
}

/** The services the studio offers, for the /services page. */
export function servicesJsonLd(siteUrl = getSiteUrl()) {
  const provider = { "@id": organizationId(siteUrl) }
  const areaServed = [
    { "@type": "Country", name: "India" },
    { "@type": "Place", name: "Worldwide" },
  ]
  const services: [string, string, string, string][] = [
    ["shopify-headless", "Headless Shopify store development", "Headless Shopify development",
      "Custom React storefronts on Shopify's checkout, inventory and payments, with UPI and COD, designed around the brand's products."],
    ["development", "Custom web platform development", "Custom software development",
      "Booking systems, marketplaces, admin dashboards and internal tools built and hosted end to end."],
    ["ai-agents", "AI agents and WhatsApp automation", "AI agent development",
      "Sales and support agents, including WhatsApp agents that answer product questions, take orders and send payment links."],
    ["integrations", "Payment and business system integrations", "Systems integration",
      "Razorpay and UPI payments, CRMs, shipping and other business systems connected to the store."],
    ["care", "Store Ops care plans", "Website maintenance",
      "Hosting, deployment, maintenance and steady improvements after launch, on a monthly plan."],
  ]
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "SiliconScale Tech services",
    itemListElement: services.map(([id, name, serviceType, description], i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        "@id": `${siteUrl}/services#${id}`,
        name,
        serviceType,
        description,
        url: `${siteUrl}/services#${id}`,
        provider,
        areaServed,
      },
    })),
  }
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  siteUrl = getSiteUrl(),
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path === "/" ? "/" : item.path}`,
    })),
  }
}

export function resolveStaticPageSeo(pathname: string, siteUrl = getSiteUrl()): PageSeoMeta | null {
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname
  const entry = STATIC_ROUTE_SEO[path]
  if (!entry) return null
  return {
    title: entry.title,
    description: entry.description,
    canonicalPath: entry.path,
    ogType: entry.ogType ?? "website",
    ogImage: entry.ogImagePath ? `${siteUrl}${entry.ogImagePath}` : defaultOgImage(siteUrl),
    jsonLd: staticPageJsonLd(path, entry, siteUrl),
  }
}

function staticPageJsonLd(
  path: string,
  entry: { title: string; path: string },
  siteUrl: string,
): Record<string, unknown>[] {
  if (path === "/") {
    return [organizationJsonLd(siteUrl), websiteJsonLd(siteUrl), founderPersonJsonLd(siteUrl)]
  }
  const BREADCRUMB_NAMES: Record<string, string> = {
    "/about": "About",
    "/services": "Services",
    "/work": "Work",
    "/blog": "Blog",
    "/contact": "Contact",
    "/team": "Team",
    "/tool-stack": "Tool stack",
    "/whatsapp-agent": "WhatsApp agent demo",
    "/privacy": "Privacy policy",
    "/cookies": "Cookie policy",
    "/terms": "Terms of service",
  }
  const serviceMatch = path.match(/^\/services\/([^/]+)$/)
  const servicePage = serviceMatch ? SERVICE_PAGES[serviceMatch[1]] : undefined
  if (servicePage) return servicePageJsonLd(servicePage.slug, siteUrl)
  const breadcrumbName = BREADCRUMB_NAMES[path] ?? (entry.title.split(/ [—|] /)[0] || entry.title)
  const blocks: Record<string, unknown>[] = [
    breadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: breadcrumbName, path: entry.path },
      ],
      siteUrl,
    ),
  ]
  if (path === "/team") {
    blocks.push(
      founderProfilePageJsonLd(siteUrl),
      founderPersonJsonLd(siteUrl),
      coFounderPersonJsonLd(siteUrl),
      organizationJsonLd(siteUrl),
    )
  }
  if (path === "/about") {
    blocks.push(organizationJsonLd(siteUrl), founderPersonJsonLd(siteUrl))
  }
  if (path === "/services") {
    blocks.push(servicesJsonLd(siteUrl), organizationJsonLd(siteUrl))
  }
  if (path === "/work") {
    blocks.push(workListJsonLd(siteUrl))
  }
  if (path === "/whatsapp-agent") {
    blocks.push(whatsappAgentServiceJsonLd(siteUrl))
  }
  return blocks
}

export function resolveCaseStudySeo(slug: string, siteUrl = getSiteUrl()): PageSeoMeta | null {
  const entry = CASE_STUDY_SEO[slug]
  if (!entry) return null
  const path = `/work/${slug}`
  return {
    title: entry.title,
    description: entry.description,
    canonicalPath: path,
    ogType: "article",
    ogImage: defaultOgImage(siteUrl),
    jsonLd: [
      breadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: entry.headline || entry.title, path },
        ],
        siteUrl,
      ),
      caseStudyArticleJsonLd(slug, siteUrl),
    ],
  }
}

/** A case study as an Article by the studio, about the client it was built for. */
function caseStudyArticleJsonLd(slug: string, siteUrl: string): Record<string, unknown> {
  const entry = CASE_STUDY_SEO[slug]
  const pageUrl = `${siteUrl}/work/${slug}`
  const organization = {
    "@type": "Organization",
    "@id": organizationId(siteUrl),
    name: "SiliconScale Tech",
    url: `${siteUrl}/`,
  }
  const article: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${pageUrl}#article`,
    headline: entry.headline || entry.title,
    description: entry.description,
    image: [defaultOgImage(siteUrl)],
    inLanguage: "en-IN",
    author: organization,
    publisher: organization,
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
  }
  if (entry.client) {
    article.about = {
      "@type": "Organization",
      name: entry.client.name,
      ...(entry.client.url ? { url: entry.client.url } : {}),
    }
  }
  return article
}

/** Breadcrumbs, the Service and its FAQ for a /services/:slug page. */
export function servicePageJsonLd(slug: string, siteUrl = getSiteUrl()): Record<string, unknown>[] {
  const page = SERVICE_PAGES[slug]
  if (!page) return []
  const path = `/services/${slug}`
  const service: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteUrl}${path}#service`,
    name: page.name,
    serviceType: page.serviceType,
    description: page.description,
    url: `${siteUrl}${path}`,
    provider: { "@id": organizationId(siteUrl) },
    areaServed: page.areaServed
      ? page.areaServed.map((name) => ({ "@type": name === "India" ? "Country" : "Place", name }))
      : [
          { "@type": "Country", name: "India" },
          { "@type": "Place", name: "Worldwide" },
        ],
  }
  if (page.plans?.length) {
    service.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: `${page.name} plans`,
      itemListElement: page.plans.map((p) => ({
        "@type": "Offer",
        name: p.name,
        description: p.text,
        price: p.price.replace(/[^0-9]/g, ""),
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: p.price.replace(/[^0-9]/g, ""),
          priceCurrency: "INR",
          unitText: "MONTH",
        },
      })),
    }
  }
  return [
    breadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: page.name, path },
      ],
      siteUrl,
    ),
    service,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ]
}
