import { neon } from "@neondatabase/serverless"
import { next, rewrite } from "@vercel/edge"
import {
  injectAdminNoIndexHtml,
  injectBlogSeoHtml,
  injectPageSeoHtml,
  type BlogSeoFields,
} from "./lib/server/seo.js"
import {
  resolveCaseStudySeo,
  resolveStaticPageSeo,
} from "./lib/server/route-meta.js"
import { getSiteUrl } from "./lib/server/site.js"
import {
  LANG_COOKIE,
  LOCALE_INFO,
  SUGGEST_COOKIE,
  hreflangTags,
  isLocale,
  isLocalizedPath,
  localeForLanguageTag,
  localeForPlace,
  localePath,
  primaryLanguage,
  splitLocale,
  type Locale,
} from "./lib/server/locales.js"
import { STATIC_POSTS, mergePublished, staticPostBySlug } from "./lib/server/static-posts.js"
import {
  NOT_FOUND_CONTENT,
  injectPrerender,
  prerenderedFor,
  renderBlogIndex,
  renderBlogPost,
} from "./lib/server/prerender.js"

/**
 * Only run on document routes we care about for SEO.
 * Exclude assets, API, sitemap, robots — those must hit filesystem/rewrites.
 */
export const config = {
  // Every document path. Files (anything with a dot), the API and build
  // assets go straight to the filesystem.
  matcher: ["/((?!api/|assets/|_vercel/|.*\\.).*)"],
}

function getDatabaseUrl(): string | null {
  return (
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    null
  )
}

async function fetchPublishedSeo(slug: string): Promise<BlogSeoFields | null> {
  const repoPost = staticPostBySlug(slug)
  const databaseUrl = getDatabaseUrl()
  if (!databaseUrl) return repoPost

  const sql = neon(databaseUrl)
  const rows = await sql`
    SELECT
      slug,
      title,
      excerpt,
      content,
      cover_image_url,
      tags,
      meta_title,
      meta_description,
      published_at,
      updated_at
    FROM posts
    WHERE slug = ${slug}
      AND status = 'published'
    LIMIT 1
  `

  if (!rows.length) return repoPost
  const row = rows[0] as Record<string, unknown>
  return {
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt ?? ""),
    content: row.content ? String(row.content) : "",
    cover_image_url: row.cover_image_url ? String(row.cover_image_url) : null,
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    meta_title: row.meta_title ? String(row.meta_title) : null,
    meta_description: row.meta_description ? String(row.meta_description) : null,
    published_at: row.published_at ? new Date(String(row.published_at)).toISOString() : null,
    updated_at: row.updated_at ? new Date(String(row.updated_at)).toISOString() : null,
  }
}

async function fetchPublishedList(): Promise<{ slug: string; title: string; excerpt: string }[] | null> {
  const repoPosts = STATIC_POSTS.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt, published_at: p.published_at }))
  const databaseUrl = getDatabaseUrl()
  let dbPosts: typeof repoPosts = []
  if (databaseUrl) {
    try {
      const sql = neon(databaseUrl)
      const rows = await sql`
        SELECT slug, title, excerpt, published_at
        FROM posts
        WHERE status = 'published'
        ORDER BY published_at DESC NULLS LAST
        LIMIT 100
      `
      dbPosts = rows.map((r) => {
        const row = r as Record<string, unknown>
        return {
          slug: String(row.slug),
          title: String(row.title),
          excerpt: String(row.excerpt ?? ""),
          published_at: row.published_at ? new Date(String(row.published_at)).toISOString() : null,
        }
      })
    } catch (error) {
      console.error("[middleware] blog list from database failed", error)
    }
  }
  return mergePublished(dbPosts, repoPosts).map(({ slug, title, excerpt }) => ({ slug, title, excerpt }))
}

/**
 * Load the SPA shell. Prefer a direct /index.html fetch; if that fails in
 * production, fall back to rewrite so /blog etc. never become NOT_FOUND
 * (bare next() serves index for "/" only — not for /blog).
 */
async function loadShellHtml(request: Request): Promise<string | null> {
  try {
    const indexUrl = new URL("/index.html", request.url)
    const htmlResponse = await fetch(indexUrl, {
      headers: {
        accept: "text/html",
        // Hint for platforms that skip middleware on subrequests
        "x-middleware-subrequest": "true",
        // Protected preview deployments need the visitor's Vercel sign-in
        // cookie, or this fetch returns Vercel's login page instead of ours.
        ...(request.headers.get("cookie")
          ? { cookie: request.headers.get("cookie") as string }
          : {}),
      },
    })
    if (!htmlResponse.ok) return null
    const html = await htmlResponse.text()
    // Anything that isn't our app shell (a login or error page) falls back
    // to a plain rewrite, which always serves the real index.html.
    return html.includes('id="root"') ? html : null
  } catch {
    return null
  }
}

