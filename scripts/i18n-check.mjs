#!/usr/bin/env node
/**
 * Checks every language file in src/i18n/locales against the Telugu file,
 * which holds the full list of strings.
 *
 *   node scripts/i18n-check.mjs          all languages
 *   node scripts/i18n-check.mjs hi ta    only these
 *
 * Strings listed in src/i18n/india-only.json belong to pages published in
 * English, Telugu, Hindi and Tamil only (pricing), so the other languages are
 * not asked for them.
 *
 * It fails on: a missing or empty string, highlight markers ([[ ]], {{ }}) or
 * placeholders ({rate}) that do not match the English, a rupee amount that was
 * changed (the site can only convert amounts it can find), and non-Western digits.
 */
import { readFileSync, readdirSync } from "node:fs"

const DIR = "src/i18n/locales"
const source = Object.keys(JSON.parse(readFileSync(`${DIR}/te.json`, "utf8")))
const INDIA_ONLY = new Set(JSON.parse(readFileSync("src/i18n/india-only.json", "utf8")))
const INDIA_LOCALES = new Set(["te", "hi", "ta"])
const wanted = process.argv.slice(2)
const files = readdirSync(DIR)
  .filter((f) => f.endsWith(".json") && f !== "en-gb.json") // UK English only overrides what differs
  .map((f) => f.slice(0, -5))
  .filter((l) => !wanted.length || wanted.includes(l))

const NATIVE_UNITS = new Set(["hi", "ta", "ur", "te"])
const RUPEE = /₹\s?(?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d+)?(?:\s?(?:lakh|crore|Cr|L|K|k)(?![a-z]))?\+?/g
const count = (s, re) => (s.match(re) || []).length
let failed = false

for (const locale of files) {
  const dict = JSON.parse(readFileSync(`${DIR}/${locale}.json`, "utf8"))
  const errors = []
  const keys = INDIA_LOCALES.has(locale) ? source : source.filter((k) => !INDIA_ONLY.has(k))
  for (const key of keys) {
    const v = dict[key]
    if (typeof v !== "string" || !v.trim()) {
      errors.push(`missing: ${JSON.stringify(key)}`)
      continue
    }
    for (const [open, close] of [["[[", "]]"], ["{{", "}}"]]) {
      const n = key.split(open).length - 1
      if (v.split(open).length - 1 !== n || v.split(close).length - 1 !== n) errors.push(`markers ${open}${close}: ${JSON.stringify(key)}`)
    }
    if (!key.includes("{{")) for (const ph of key.match(/\{[a-z]+\}/g) || []) if (!v.includes(ph)) errors.push(`placeholder ${ph}: ${JSON.stringify(key)}`)
    for (const tok of key.match(RUPEE) || []) {
      if (v.includes(tok)) continue
      if (NATIVE_UNITS.has(locale) && v.includes(tok.match(/₹\s?[\d,.]*\d/)[0])) continue
      errors.push(`rupee amount ${tok} changed: ${JSON.stringify(key)}`)
    }
    if (count(v, /₹/g) !== count(key, /₹/g)) errors.push(`rupee signs differ: ${JSON.stringify(key)}`)
    if (/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u0BE6-\u0BEF]/.test(v)) errors.push(`non-Western digits: ${JSON.stringify(key)}`)
  }
  console.log(`${locale.padEnd(6)} ${keys.length - errors.filter((e) => e.startsWith("missing")).length}/${keys.length} strings, ${errors.length} problems`)
  errors.slice(0, 20).forEach((e) => console.log("  " + e))
  if (errors.length) failed = true
}
process.exit(failed ? 1 : 0)
