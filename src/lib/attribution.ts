/**
 * Where a visit came from, sent along with a contact form enquiry.
 *
 * When someone lands from a Google ad (gclid, gbraid or wbraid in the URL) or
 * from a UTM-tagged link, those values are kept in sessionStorage for this tab
 * only. Nothing is sent anywhere until the visitor sends the contact form; then
 * they're saved with the enquiry, so a lead can later be matched to the ad
 * click that brought it.
 */

const KEY = 'ss-attr'
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid'] as const
const UTM = ['utm_source', 'utm_medium', 'utm_campaign'] as const

export type Attribution = {
  clickId?: string
  clickIdType?: (typeof CLICK_IDS)[number]
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  landingPage?: string
}

const clip = (v: string | null) => (v ? v.trim().slice(0, 200) : undefined)

/** Call once when the app starts. Keeps the latest ad or campaign landing of this tab. */
export function captureAttribution() {
  if (typeof window === 'undefined') return
  const q = new URLSearchParams(window.location.search)
  const type = CLICK_IDS.find((k) => q.get(k))
  const hasUtm = UTM.some((k) => q.get(k))
  if (!type && !hasUtm) return
  const attr: Attribution = {
    clickId: type ? clip(q.get(type)) : undefined,
    clickIdType: type,
    utmSource: clip(q.get('utm_source')),
    utmMedium: clip(q.get('utm_medium')),
    utmCampaign: clip(q.get('utm_campaign')),
    landingPage: window.location.pathname.slice(0, 200),
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(attr))
  } catch {
    /* storage blocked: the enquiry is sent without it */
  }
}

export function getAttribution(): Attribution {
  try {
    return (JSON.parse(sessionStorage.getItem(KEY) || 'null') as Attribution | null) ?? {}
  } catch {
    return {}
  }
}