function spaFallback(request: Request): Response {
  return rewrite(new URL("/index.html", request.url))
}

function htmlResponse(html: string, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      ...(status === 404 ? { "X-Robots-Tag": "noindex" } : {}),
      ...extra,
    },
  })
}

/* ------------------------------------------------------------------ languages */

type LocaleData = {
  /** Translated title and description per page. */
  meta: Record<string, { title: string; description: string }>
  /** Translated page text for crawlers that don't run JavaScript. */
  content: Record<string, string>
}

const localeData = new Map<string, LocaleData>()

/**
 * A language's titles and crawler text live in a static file (/i18n/te.json),
 * written by `npm run prerender`, so this middleware stays small however many
 * languages there are.
 */
async function loadLocaleData(request: Request, locale: Locale): Promise<LocaleData | null> {
  const hit = localeData.get(locale)
  if (hit) return hit
  try {
    const res = await fetch(new URL(`/i18n/${locale}.json`, request.url), {
      headers: {
        accept: "application/json",
        ...(request.headers.get("cookie") ? { cookie: request.headers.get("cookie") as string } : {}),
      },
    })
    if (!res.ok) return null
    const data = (await res.json()) as LocaleData
    if (!data || typeof data !== "object" || !data.meta) return null
    localeData.set(locale, data)
    return data
  } catch {
    return null
  }
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie")
  if (!header) return null
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=")
    if (k === name) return decodeURIComponent(v.join("="))
  }
  return null
}

/**
 * Which language to open an English page in, for a visitor who has not chosen.
 *
 * - A language they picked earlier (the cookie) always wins.
 * - Otherwise the first language their device asks for: a phone set to Telugu
 *   opens the Telugu page. Crawlers send no language and so always get English,
 *   and every language keeps its own address, as Google asks.
 * - Location never redirects. It only offers a language (see languageHint),
 *   because where someone is does not say what they read.
 */
function languageRedirect(request: Request, url: URL, pathname: string): Response | null {
  if (!isLocalizedPath(pathname)) return null
  const chosen = readCookie(request, LANG_COOKIE)
  let target: Locale | null = null
  if (chosen) {
    target = chosen !== "en" && isLocale(chosen) ? chosen : null
  } else {
    const primary = primaryLanguage(request.headers.get("accept-language"))
    const wanted = primary ? localeForLanguageTag(primary) : null
    target = wanted && wanted !== "en" ? wanted : null
  }
  if (!target || !isLocalizedPath(pathname, target)) return null
  return new Response(null, {
    status: 302,
    headers: {
      Location: new URL(localePath(target, pathname) + url.search, request.url).toString(),
      "Cache-Control": "private, no-store",
      Vary: "Accept-Language, Cookie",
    },
  })
}

/** A language to offer in a small banner, from where the visitor is. */
function languageHint(request: Request, pathname: string): Record<string, string> {
  if (!isLocalizedPath(pathname) || readCookie(request, LANG_COOKIE)) return {}
  const hint = localeForPlace(
    request.headers.get("x-vercel-ip-country"),
    request.headers.get("x-vercel-ip-country-region"),
  )
  if (!hint || !isLocalizedPath(pathname, hint) || readCookie(request, SUGGEST_COOKIE) === hint) return {}
  return {
    "Set-Cookie": `${SUGGEST_COOKIE}=${hint}; Path=/; Max-Age=86400; SameSite=Lax; Secure`,
    "Cache-Control": "private, no-store",
  }
}

/** Language alternates for pages that have translations. */
function withHreflang(html: string, path: string): string {
  if (!isLocalizedPath(path)) return html
  return html.replace("</head>", `  ${hreflangTags(path, getSiteUrl())}\n  </head>`)
}

