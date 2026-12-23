#!/usr/bin/env node
/**
 * Snapshot the rendered content of each public page into
 * lib/server/prerender-content.ts, which the edge middleware puts inside
 * #root so crawlers that don't run JavaScript (Bing, AI assistants, link
 * previews) see the page's real text. React replaces it on load.
 *
 * Run after changing page copy:  npm run prerender
 * (builds the site, serves it with `vite preview`, renders each route in
 * headless Chrome and keeps only clean, semantic HTML.)
 */
import { spawn, execSync } from "node:child_process"
import { writeFileSync, existsSync, readFileSync, mkdirSync } from "node:fs"
import puppeteer from "puppeteer"

const PORT = 4317
const BASE = `http://127.0.0.1:${PORT}`
const ROUTES = [
  "/",
  "/about",
  "/services",
  "/work",
  "/contact",
  "/team",
  "/pricing",
  "/tool-stack",
  "/whatsapp-agent",
  "/services/shopify-development",
  "/services/headless-shopify",
  "/services/store-ops",
  "/services/shopify-developer-nellore",
  "/privacy",
  "/terms",
  "/cookies",
  "/work/plaam",
  "/work/etcetera",
  "/work/medfarer",
  "/work/micronano-rnd",
]
const OUT = "lib/server/prerender-content.ts"

/*
 * Other languages. Each gets public/i18n/<code>.json holding the translated
 * title, description and crawler text of every translated page; the edge
 * middleware reads that file when it answers /<code>/….
 *
 *   npm run prerender                     everything
 *   npm run prerender -- --langs=hi,ta    only these languages (English untouched)
 */
const localesSource = readFileSync("lib/server/locales.ts", "utf8")
const listOf = (name) =>
  JSON.parse(localesSource.match(new RegExp(`export const ${name} = (\\[[\\s\\S]*?\\]) as const`))[1].replace(/,\s*\]/, "]"))
const ALL_LOCALES = listOf("LOCALES")
const LOCALIZED_PATHS = listOf("LOCALIZED_PATHS")
// Pages published in the Indian languages only (pricing): see lib/server/locales.ts.
const INDIA_LOCALES = listOf("INDIA_LOCALES")
const INDIA_ONLY_PATHS = listOf("INDIA_ONLY_PATHS")
const pathsFor = (code) => (INDIA_LOCALES.includes(code) ? [...LOCALIZED_PATHS, ...INDIA_ONLY_PATHS] : LOCALIZED_PATHS)
const langsArg = process.argv.find((a) => a.startsWith("--langs="))
const LANGS = langsArg ? langsArg.slice(8).split(",").filter((l) => ALL_LOCALES.includes(l)) : ALL_LOCALES
const ENGLISH = !langsArg

/* The one-line offer shown to visitors whose location suggests another language. */
const prompts = {}
for (const code of ALL_LOCALES) {
  const file = `src/i18n/locales/${code}.json`
  if (!existsSync(file)) continue
  const dict = JSON.parse(readFileSync(file, "utf8"))
  if (dict["@prompt"] && dict["@prompt.go"]) prompts[code] = { text: dict["@prompt"], go: dict["@prompt.go"] }
}
writeFileSync("src/i18n/prompts.json", JSON.stringify(prompts, null, 1) + "\n")

if (!process.argv.includes("--no-build")) execSync("npx vite build", { stdio: "inherit" })

const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  stdio: "ignore",
  detached: true,
})
const stop = () => {
  try {
    process.kill(-server.pid)
  } catch {}
}
process.on("exit", stop)

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE)
      if (r.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error("vite preview did not start")
}

const executablePath = ["/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(
  (p) => existsSync(p),
)

