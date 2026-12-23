/**
 * Languages the site is published in besides English, and which pages have a
 * translated version. Shared by the browser app, the edge middleware and the
 * sitemap, so all three agree on what exists at /te/… and friends.
 *
 * To add a language: add its code here, its entry in LOCALE_INFO, and its text
 * file at src/i18n/locales/<code>.json. Then run `npm run prerender`.
 */
export const LOCALES = ["te", "hi", "ta", "en-gb", "fr", "es", "pt", "de", "nl", "ar", "ur", "ja", "ko"] as const
export type Locale = (typeof LOCALES)[number]

type LocaleInfo = {
  /** The language's own name, as shown in the language menu. */
  name: string
  /** Its name in English, for the menu's secondary line and for screen readers. */
  english: string
  /** Value for <html lang> and hreflang. */
  tag: string
  /** Open Graph locale. */
  og: string
  dir: "ltr" | "rtl"
  /** Which writing system the page is set in; drives fonts and spacing. */
  script: "latin" | "telugu" | "devanagari" | "tamil" | "arabic" | "nastaliq" | "cjk"
}

export const LOCALE_INFO: Record<"en" | Locale, LocaleInfo> = {
  en: { name: "English", english: "English", tag: "en", og: "en_IN", dir: "ltr", script: "latin" },
  te: { name: "తెలుగు", english: "Telugu", tag: "te", og: "te_IN", dir: "ltr", script: "telugu" },
  hi: { name: "हिन्दी", english: "Hindi", tag: "hi", og: "hi_IN", dir: "ltr", script: "devanagari" },
  ta: { name: "தமிழ்", english: "Tamil", tag: "ta", og: "ta_IN", dir: "ltr", script: "tamil" },
  "en-gb": { name: "English (UK)", english: "UK English", tag: "en-GB", og: "en_GB", dir: "ltr", script: "latin" },
  fr: { name: "Français", english: "French", tag: "fr", og: "fr_FR", dir: "ltr", script: "latin" },
  es: { name: "Español", english: "Spanish", tag: "es", og: "es_ES", dir: "ltr", script: "latin" },
  pt: { name: "Português", english: "Portuguese", tag: "pt", og: "pt_BR", dir: "ltr", script: "latin" },
  de: { name: "Deutsch", english: "German", tag: "de", og: "de_DE", dir: "ltr", script: "latin" },
  nl: { name: "Nederlands", english: "Dutch", tag: "nl", og: "nl_NL", dir: "ltr", script: "latin" },
  ar: { name: "العربية", english: "Arabic", tag: "ar", og: "ar_AR", dir: "rtl", script: "arabic" },
  ur: { name: "اردو", english: "Urdu", tag: "ur", og: "ur_PK", dir: "rtl", script: "nastaliq" },
  ja: { name: "日本語", english: "Japanese", tag: "ja", og: "ja_JP", dir: "ltr", script: "cjk" },
  ko: { name: "한국어", english: "Korean", tag: "ko", og: "ko_KR", dir: "ltr", script: "cjk" },
}

export const LOCALE_NAMES = Object.fromEntries(
  Object.entries(LOCALE_INFO).map(([code, info]) => [code, info.name]),
) as Record<"en" | Locale, string>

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

/**
 * Pages translated into the Indian languages only. Their prices are for
 * businesses in India, so the other languages lead to the English page.
 */
export const INDIA_LOCALES = ["te", "hi", "ta"] as const
export const INDIA_ONLY_PATHS = ["/pricing"] as const

/** Cookie that records a language the visitor chose themselves ("en" included). */
export const LANG_COOKIE = "ss-lang"
/** Cookie the edge sets with a language suggested by the visitor's location. */
export const SUGGEST_COOKIE = "ss-lang-hint"

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v)
}

/** "/te/services" → { locale: "te", path: "/services" }; "/services" → { locale: null, path: "/services" } */
export function splitLocale(pathname: string): { locale: Locale | null; path: string } {
  const m = pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)(?=\/|$)(.*)$/)
  if (m && isLocale(m[1])) {
    const rest = m[2].replace(/\/+$/, "")
    return { locale: m[1], path: rest === "" ? "/" : rest }
  }
  return { locale: null, path: pathname }
}

