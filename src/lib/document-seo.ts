import {
  CASE_STUDY_SEO,
  STATIC_ROUTE_SEO,
} from "@/data/seo-routes"
import { resolveCaseStudySeo, resolveStaticPageSeo } from "../../lib/server/route-meta"
import { blogPostJsonLd } from "../../lib/server/post-schema"
import { LOCALE_INFO, isLocalizedPath, localePath, localesForPath, type Locale } from "../../lib/server/locales"

const SITE_URL = "https://siliconscale.dev"
const DEFAULT_OG = `${SITE_URL}/og/siliconscale.png`

type PageSeoMeta = {
  title: string
  description: string
  canonicalPath: string
  ogType?: "website" | "article"
  ogImage?: string
  noindex?: boolean
  jsonLd?: Record<string, unknown>[]
}

function upsertMeta(
  attr: "name" | "property",
  key: string,
  content: string,
): void {
  const selector = `meta[${attr}="${key}"]`
  let el = document.head.querySelector(selector) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

function upsertLink(rel: string, href: string): void {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement("link")
    el.setAttribute("rel", rel)
    document.head.appendChild(el)
  }
  el.setAttribute("href", href)
}

/**
 * Remove the structured data of the page being left: the blocks the edge
 * sent with the first response (`ss-seo-jsonld`) and the ones set here on
 * earlier navigations. The new page's blocks are added straight after, from
 * the same builders the edge uses, so a page never carries another page's
 * schema or two copies of its own.
 */
function clearSeoJsonLd(): void {
  document
    .querySelectorAll('script[type="application/ld+json"][id^="ss-client-jsonld"], script[type="application/ld+json"][id="ss-seo-jsonld"]')
    .forEach((n) => n.remove())
  const legacy = document.getElementById("blog-article-jsonld")
  legacy?.remove()
}

function upsertJsonLd(id: string, data: Record<string, unknown>): void {
  let el = document.getElementById(id) as HTMLScriptElement | null
  if (!el) {
    el = document.createElement("script")
    el.id = id
    el.type = "application/ld+json"
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

let seoLocale: Locale | null = null
let seoTranslate: (text: string) => string = (text) => text

/** Called once at start-up on a translated address (/te/…). */
export function setSeoLocale(locale: Locale | null, translate: (text: string) => string): void {
  seoLocale = locale
  seoTranslate = translate
}

function syncHreflang(path: string | null): void {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
  if (!path) return
  const add = (lang: string, l: Locale | null) => {
    const link = document.createElement("link")
    link.rel = "alternate"
    link.hreflang = lang
    const p = localePath(l, path)
    link.href = `${SITE_URL}${p === "/" ? "/" : p}`
    document.head.appendChild(link)
  }
  add("en", null)
  localesForPath(path).forEach((l) => add(LOCALE_INFO[l].tag, l))
  add("x-default", null)
}

function applyPageMeta(source: PageSeoMeta): void {
  const translated = isLocalizedPath(source.canonicalPath)
  const meta: PageSeoMeta =
    seoLocale && isLocalizedPath(source.canonicalPath, seoLocale)
      ? {
          ...source,
          title: seoTranslate(source.title),
          description: seoTranslate(source.description),
          canonicalPath: localePath(seoLocale, source.canonicalPath),
        }
      : source
  syncHreflang(translated && !source.noindex ? source.canonicalPath : null)
  const canonical = `${SITE_URL}${meta.canonicalPath === "/" ? "/" : meta.canonicalPath}`
  const image = meta.ogImage || DEFAULT_OG

  document.title = meta.title
  upsertMeta("name", "description", meta.description)
  upsertMeta("name", "author", "SiliconScale")
  upsertLink("canonical", canonical)

  if (meta.noindex) {
    upsertMeta("name", "robots", "noindex, nofollow")
  } else {
    upsertMeta("name", "robots", "index, follow")
  }

  upsertMeta("property", "og:type", meta.ogType ?? "website")
  upsertMeta("property", "og:url", canonical)
  upsertMeta("property", "og:title", meta.title)
  upsertMeta("property", "og:description", meta.description)
  upsertMeta("property", "og:image", image)
  upsertMeta("property", "og:image:width", "1200")
  upsertMeta("property", "og:image:height", "630")
  upsertMeta("property", "og:site_name", "SiliconScale Tech")
  upsertMeta("property", "og:locale", LOCALE_INFO[seoLocale ?? "en"].og)

  upsertMeta("name", "twitter:card", "summary_large_image")
  upsertMeta("name", "twitter:title", meta.title)
  upsertMeta("name", "twitter:description", meta.description)
  upsertMeta("name", "twitter:image", image)

  clearSeoJsonLd()
  meta.jsonLd?.forEach((block, i) => {
    upsertJsonLd(`ss-client-jsonld-${i}`, block)
  })
}

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1)
  return pathname || "/"
}

