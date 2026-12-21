/**
 * Languages the site is published in besides English, and which pages have a
 * translated version. Shared by the browser app, the edge middleware and the
 * sitemap, so all three agree on what exists at /te/… and friends.
 */
export const LOCALES = ["te"] as const
export type Locale = (typeof LOCALES)[number]

export const LOCALE_NAMES: Record<"en" | Locale, string> = {
  en: "English",
  te: "తెలుగు",
}

/** Pages that exist in every language above. Everything else is English only. */
export const LOCALIZED_PATHS = [
  "/",
  "/services",
  "/services/shopify-development",
  "/services/headless-shopify",
  "/services/store-ops",
  "/whatsapp-agent",
  "/work",
  "/about",
  "/team",
  "/contact",
] as const

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v)
}

/** "/te/services" → { locale: "te", path: "/services" }; "/services" → { locale: null, path: "/services" } */
export function splitLocale(pathname: string): { locale: Locale | null; path: string } {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)(.*)$/)
  if (m && isLocale(m[1])) {
    const rest = m[2].replace(/\/+$/, "")
    return { locale: m[1], path: rest === "" ? "/" : rest }
  }
  return { locale: null, path: pathname }
}

export function isLocalizedPath(path: string): boolean {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path
  return (LOCALIZED_PATHS as readonly string[]).includes(p)
}

export function localePath(locale: Locale | null, path: string): string {
  if (!locale) return path
  return path === "/" ? `/${locale}` : `/${locale}${path}`
}

/** <link rel="alternate" hreflang> tags for a page that exists in every language. */
export function hreflangTags(path: string, siteUrl: string): string {
  const url = (l: Locale | null) => `${siteUrl}${localePath(l, path) === "/" ? "/" : localePath(l, path)}`
  return [
    `<link rel="alternate" hreflang="en" href="${url(null)}" />`,
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${url(null)}" />`,
  ].join("\n    ")
}
