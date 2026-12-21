/**
 * Country-aware money display.
 *
 * Every amount on the site is written once, in Indian rupees, which is what
 * SiliconScale Tech bills in. Visitors outside India see the same amounts in
 * their own currency, converted at the fixed mid-market rates below and rounded.
 * Search engines and visitors in India always get the rupee original.
 *
 * To refresh the rates, change INR_PER_UNIT and RATES_AS_OF. Nothing else.
 */

export type CurrencyCode =
  | 'INR' | 'USD' | 'GBP' | 'EUR' | 'AED' | 'SAR' | 'JPY' | 'PKR' | 'CAD' | 'AUD' | 'SGD'

export const RATES_AS_OF = 'December 2026'

/** Rupees per one unit of the currency (mid-market, checked December 2026). */
const INR_PER_UNIT: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 92.3,
  GBP: 118.5,
  EUR: 99.5,
  AED: 25.13,
  SAR: 24.6,
  JPY: 0.578,
  PKR: 0.334,
  CAD: 64.1,
  AUD: 59.8,
  SGD: 70.9,
}

export const CURRENCIES: { code: CurrencyCode; label: string; prefix: string }[] = [
  { code: 'INR', label: 'Indian rupee', prefix: '₹' },
  { code: 'USD', label: 'US dollar', prefix: '$' },
  { code: 'GBP', label: 'British pound', prefix: '£' },
  { code: 'EUR', label: 'Euro', prefix: '€' },
  { code: 'AED', label: 'UAE dirham', prefix: 'AED ' },
  { code: 'SAR', label: 'Saudi riyal', prefix: 'SAR ' },
  { code: 'JPY', label: 'Japanese yen', prefix: '¥' },
  { code: 'PKR', label: 'Pakistani rupee', prefix: 'Rs ' },
  { code: 'CAD', label: 'Canadian dollar', prefix: 'CA$' },
  { code: 'AUD', label: 'Australian dollar', prefix: 'A$' },
  { code: 'SGD', label: 'Singapore dollar', prefix: 'S$' },
]

const PREFIX = Object.fromEntries(CURRENCIES.map((c) => [c.code, c.prefix])) as Record<CurrencyCode, string>
const STORAGE_KEY = 'ss-currency'

export function isCurrency(v: unknown): v is CurrencyCode {
  return typeof v === 'string' && v in INR_PER_UNIT
}

/* ------------------------------------------------------------------ detection */

const EUROZONE = new Set([
  'Amsterdam', 'Andorra', 'Athens', 'Berlin', 'Bratislava', 'Brussels', 'Busingen', 'Dublin', 'Helsinki',
  'Lisbon', 'Ljubljana', 'Luxembourg', 'Madrid', 'Malta', 'Mariehamn', 'Monaco', 'Paris', 'Riga', 'Rome',
  'San_Marino', 'Tallinn', 'Vatican', 'Vienna', 'Vilnius', 'Zagreb', 'Nicosia',
])
const CANADA = new Set([
  'Toronto', 'Vancouver', 'Edmonton', 'Winnipeg', 'Halifax', 'St_Johns', 'Regina', 'Montreal', 'Moncton',
  'Whitehorse', 'Yellowknife', 'Iqaluit', 'Goose_Bay', 'Glace_Bay', 'Swift_Current', 'Thunder_Bay',
  'Rankin_Inlet', 'Resolute', 'Cambridge_Bay', 'Inuvik', 'Dawson', 'Dawson_Creek', 'Fort_Nelson',
  'Creston', 'Atikokan', 'Blanc-Sablon', 'Nipigon', 'Rainy_River', 'Pangnirtung',
])
const USA = new Set([
  'New_York', 'Chicago', 'Denver', 'Los_Angeles', 'Phoenix', 'Anchorage', 'Detroit', 'Boise', 'Juneau',
  'Menominee', 'Metlakatla', 'Nome', 'Sitka', 'Yakutat', 'Adak', 'Honolulu', 'Indianapolis', 'Louisville',
])

/** A visitor's likely currency from the device time zone. No network call, so no flash. */
export function currencyFromTimeZone(tz: string | undefined): CurrencyCode {
  if (!tz) return 'INR'
  const [region, ...rest] = tz.split('/')
  const city = rest[rest.length - 1] ?? ''
  if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'INR'
  if (tz === 'Europe/London' || tz === 'Europe/Belfast' || tz === 'Europe/Jersey' || tz === 'Europe/Guernsey' || tz === 'Europe/Isle_of_Man') return 'GBP'
  if (region === 'Europe' && EUROZONE.has(city)) return 'EUR'
  if (tz === 'Atlantic/Canary' || tz === 'Atlantic/Madeira' || tz === 'Atlantic/Azores' || tz === 'Asia/Nicosia') return 'EUR'
  if (tz === 'Asia/Dubai') return 'AED'
  if (tz === 'Asia/Riyadh') return 'SAR'
  if (tz === 'Asia/Tokyo') return 'JPY'
  if (tz === 'Asia/Karachi') return 'PKR'
  if (tz === 'Asia/Singapore') return 'SGD'
  if (region === 'Australia') return 'AUD'
  if (region === 'America') {
    if (CANADA.has(city)) return 'CAD'
    if (USA.has(city) || rest[0] === 'Indiana' || rest[0] === 'Kentucky' || rest[0] === 'North_Dakota') return 'USD'
  }
  if (region === 'Pacific' && city === 'Honolulu') return 'USD'
  return 'INR'
}

