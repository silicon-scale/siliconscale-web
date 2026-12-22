/**
 * Puts a language onto the rendered page.
 *
 * The site's copy is written in English inside its components. For another
 * language we keep those components untouched and swap each piece of text for
 * its translation as it reaches the page, before the browser paints it. English
 * visitors never load or run any of this.
 *
 * A "piece" is a whole element when it holds only text ("Serving 2,900+
 * customers"), or a single run of text when it sits beside other elements.
 * Product mock-ups (chat demos, dashboards) are marked data-no-i18n and stay as
 * they are: they are pictures of English-language screens.
 */

import { localizeTranslated, moneyOrigins } from '../lib/currency'
import { normKey, type Dictionary } from './dom-key'

export { normKey, type Dictionary }

/* Product mock-ups and live chat threads: pictures of English-language screens. */
const MOCKUPS =
  '.hs-stage, .sv-scene, .sv-flow, .hp-canvas, .hp-orders, .hb-feed, .hb-flow-track, .hb-serp, .hb-pipe, ' +
  '.ad-phone, .ad-browser, .ad-log-list, .ad-thread, .la-text, .la-caption'
/* data-i18n-done marks text a component has already translated itself (headlines, menus). */
const SKIP = `[data-no-i18n], [data-i18n-done], script, style, svg, code, pre, textarea, noscript, ${MOCKUPS}`
const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'] as const
const LETTERS = /[A-Za-z]/

/*
 * In right-to-left text a figure such as "100+", "14–17%" or "$13K+" would have its
 * sign flipped to the other side. Each is wrapped in isolate marks so it reads
 * left to right, as a figure should.
 */
const LTR_RUN =
  /(?:US\$|CA\$|MX\$|A\$|S\$|R\$|AED\s|SAR\s|Rs\s|[$€£¥₩₹])\s?\d[\d,.]*(?:\s?(?:lakh|crore|Cr|[KMLk])(?![a-z]))?\+?|\+?\d[\d,.\s]*(?:[–-]\d[\d,.]*)?[%+]+|\+\d[\d\s]{6,}/g
const isolateLtr = (text: string) => text.replace(LTR_RUN, (m) => `\u2066${m.trimEnd()}\u2069${m.slice(m.trimEnd().length)}`)

export function installDomTranslator(root: HTMLElement, dict: Dictionary, onMiss?: (key: string) => void) {
  const orig = new WeakMap<Text, string>()
  const written = new WeakMap<Text, string>()
  const attrOrig = new WeakMap<Element, Map<string, { orig: string; written: string }>>()

  const rtl = document.documentElement.dir === 'rtl'
  const done = (text: string) => (rtl ? isolateLtr(text) : text)

  const lookup = (key: string): string | undefined => {
    if (!key) return undefined
    if (!LETTERS.test(key)) {
      // A bare figure: nothing to translate, but it may need its direction kept.
      const fixed = rtl ? isolateLtr(key) : key
      return fixed === key ? undefined : fixed
    }
    const hit = dict[key]
    if (hit !== undefined) return done(hit)
    // Prices already shown in the visitor's currency: find the rupee original,
    // translate that, then convert the amounts inside the translation.
    for (const origin of moneyOrigins(key)) {
      const viaOrigin = dict[origin]
      if (viaOrigin !== undefined) return done(localizeTranslated(viaOrigin, origin))
    }
    onMiss?.(key)
    // A short untranslated figure such as "4–6h" or "$1.9K+" still has to read left to right.
    if (rtl && key.length <= 20 && /\d/.test(key) && !/[\u0590-\u08FF]/.test(key)) return `\u2066${key}\u2069`
    return undefined
  }

  const source = (t: Text): string => {
    const now = t.nodeValue ?? ''
    if (!orig.has(t) || now !== written.get(t)) orig.set(t, now) // first sight, or React wrote new text
    return orig.get(t) as string
  }

  const put = (t: Text, value: string) => {
    written.set(t, value)
    if (t.nodeValue !== value) t.nodeValue = value
  }

  const skipped = (el: Element | null) => !el || !!el.closest(SKIP)

  function translateParent(parent: Element) {
    if (skipped(parent)) return
    const kids = Array.from(parent.childNodes)
    const texts = kids.filter((n): n is Text => n.nodeType === Node.TEXT_NODE)
    if (!texts.length) return
    const onlyText = kids.every((n) => n.nodeType === Node.TEXT_NODE || n.nodeType === Node.COMMENT_NODE)

    if (onlyText && texts.length > 1) {
      // Several runs React keeps apart ("Trusted by ", "5", " brands") read as one sentence.
      const sources = texts.map(source)
      const whole = sources.join('')
      const tr = lookup(normKey(whole))
      if (tr !== undefined) {
        const lead = whole.match(/^\s*/)?.[0] ?? ''
        const tail = whole.match(/\s*$/)?.[0] ?? ''
        texts.forEach((t, i) => put(t, i === 0 ? lead + tr + tail : ''))
      } else {
        texts.forEach((t, i) => put(t, sources[i]))
      }
      return
    }

    for (const t of texts) {
      const src = source(t)
      const tr = lookup(normKey(src))
      if (tr === undefined) {
        put(t, src)
        continue
      }
      const lead = src.match(/^\s*/)?.[0] ?? ''
      const tail = src.match(/\s*$/)?.[0] ?? ''
      put(t, lead + tr + tail)
    }
  }

  function translateAttrs(el: Element) {
    // A textarea's typed text is never touched, but its placeholder is part of the page.
    if (el.closest(`[data-no-i18n], [data-i18n-done], ${MOCKUPS}`)) return
    for (const name of ATTRS) {
      const now = el.getAttribute(name)
      if (now === null) continue
      let map = attrOrig.get(el)
      if (!map) attrOrig.set(el, (map = new Map()))
      let rec = map.get(name)
      if (!rec || now !== rec.written) map.set(name, (rec = { orig: now, written: now }))
      const tr = lookup(normKey(rec.orig))
      const next = tr ?? rec.orig
      rec.written = next
      if (now !== next) el.setAttribute(name, next)
    }
  }

  function sweep(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement) translateParent(node.parentElement)
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    const el = node as Element
    if (skipped(el)) return
    const parents = new Set<Element>()
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement) parents.add(n.parentElement)
    }
    parents.forEach(translateParent)
    translateAttrs(el)
    el.querySelectorAll('[placeholder], [aria-label], [alt], [title]').forEach(translateAttrs)
  }

  const observer = new MutationObserver((records) => {
    const parents = new Set<Element>()
    for (const r of records) {
      if (r.type === 'characterData') {
        const t = r.target as Text
        if (t.nodeValue !== written.get(t) && t.parentElement) parents.add(t.parentElement)
      } else if (r.type === 'attributes') {
        translateAttrs(r.target as Element)
      } else {
        r.addedNodes.forEach(sweep)
        // a sibling arriving or leaving can change whether an element is "text only"
        if (r.target.nodeType === Node.ELEMENT_NODE) parents.add(r.target as Element)
      }
    }
    parents.forEach(translateParent)
  })

  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...ATTRS],
  })
  sweep(root)
  return () => observer.disconnect()
}