/** Sync document head for client-side navigations (SPA). */
export function syncDocumentSeoForPath(pathname: string): void {
  const path = normalizePath(pathname)

  if (path === "/admin" || path.startsWith("/admin/")) {
    applyPageMeta({
      title: "Admin — SiliconScale",
      description: "SiliconScale admin",
      canonicalPath: path,
      noindex: true,
      ogImage: DEFAULT_OG,
    })
    return
  }

  const workMatch = path.match(/^\/work\/([^/]+)$/)
  if (workMatch) {
    const slug = decodeURIComponent(workMatch[1])
    const entry = CASE_STUDY_SEO[slug]
    if (entry) {
      applyPageMeta({
        title: entry.title,
        description: entry.description,
        canonicalPath: `/work/${slug}`,
        ogType: "article",
        ogImage: DEFAULT_OG,
        jsonLd: resolveCaseStudySeo(slug, SITE_URL)?.jsonLd,
      })
      return
    }
  }

  // Blog posts are handled by applyBlogPostDocumentSeo after fetch
  if (/^\/blog\/[^/]+$/.test(path)) {
    return
  }

  const staticEntry = STATIC_ROUTE_SEO[path]
  if (staticEntry) {
    applyPageMeta({
      title: staticEntry.title,
      description: staticEntry.description,
      canonicalPath: staticEntry.path,
      ogType: staticEntry.ogType ?? "website",
      ogImage: staticEntry.ogImagePath ? `${SITE_URL}${staticEntry.ogImagePath}` : DEFAULT_OG,
      jsonLd: resolveStaticPageSeo(path, SITE_URL)?.jsonLd,
    })
  }
}

export interface ClientPostSeo {
  slug: string
  title: string
  excerpt: string
  content?: string
  cover_image_url: string | null
  tags?: string[]
  meta_title: string | null
  meta_description: string | null
  published_at: string | null
  updated_at: string | null
}

function resolveOgImage(coverUrl: string | null | undefined): string {
  if (!coverUrl) return DEFAULT_OG
  try {
    const parsed = new URL(coverUrl, window.location.origin)
    if (parsed.hostname.endsWith(".private.blob.vercel-storage.com")) {
      const pathname = parsed.pathname.replace(/^\/+/, "")
      if (!pathname) return DEFAULT_OG
      return `${SITE_URL}/api/media?pathname=${encodeURIComponent(pathname)}`
    }
    if (parsed.pathname.startsWith("/api/media")) {
      return `${SITE_URL}${parsed.pathname}${parsed.search}`
    }
    return parsed.href
  } catch {
    if (coverUrl.startsWith("/")) return `${SITE_URL}${coverUrl}`
    return DEFAULT_OG
  }
}

/** Keep browser document head in sync for blog post client-side navigations. */
export function applyBlogPostDocumentSeo(post: ClientPostSeo): () => void {
  const previousTitle = document.title
  const title = (post.meta_title?.trim() || post.title).trim()
  const description = (post.meta_description?.trim() || post.excerpt || title).trim()
  const pageUrl = `${SITE_URL}/blog/${post.slug}`
  const image = resolveOgImage(post.cover_image_url)
  const published = post.published_at || post.updated_at || new Date().toISOString()
  const modified = post.updated_at || published
  const fullTitle = `${title} — SiliconScale`
  const tags = (post.tags ?? []).map((t) => t.trim()).filter(Boolean)
  const words = post.content
    ? post.content
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/[#>*_`\[\]()!-]/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
    : undefined

  applyPageMeta({
    title: fullTitle,
    description,
    canonicalPath: `/blog/${post.slug}`,
    ogType: "article",
    ogImage: image,
  })

  const blocks = blogPostJsonLd({
    siteUrl: SITE_URL,
    slug: post.slug,
    title,
    description,
    image,
    published,
    modified,
    words,
    tags,
    content: post.content,
  })
  blocks.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: title, item: pageUrl },
    ],
  })
  blocks.forEach((block, i) => upsertJsonLd(`ss-client-jsonld-${i}`, block))

  return () => {
    document.title = previousTitle
    clearSeoJsonLd()
  }
}
