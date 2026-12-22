/**
 * The things our pages are about, with a public page that identifies each
 * one. Used in JSON-LD (`about`, `knowsAbout`) so search engines and AI
 * assistants read "Shopify" as the company, not as a word.
 * Edge-safe: plain data, no imports. Every URL here was checked to resolve.
 */

export type KnownEntity = {
  name: string
  /** Matched against a post's title and tags. */
  match: RegExp
  sameAs: string[]
}

export const KNOWN_ENTITIES: KnownEntity[] = [
  {
    name: "Shopify",
    match: /\bshopify\b/i,
    sameAs: ["https://en.wikipedia.org/wiki/Shopify", "https://www.shopify.com/"],
  },
  {
    name: "Headless commerce",
    match: /\bheadless\b/i,
    sameAs: ["https://en.wikipedia.org/wiki/Headless_commerce"],
  },
  {
    name: "Razorpay",
    match: /\brazorpay\b/i,
    sameAs: ["https://razorpay.com/"],
  },
  {
    name: "WhatsApp",
    match: /\bwhatsapp\b/i,
    sameAs: ["https://en.wikipedia.org/wiki/WhatsApp"],
  },
  {
    name: "WooCommerce",
    match: /\bwoocommerce\b/i,
    sameAs: ["https://en.wikipedia.org/wiki/WooCommerce"],
  },
  {
    name: "Unified Payments Interface",
    match: /\bupi\b/i,
    sameAs: ["https://en.wikipedia.org/wiki/Unified_Payments_Interface"],
  },
]

export function entityThing(entity: KnownEntity): Record<string, unknown> {
  return { "@type": "Thing", name: entity.name, sameAs: [...entity.sameAs] }
}

/** Entities named in the given text, in registry order. */
export function entitiesIn(text: string): KnownEntity[] {
  return KNOWN_ENTITIES.filter((e) => e.match.test(text))
}

export function entityByName(name: string): KnownEntity | undefined {
  return KNOWN_ENTITIES.find((e) => e.name === name)
}
