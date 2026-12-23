#!/usr/bin/env node
/**
 * Lists the English text on the translated pages that a language file does not
 * cover yet. Use it to start a new language or to catch copy added since the
 * last translation.
 *
 *   npx vite build && npx vite preview --host 127.0.0.1 --port 4321 &
 *   node scripts/i18n-extract.mjs te        # prints the untranslated strings as JSON
 *
 * It opens every page in LOCALIZED_PATHS at desktop and phone width, scrolls
 * through it, and reads the misses the page's translation layer recorded.
 */
import puppeteer from "puppeteer"

const locale = process.argv[2] ?? "te"
const BASE = process.env.I18N_BASE ?? "http://127.0.0.1:4321"
const ROUTES = ["/", "/services", "/services/shopify-development", "/services/headless-shopify", "/services/store-ops", "/whatsapp-agent", "/work", "/about", "/team", "/contact", "/pricing"]

const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--disable-gpu"] })
const misses = new Set()
for (const [width, height, isMobile] of [[1440, 900, false], [390, 844, true]]) {
  for (const route of ROUTES) {
    const page = await browser.newPage()
    await page.setViewport({ width, height, isMobile, hasTouch: isMobile })
    await page.evaluateOnNewDocument(() => sessionStorage.setItem("ss-intro-seen", "1"))
    await page.goto(`${BASE}/${locale}${route === "/" ? "" : route}`, { waitUntil: "networkidle2", timeout: 60000 })
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < total + 2000; y += 600) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await new Promise((r) => setTimeout(r, 220))
    }
    for (const key of await page.evaluate(() => Array.from(window.__ssI18nMisses ?? []))) misses.add(key)
    await page.close()
  }
}
await browser.close()
console.log(JSON.stringify([...misses].sort(), null, 1))