const BOT = /bot|crawl|spider|slurp|lighthouse|headless|prerender|facebookexternalhit|whatsapp|preview/i

export function detectCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'INR'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (isCurrency(saved)) return saved
  } catch {
    /* storage can be unavailable; fall through to detection */
  }
  // Crawlers and link previews always read the rupee original.
  if (BOT.test(navigator.userAgent || '') || navigator.webdriver) return 'INR'
  try {
    return currencyFromTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
  } catch {
    return 'INR'
  }
}

export function rememberCurrency(code: CurrencyCode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* a choice that can't be saved still applies for this visit */
  }
}

/* ----------------------------------------------------------------- formatting */

function sig(n: number, digits: number, mode: 'round' | 'floor'): number {
  if (n === 0) return 0
  const mag = Math.pow(10, Math.floor(Math.log10(Math.abs(n))) - (digits - 1))
  const v = n / mag
  // tiny epsilon so 5.999999 floors to 6, not 5
  return (mode === 'floor' ? Math.floor(v + 1e-9) : Math.round(v)) * mag
}

function group(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}

/** "1.8K", "14K", "730K", "1.2M": short enough for stat tiles. */
function compact(n: number): string {
  const trim = (v: number) => String(Number(v.toFixed(1)))
  if (n >= 1e6) return `${trim(n / 1e6)}M`
  if (n >= 1e3) return `${n >= 1e4 ? Math.round(n / 1e3) : trim(n / 1e3)}K`
  return group(n)
}

const UNIT: Record<string, number> = { k: 1e3, l: 1e5, lakh: 1e5, cr: 1e7, crore: 1e7 }

/* ₹2,999 · ₹5.3K · ₹35k · ₹12.8L+ · ₹1.7 lakh+ · ₹6.7Cr+ */
const RUPEES = /₹\s?((?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d+)?)(?:(\s?)(lakh|crore|Cr|L|K|k)(?![a-z]))?(\+)?/g

/**
 * Shopify sets its own price in each market rather than converting, so where a
 * sentence quotes Shopify's India price we swap in the real local one.
 * Prices per month on yearly billing, checked December 2026.
 */
const SHOPIFY_BASIC: Partial<Record<CurrencyCode, string>> = {
  USD: '$29', GBP: '£19', CAD: 'CA$37', AUD: 'A$42', SGD: 'S$29',
}
const SHOPIFY_INDIA_PHRASE = 'Basic is ₹1,499 a month on yearly billing, plus GST'

function convertAmount(inr: number, code: CurrencyCode, short: boolean, atLeast: boolean): string {
  const raw = inr / INR_PER_UNIT[code]
  const mode = atLeast ? 'floor' : 'round'
  // Rounded-off figures ("₹12.8 lakh") are claims of "at least this much": never round them up.
  if (short) return PREFIX[code] + compact(sig(raw, 2, 'floor'))
  const v = raw < 100 ? (atLeast ? Math.floor(raw) : Math.round(raw)) : sig(raw, 3, mode)
  return PREFIX[code] + group(v)
}

/** Rewrites every rupee amount in a piece of text into the visitor's currency. */
export function localizeMoney(text: string, code: CurrencyCode): string {
  if (code === 'INR' || !text || text.indexOf('₹') === -1) return text
  let out = text
  if (out.includes(SHOPIFY_INDIA_PHRASE)) {
    const local = SHOPIFY_BASIC[code]
    out = out.replace(
      SHOPIFY_INDIA_PHRASE,
      local
        ? `Basic is ${local} a month on yearly billing, plus tax`
        : 'Basic is US$29 a month on yearly billing, plus tax',
    )
  }
  return out.replace(RUPEES, (_m, num: string, _gap: string, unit: string | undefined, plus: string | undefined) => {
    const n = Number(num.replace(/,/g, ''))
    if (!Number.isFinite(n)) return _m
    const mult = unit ? UNIT[unit.toLowerCase()] ?? 1 : 1
    return convertAmount(n * mult, code, Boolean(unit), Boolean(plus)) + (plus ?? '')
  })
}

/** Applies localizeMoney to every string inside plain data (arrays and objects). */
export function localizeDeep<T>(value: T, code: CurrencyCode): T {
  if (code === 'INR') return value
  if (typeof value === 'string') return localizeMoney(value, code) as unknown as T
  if (Array.isArray(value)) return value.map((v) => localizeDeep(v, code)) as unknown as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = localizeDeep(v, code)
    return out as T
  }
  return value
}

/**
 * For articles about Indian prices: keep the rupee figure and add the visitor's
 * currency beside it, so the India-specific numbers stay exact.
 */
export function annotateHtmlMoney(html: string, code: CurrencyCode): string {
  if (code === 'INR' || html.indexOf('₹') === -1) return html
  // Only touch text between tags, never attribute values.
  return html.replace(/>([^<]*₹[^<]*)</g, (_m, textNode: string) => {
    const annotated = textNode.replace(RUPEES, (m) => {
      const local = localizeMoney(m, code)
      return `${m} <span class="fx-approx">≈ ${local.replace(/\+$/, '')}</span>`
    })
    return `>${annotated}<`
  })
}

export function rateLine(code: CurrencyCode): string {
  if (code === 'INR') return ''
  const per = INR_PER_UNIT[code]
  const one = per >= 1 ? `${PREFIX[code].trim()}1 = ₹${Number(per.toFixed(2))}` : `₹1 = ${PREFIX[code].trim()}${Number((1 / per).toFixed(2))}`
  return `Converted from Indian rupees at ${one} (${RATES_AS_OF}). We bill in rupees.`
}
