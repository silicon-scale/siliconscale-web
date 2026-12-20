import { ADS_CONTACT_CONVERSION, ADS_LEAD_CONVERSION, GA_ID, googleTagReady } from '@/lib/consent'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

// The Google tag runs in Consent Mode: without consent it sends cookieless
// pings only, so events can go out whatever the visitor chose.
const canSend = () => import.meta.env.PROD && typeof window !== 'undefined' && googleTagReady()

export const trackPageView = (url: string) => {
  if (!canSend()) return
  window.gtag!('event', 'page_view', {
    page_location: window.location.origin + url,
    page_path: url,
    page_title: document.title,
    send_to: GA_ID,
  })
}

/** Sends a GA4 event in production; the visitor's cookie choice decides what Google may store. */
export const trackEvent = (eventName: string, params?: Record<string, unknown>) => {
  if (!canSend()) return
  window.gtag!('event', eventName, params ?? {})
  // A sent contact form, or a tap on a WhatsApp, phone or email link, also
  // counts as a Google Ads conversion, so the campaign can see which ad clicks
  // became enquiries. No form details or contact details are sent.
  if (eventName === 'generate_lead') {
    window.gtag!('event', 'conversion', { send_to: ADS_LEAD_CONVERSION, value: 1.0, currency: 'INR' })
  } else if (eventName === 'whatsapp_click' || eventName === 'phone_click' || eventName === 'email_click') {
    window.gtag!('event', 'conversion', { send_to: ADS_CONTACT_CONVERSION, value: 1.0, currency: 'INR' })
  }
}

/** Where on the page a click happened, for lead events: nav, footer, hero, contact, ... */
function clickLocation(el: Element): string {
  const zone = el.closest('[data-track-zone], header, footer, nav, section[aria-labelledby], section[id]')
  if (!zone) return 'page'
  return (
    zone.getAttribute('data-track-zone') ||
    zone.getAttribute('aria-labelledby') ||
    zone.id ||
    zone.tagName.toLowerCase()
  )
}

/**
 * One listener for every contact link on the site: WhatsApp, email and phone
 * clicks become GA4 events (marked as key events in GA4).
 */
export function installLeadClickTracking() {
  if (typeof document === 'undefined') return () => {}
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a) return
    const href = a.getAttribute('href') || ''
    const params = { link_location: clickLocation(a), page_path: window.location.pathname }
    if (/^mailto:/i.test(href)) trackEvent('email_click', params)
    else if (/^tel:/i.test(href)) trackEvent('phone_click', params)
    else if (/wa\.me|whatsapp\.com/i.test(href)) trackEvent('whatsapp_click', params)
  }
  document.addEventListener('click', onClick, { capture: true })
  return () => document.removeEventListener('click', onClick, { capture: true })
}
