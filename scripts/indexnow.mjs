// Tells Bing, Yandex, Seznam and Naver (IndexNow) that pages changed, so they
// recrawl quickly. Google does not use IndexNow; it reads the sitemap.
//
// Usage: npm run indexnow                 (every URL in the live sitemap)
//        npm run indexnow -- /blog/a /services/b   (only these paths)
//
// The key is public by design: IndexNow checks that
// https://siliconscale.dev/<key>.txt contains it.

const HOST = "siliconscale.dev"
const SITE = `https://${HOST}`
const KEY = "bcaf1a5b035c7846d21f3239594f9426"

async function sitemapUrls() {
  const res = await fetch(`${SITE}/sitemap.xml`)
  if (!res.ok) throw new Error(`sitemap.xml returned ${res.status}`)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
}

const args = process.argv.slice(2)
const urls = args.length
  ? args.map((p) => (p.startsWith("http") ? p : `${SITE}${p.startsWith("/") ? "" : "/"}${p}`))
  : await sitemapUrls()

if (!urls.length) {
  console.error("No URLs to submit.")
  process.exit(1)
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
})

// 200 = accepted, 202 = accepted and key check pending.
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URL(s)`)
if (res.status >= 300) {
  console.log(await res.text())
  process.exit(1)
}
