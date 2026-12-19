/**
 * Cookie consent and the analytics it unlocks.
 *
 * Nothing that sets non-essential cookies loads until the visitor accepts:
 * Google Consent Mode v2 starts "denied" (set inline in index.html), and
 * GA4 (gtag.js) and Microsoft Clarity are only injected after consent.
 * The choice lives in localStorage under CONSENT_KEY; "Cookie settings"
 * in the footer reopens the banner so it can be changed at any time.
 */

export const CONSENT_KEY = 'ss-consent'
export const CONSENT_VERSION = 1
export const GA_ID = 'G-4HEME52XWZ'
/** Google Ads account tag, used only to count contact-form enquiries from ads. */
export const ADS_ID = 'AW-18641423657'
/** Google Ads conversion action "Submit lead form". */
export const ADS_LEAD_CONVERSION = 'AW-18641423657/TJkFCPay8s4dEKma9rhF'
const CLARITY_ID = (import.meta.env.VITE_CLARITY_ID as string | undefined)?.trim() || ''

export type ConsentState = {
  v: number
  analytics: boolean
  /** ISO time the choice was made, kept as a record of consent. */
  at: string
}

type ConsentWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] }
  __ssAnalyticsLoaded?: boolean
}

const w = () => window as ConsentWindow

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ConsentState
    if (parsed?.v !== CONSENT_VERSION || typeof parsed.analytics !== 'boolean') return null
    return parsed
  } catch {
    return null
  }
}

export function hasAnalyticsConsent(): boolean {
  return readConsent()?.analytics === true
}

const listeners = new Set<() => void>()
export function onConsentUiRequest(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
/** Opens the banner again (footer "Cookie settings"). */
export function openConsentSettings() {
  listeners.forEach((fn) => fn())
}

function gtag(...args: unknown[]) {
  const win = w()
  win.dataLayer = win.dataLayer || []
  // gtag.js expects the arguments object itself
  // eslint-disable-next-line prefer-rest-params
  win.dataLayer.push(arguments)
  void args
}

function injectScript(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

/**
 * Loads GA4 and, when configured, Microsoft Clarity, right after the visitor
 * accepts. Returning visitors who already accepted are handled earlier by the
 * inline script in index.html, which sets __ssAnalyticsLoaded.
 */
export function loadAnalytics() {
  const win = w()
  if (win.__ssAnalyticsLoaded || !import.meta.env.PROD) return
  if (!/^(www\.)?siliconscale\.dev$/.test(window.location.hostname)) return
  win.__ssAnalyticsLoaded = true

  win.gtag = win.gtag || gtag
  win.gtag('consent', 'update', { analytics_storage: 'granted' })
  injectScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`)
  win.gtag('js', new Date())
  win.gtag('config', GA_ID, { send_page_view: false })
  win.gtag('config', ADS_ID)
  // The first page view of the visit (later ones come from the router).
  win.gtag('event', 'page_view', {
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search,
    page_title: document.title,
  })

  if (CLARITY_ID) {
    const c = function (...args: unknown[]) {
      ;(c.q = c.q || []).push(args)
    } as ((...args: unknown[]) => void) & { q?: unknown[] }
    win.clarity = win.clarity || c
    injectScript(`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`)
    win.clarity('consent')
  }
}

function clearAnalyticsCookies() {
  const host = window.location.hostname.replace(/^www\./, '')
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0]?.trim()
    if (!name || !/^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID)/.test(name)) continue
    for (const domain of ['', host, `.${host}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`
    }
  }
}

export function saveConsent(analytics: boolean) {
  const state: ConsentState = { v: CONSENT_VERSION, analytics, at: new Date().toISOString() }
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(state))
  } catch {
    /* storage blocked: the choice applies to this page view only */
  }
  const win = w()
  if (analytics) {
    loadAnalytics()
  } else {
    win.gtag?.('consent', 'update', { analytics_storage: 'denied' })
    if (win.__ssAnalyticsLoaded) {
      // Scripts already on the page can't be unloaded; stop new cookies and
      // reload so the rest of the visit runs without them.
      clearAnalyticsCookies()
      window.location.reload()
    }
  }
}