/** A translated page: same shell, with that language's title, text and address. */
async function localizedPage(request: Request, locale: Locale, path: string): Promise<Response> {
  const base = resolveStaticPageSeo(path)
  if (!base) return notFound(request)
  const shell = await loadShellHtml(request)
  if (!shell) return spaFallback(request)
  const info = LOCALE_INFO[locale]
  const data = await loadLocaleData(request, locale)
  const tr = data?.meta[path]
  const meta = {
    ...base,
    title: tr?.title ?? base.title,
    description: tr?.description ?? base.description,
    canonicalPath: localePath(locale, path),
  }
  const content = data?.content[path] || prerenderedFor(path)
  const html = withHreflang(injectPrerender(injectPageSeoHtml(shell, meta, getSiteUrl()), content), path)
    .replace(/<html lang="[^"]*"/, `<html lang="${info.tag}" dir="${info.dir}" data-script="${info.script}"`)
    .replace(/(<meta property="og:locale" content=")[^"]*"/, (_m, head: string) => `${head}${info.og}"`)
  return htmlResponse(html, 200, { "Content-Language": info.tag })
}

/** A real 404 for paths no page answers; React still shows its not-found page. */
async function notFound(request: Request): Promise<Response> {
  const shell = await loadShellHtml(request)
  if (!shell) return spaFallback(request)
  const html = injectPrerender(
    injectPageSeoHtml(
      shell,
      {
        title: "Page not found — SiliconScale",
        description: "This page doesn't exist on siliconscale.dev.",
        canonicalPath: "/",
        noindex: true,
      },
      getSiteUrl(),
    ),
    NOT_FOUND_CONTENT,
  ).replace(/<link rel="canonical"[^>]*>\s*/, "")
  return htmlResponse(html, 404)
}

export default async function middleware(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const accept = request.headers.get("accept") ?? ""

  // Skip non-document fetches (JS/CSS/images) — let them hit static assets.
  if (accept && !accept.includes("text/html") && !accept.includes("*/*")) {
    return next()
  }

  const pathname =
    url.pathname.length > 1 && url.pathname.endsWith("/")
      ? url.pathname.slice(0, -1)
      : url.pathname

  try {
    // Another language: /te/… Pages without a translation go to their English address.
    const { locale, path: basePath } = splitLocale(pathname)
    if (locale) {
      if (!isLocalizedPath(basePath, locale)) {
        return Response.redirect(new URL(basePath + url.search, request.url).toString(), 302)
      }
      return localizedPage(request, locale, basePath)
    }

    // An English address, for someone whose device or earlier choice asks for another language.
    const redirect = languageRedirect(request, url, pathname)
    if (redirect) return redirect

    // Admin — noindex
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const shell = await loadShellHtml(request)
      if (!shell) return spaFallback(request)
      const injected = injectAdminNoIndexHtml(shell, pathname)
      return new Response(injected, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      })
    }

    // Blog post
    const blogMatch = pathname.match(/^\/blog\/([^/]+)$/)
    if (blogMatch) {
      const slug = decodeURIComponent(blogMatch[1])
      if (!slug || slug.includes(".")) return notFound(request)
      const post = await fetchPublishedSeo(slug).catch(() => staticPostBySlug(slug))
      if (!post) return notFound(request)
      const shell = await loadShellHtml(request)
      if (!shell) return spaFallback(request)
      return htmlResponse(injectPrerender(injectBlogSeoHtml(shell, post), renderBlogPost(post)))
    }

    // Case study
    const workMatch = pathname.match(/^\/work\/([^/]+)$/)
    if (workMatch) {
      const slug = decodeURIComponent(workMatch[1])
      // Retired case study: send old links to the work page.
      if (slug === "dden" || slug === "axels" || slug === "rdc") return Response.redirect(new URL("/work", request.url).toString(), 301)
      const meta = resolveCaseStudySeo(slug)
      if (!meta) return notFound(request)
      const shell = await loadShellHtml(request)
      if (!shell) return spaFallback(request)
      return htmlResponse(injectPrerender(injectPageSeoHtml(shell, meta, getSiteUrl()), prerenderedFor(pathname)))
    }

    // Static marketing routes (including /blog listing and /)
    const staticMeta = resolveStaticPageSeo(pathname)
    if (staticMeta) {
      const shell = await loadShellHtml(request)
      if (!shell) return spaFallback(request)
      let content = prerenderedFor(pathname)
      if (pathname === "/blog") {
        const posts = await fetchPublishedList().catch(() => null)
        if (posts) content = renderBlogIndex(posts)
      }
      return htmlResponse(
        withHreflang(injectPrerender(injectPageSeoHtml(shell, staticMeta, getSiteUrl()), content), pathname),
        200,
        languageHint(request, pathname),
      )
    }

    return notFound(request)
  } catch (error) {
    console.error("[middleware] SEO injection failed", error)
    return spaFallback(request)
  }
}
