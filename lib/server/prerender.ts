import { marked } from "marked"

import { escapeHtml } from "./seo.js"
import { PRERENDERED } from "./prerender-content.js"

/**
 * Server-rendered content for crawlers that don't run JavaScript.
 *
 * The middleware puts this inside #root. Visitors with JavaScript never see it:
 * an inline script in index.html adds the `js` class (which hides
 * #ss-prerender) before first paint, and React replaces #root's contents on
 * mount. It is the same content React renders, so it is not cloaking.
 */

// The same links the site's own menu and footer carry (src/components/Footer.tsx), so a crawler
// reading this first HTML can reach every main page without running the app.
const NAV: [string, string][] = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/pricing", "Pricing"],
  ["/work", "Work"],
  ["/about", "About"],
  ["/blog", "Blog"],
  ["/team", "Team"],
  ["/contact", "Contact"],
]

const SERVICES: [string, string][] = [
  ["/services/shopify-development", "Shopify development"],
  ["/services/headless-shopify", "Headless Shopify stores"],
  ["/services/store-ops", "Store Ops plans"],
  ["/whatsapp-agent", "WhatsApp ordering agent"],
  ["/tool-stack", "Tool stack"],
]

const FOOT: [string, string][] = [
  ["/privacy", "Privacy policy"],
  ["/cookies", "Cookie policy"],
  ["/terms", "Terms of service"],
]

function chrome(content: string): string {
  const nav = NAV.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")
  const foot = FOOT.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")
  const services = SERVICES.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")
  return (
    `<div id="ss-prerender">` +
    `<header><a href="/">SiliconScale Tech</a><nav aria-label="Main"><ul>${nav}</ul></nav></header>` +
    `<main>${content}</main>` +
    `<footer><p>SiliconScale Tech, commerce engineering studio and Shopify Partner. Nellore, Andhra Pradesh, India.</p>` +
    `<nav aria-label="Services"><ul>${services}</ul></nav>` +
    `<p><a href="mailto:contact@siliconscale.dev">contact@siliconscale.dev</a></p><ul>${foot}</ul></footer>` +
    `</div>`
  )
}

export function injectPrerender(html: string, content: string): string {
  if (!content) return html
  return html.replace(/<div id="root">\s*<\/div>/, `<div id="root">${chrome(content)}</div>`)
}

export function prerenderedFor(pathname: string): string {
  return PRERENDERED[pathname] ?? ""
}

/** A blog post, rendered from the same markdown the React page uses. */
export function renderBlogPost(post: {
  title: string
  excerpt?: string
  content?: string
  published_at?: string | null
  updated_at?: string | null
}): string {
  // Dates are shown as the calendar day in India, whatever zone the edge runs in.
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
  const published = post.published_at
    ? `<time datetime="${escapeHtml(post.published_at)}">${fmt(post.published_at)}</time>`
    : ""
  const updated =
    post.published_at && post.updated_at && fmt(post.updated_at) !== fmt(post.published_at) && post.updated_at > post.published_at
      ? `. Updated <time datetime="${escapeHtml(post.updated_at)}">${fmt(post.updated_at)}</time>`
      : ""
  const date = published ? `<p>By SiliconScale Tech, ${published}${updated}</p>` : ""
  // Drop raw HTML in the markdown; crawlers only need the text and structure.
  const body = post.content
    ? String(
        marked.parse(
          post.content
            // Keep figures as images with captions, then drop any other raw HTML.
            .replace(
              /<figure>\s*<img[^>]*?src="([^"]+)"[^>]*?alt="([^"]*)"[^>]*>\s*<figcaption>([\s\S]*?)<\/figcaption>\s*<\/figure>/g,
              (_m, src: string, alt: string, cap: string) => `![${alt}](${src})\n\n*${cap.replace(/<[^>]*>/g, "")}*`,
            )
            .replace(/<[^>]*>/g, ""),
          { async: false },
        ),
      )
    : `<p>${escapeHtml(post.excerpt ?? "")}</p>`
  return `<article><p><a href="/blog">Blog</a></p><h1>${escapeHtml(post.title)}</h1>${date}${body}</article>`
}

/** The blog index: one link per published post. */
export function renderBlogIndex(posts: { slug: string; title: string; excerpt: string }[]): string {
  const items = posts
    .map(
      (p) =>
        `<li><h2><a href="/blog/${encodeURIComponent(p.slug)}">${escapeHtml(p.title)}</a></h2><p>${escapeHtml(p.excerpt)}</p></li>`,
    )
    .join("")
  return `<section><h1>Blog</h1><p>Practical notes on Shopify builds, commerce and AI agents from the SiliconScale Tech team.</p><ul>${items}</ul></section>`
}

export const NOT_FOUND_CONTENT =
  `<section><h1>This page is missing a piece.</h1><p>The page you were looking for doesn't exist or has moved.</p>` +
  `<p><a href="/">Go to the home page</a> or <a href="/services">see our services</a>.</p></section>`