/** Runs in the page: walk #main-content and keep only semantic structure. */
function extract() {
  const KEEP = new Set([
    "H1", "H2", "H3", "H4", "H5", "H6", "P", "UL", "OL", "LI", "A", "IMG", "BLOCKQUOTE",
    "STRONG", "EM", "B", "I", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "DL", "DT", "DD",
    "FIGURE", "FIGCAPTION", "SECTION", "ARTICLE", "HEADER", "ADDRESS", "TIME", "BR",
  ])
  const DROP = new Set(["SCRIPT", "STYLE", "SVG", "CANVAS", "VIDEO", "IFRAME", "BUTTON", "FORM", "NOSCRIPT", "TEMPLATE", "INPUT", "TEXTAREA", "SELECT"])
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  const seen = new Set()

  function walk(node) {
    if (node.nodeType === 3) return esc(node.textContent.replace(/\s+/g, " "))
    if (node.nodeType !== 1) return ""
    const el = node
    if (DROP.has(el.tagName)) return ""
    if (el.getAttribute("aria-hidden") === "true") return ""
    const cs = getComputedStyle(el)
    if (cs.display === "none" || cs.visibility === "hidden") return ""
    if (el.classList.contains("sr-only") && !/^H[1-6]$/.test(el.tagName)) return ""

    const tag = el.tagName
    // Animated headings hide their letters and carry the text in aria-label.
    if (/^H[1-6]$/.test(tag) && el.getAttribute("aria-label")) {
      const lower = tag.toLowerCase()
      return `<${lower}>${esc(el.getAttribute("aria-label"))}</${lower}>`
    }
    const inner = Array.from(el.childNodes).map(walk).join("")
    if (!KEEP.has(tag)) return inner
    if (tag === "BR") return "<br>"
    if (tag === "IMG") {
      const alt = (el.getAttribute("alt") || "").trim()
      if (!alt) return ""
      const src = el.currentSrc || el.src
      if (!src || src.startsWith("data:")) return ""
      const path = src.startsWith(location.origin) ? src.slice(location.origin.length) : src
      return `<img src="${esc(path)}" alt="${esc(alt)}" loading="lazy">`
    }
    const text = inner.replace(/<[^>]+>/g, "").trim()
    if (!text) return ""
    // Marquees and repeated tickers: keep the first copy of a block only.
    if (/^(P|LI|H[1-6]|BLOCKQUOTE)$/.test(tag)) {
      const key = tag + ":" + text
      if (seen.has(key)) return ""
      seen.add(key)
    }
    if (tag === "A") {
      const href = el.getAttribute("href") || ""
      if (!href || href.startsWith("javascript:")) return inner
      return `<a href="${esc(href)}">${inner.trim()}</a>`
    }
    const lower = tag.toLowerCase()
    return `<${lower}>${inner.trim()}</${lower}>`
  }

  const main = document.querySelector("#main-content") || document.querySelector("#root")
  return walk(main)
    .replace(/<(section|article|header)>\s*<\/\1>/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/>\s+</g, "><")
    .trim()
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(400, innerHeight * 0.7)
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 140))
    }
    window.scrollTo(0, 0)
  })
}

try {
  await waitForServer()
  const browser = await puppeteer.launch({ headless: true, executablePath, args: ["--no-sandbox"] })
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900 })
  // Reduced motion: counters and reveals settle at their final state.
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])
  const out = {}
  for (const route of ENGLISH ? ROUTES : []) {
    const res = await page.goto(BASE + route, { waitUntil: "networkidle0", timeout: 60000 })
    if (!res || !res.ok()) {
      console.warn(`skip ${route}: ${res?.status()}`)
      continue
    }
    await new Promise((r) => setTimeout(r, 2500)) // intro loader
    await scrollThrough(page)
    await new Promise((r) => setTimeout(r, 800))
    const notFound = await page.evaluate(() => /page not found|404/i.test(document.querySelector("h1")?.textContent || ""))
    if (notFound) {
      console.warn(`skip ${route}: renders the not-found page`)
      continue
    }
    const html = await page.evaluate(extract)
    out[route] = html
    console.log(`${route.padEnd(22)} ${String(html.length).padStart(6)} chars`)
  }
  // Translated pages: text, title and description as the page itself renders them.
  const fast = await browser.newPage()
  await fast.setViewport({ width: 1440, height: 900 })
  await fast.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])
  await fast.evaluateOnNewDocument(() => {
    try {
      sessionStorage.setItem("ss-intro-seen", "1")
    } catch {}
  })
  mkdirSync("public/i18n", { recursive: true })
  for (const code of LANGS) {
    if (!existsSync(`src/i18n/locales/${code}.json`)) {
      console.warn(`skip ${code}: no text file yet`)
      continue
    }
    const data = { meta: {}, content: {} }
    const paths = pathsFor(code)
    for (const path of paths) {
      const route = path === "/" ? `/${code}` : `/${code}${path}`
      const res = await fast.goto(BASE + route, { waitUntil: "networkidle0", timeout: 60000 })
      if (!res || !res.ok()) {
        console.warn(`skip ${route}: ${res?.status()}`)
        continue
      }
      await new Promise((r) => setTimeout(r, 500))
      await scrollThrough(fast)
      await new Promise((r) => setTimeout(r, 500))
      // Links to pages that exist in English only point straight at the English address.
      data.content[path] = (await fast.evaluate(extract)).replace(
        new RegExp(`href="/${code}(/[^"#?]*)`, "g"),
        (m, inner) => (paths.includes(inner) ? m : `href="${inner}`),
      )
      data.meta[path] = await fast.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
      }))
    }
    writeFileSync(`public/i18n/${code}.json`, JSON.stringify(data))
    const size = JSON.stringify(data).length
    console.log(`${code.padEnd(6)} ${Object.keys(data.content).length} pages ${String(Math.round(size / 1024)).padStart(4)} KB`)
  }
  await browser.close()

  if (!ENGLISH) {
    stop()
    process.exit(0)
  }

  const body =
    `/* Generated by scripts/prerender.mjs on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand; run \`npm run prerender\`. */\n` +
    `export const PRERENDERED: Record<string, string> = ${JSON.stringify(out, null, 2)}\n`
  writeFileSync(OUT, body)
  console.log(`wrote ${OUT}`)
} finally {
  stop()
}
process.exit(0)