/** The languages a page is translated into; empty when it exists in English only. */
export function localesForPath(path: string): readonly Locale[] {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path
  if ((LOCALIZED_PATHS as readonly string[]).includes(p)) return LOCALES
  if ((INDIA_ONLY_PATHS as readonly string[]).includes(p)) return INDIA_LOCALES
  return []
}

/** Whether to link to a page from the given language: India-only pages are not offered in the other languages. */
export function isOfferedIn(path: string, locale: Locale | null): boolean {
  return !locale || !(INDIA_ONLY_PATHS as readonly string[]).includes(path) || isLocalizedPath(path, locale)
}

/** Whether a page has a translation: in the given language, or in any language when none is given. */
export function isLocalizedPath(path: string, locale?: Locale | null): boolean {
  const locales = localesForPath(path)
  return locale ? locales.includes(locale) : locales.length > 0
}

export function localePath(locale: Locale | null, path: string): string {
  if (!locale) return path
  return path === "/" ? `/${locale}` : `/${locale}${path}`
}

/** <link rel="alternate" hreflang> tags for a page, one per language it is translated into. */
export function hreflangTags(path: string, siteUrl: string): string {
  const url = (l: Locale | null) => `${siteUrl}${localePath(l, path) === "/" ? "/" : localePath(l, path)}`
  return [
    `<link rel="alternate" hreflang="en" href="${url(null)}" />`,
    ...localesForPath(path).map((l) => `<link rel="alternate" hreflang="${LOCALE_INFO[l].tag}" href="${url(l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${url(null)}" />`,
  ].join("\n    ")
}

/* ------------------------------------------------------------------ detection */

/**
 * The site language for one entry of the browser's language list
 * ("fr-CA" → fr, "en-GB" → en-gb, "en-US" → null which means English).
 */
export function localeForLanguageTag(tag: string): Locale | "en" | null {
  const t = tag.trim().toLowerCase()
  if (!t || t === "*") return null
  const [lang, region] = t.split("-")
  if (lang === "en") return region === "gb" || region === "ie" || region === "au" || region === "nz" ? "en-gb" : "en"
  if (isLocale(lang)) return lang
  return null
}

/** First entry of an Accept-Language header, by weight. Null when the header is absent or empty. */
export function primaryLanguage(header: string | null | undefined): string | null {
  if (!header) return null
  const entries = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";")
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="))
      const weight = q ? Number(q.slice(2)) : 1
      return { tag: tag.trim(), weight: Number.isFinite(weight) ? weight : 0, i }
    })
    .filter((e) => e.tag && e.tag !== "*" && e.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.i - b.i)
  return entries[0]?.tag ?? null
}

const COUNTRY_LOCALE: Record<string, Locale> = {
  JP: "ja",
  KR: "ko",
  FR: "fr", MC: "fr", SN: "fr", CI: "fr",
  DE: "de", AT: "de",
  NL: "nl",
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", EC: "es", UY: "es", PY: "es", BO: "es", VE: "es",
  CR: "es", PA: "es", GT: "es", HN: "es", SV: "es", NI: "es", DO: "es",
  BR: "pt", PT: "pt", AO: "pt", MZ: "pt",
  SA: "ar", AE: "ar", QA: "ar", KW: "ar", BH: "ar", OM: "ar", EG: "ar", JO: "ar", IQ: "ar", LB: "ar", MA: "ar",
  DZ: "ar", TN: "ar", LY: "ar", YE: "ar", PS: "ar", SD: "ar", SY: "ar",
  PK: "ur",
}

/* Indian states by their main language, for the three Indian languages the site has. */
const INDIA_REGION_LOCALE: Record<string, Locale> = {
  AP: "te", TG: "te", TS: "te",
  TN: "ta", PY: "ta",
  UP: "hi", MP: "hi", BR: "hi", RJ: "hi", HR: "hi", DL: "hi", UT: "hi", UK: "hi", HP: "hi", JH: "hi", CT: "hi", CG: "hi", CH: "hi",
}

/** A language worth offering to someone in this place. Never used to redirect on its own. */
export function localeForPlace(country: string | null | undefined, region: string | null | undefined): Locale | null {
  const c = (country ?? "").toUpperCase()
  if (!c) return null
  if (c === "IN") return INDIA_REGION_LOCALE[(region ?? "").toUpperCase()] ?? null
  return COUNTRY_LOCALE[c] ?? null
}
