# SEO and organic growth strategy

Goal: turn siliconscale.dev from a portfolio into a channel that brings qualified enquiries from Indian and international brands that sell online.

Inputs: `SEO_AUDIT.md`, `PERFORMANCE_BASELINE.md`, `KEYWORD_RESEARCH.md`, `COMPETITOR_ANALYSIS.md`.

## Positioning in search

SiliconScale won't win "web development company" or "Shopify development company in India" in the first year; directories and large agencies own those. We win where our proof is unusual:

1. **Headless Shopify for D2C brands**: two live headless stores (Plaam, Lavvi) converting about 14–17% of visitors.
2. **Honest Shopify costs in India**: real build and running costs from client stores.
3. **Store Ops**: public monthly prices for keeping a store running.
4. **WhatsApp and website agents for stores**: a working demo on the home page.
5. **Local trust in Andhra Pradesh**: a registered business in Nellore.

## Site architecture and keyword-to-page map

One page per intent. No page targets a keyword another page owns.

| Page | Primary target | Secondary | Status |
|---|---|---|---|
| `/` | SiliconScale Tech (brand), commerce engineering studio | Shopify Partner India, headless Shopify, AI agents | Exists: retitle |
| `/services` | Shopify, web app and AI services overview | (hub linking to the pages below) | Exists: becomes a hub |
| `/services/headless-shopify` | headless shopify development / agency | hydrogen, headless shopify india, ecommerce ui ux | **New** |
| `/services/shopify-development` | shopify store development services | shopify developer hyderabad, shopify CRO services, offshore shopify developers | **New** |
| `/services/ai-agents` | ai automation agency in india | whatsapp automation for business in india, shopify ai agent | **New** |
| `/services/custom-platforms` | custom web application development | booking platform development, website development company in nellore / vijayawada | **New** |
| `/store-ops` | shopify maintenance services, store management | Care, Growth, Partner plans | **New** (from the home page section) |
| `/work`, `/work/plaam`, `/work/lavvi`, ... | "[client] case study", headless shopify examples | Proof for every service page | Exists: add Lavvi, Siri, WorkMitra |
| `/blog/shopify-store-cost-india` | shopify website development cost in india | shopify development cost, ecommerce website development cost in india | **New article** |
| `/blog/...` | Informational long tail (see `CONTENT_ROADMAP.md`) | | New |
| `/about`, `/team` | SiliconScale Tech, Pavan Sohith | founder, Nellore | Exists |
| `/contact` | contact siliconscale | | Exists |

Every service page has: a title and H1 naming the service, who it's for, what's included, process, real proof (case study links and numbers), Store Ops plans where relevant, FAQs that match People Also Ask wording, and one clear call to action. Design stays in the existing brand system; no keyword stuffing.

Internal links: home → each service page; each service page ↔ its case studies and articles; every article → one service page and the contact page; footer → service pages.

## Technical foundation (first 2 weeks)

In order, from the audit:

1. One host: `siliconscale.dev`, with `www` redirecting by 308 (Vercel domain setting, approved).
2. Pre-render every public route so the HTML carries the full text (approved).
3. Real 404s for unknown URLs.
4. Consent banner with Google Consent Mode v2; GA4 and Microsoft Clarity only after consent; cookie policy; privacy policy update.
5. Lead tracking: `generate_lead`, `whatsapp_click`, `email_click`, `phone_click`, `cta_click`; mark lead events as key events in GA4; link GA4 to Search Console.
6. Schema: `ProfessionalService` (Organization with address, area served, founder, sameAs), `Service` on service pages, `FAQPage` where FAQs are visible, `CreativeWork` for case studies; keep BreadcrumbList.
7. Metadata: titles and descriptions per the keyword map; fix the Services title first (325 impressions at 1.5% CTR).
8. Counters render their final value in HTML; alt text on content images; CLS under 0.1.
9. Resubmit the sitemap at `https://siliconscale.dev/sitemap.xml` and request indexing for key pages.

## AI search visibility (GEO and AEO)

What is well supported, and what isn't:

| Practice | Evidence | Plan |
|---|---|---|
| Rank in Google's top 10 | Ahrefs found that 76% of AI Overview citations also rank in the top 10, with a median position of 2 for the most-cited URLs | Classic SEO is the base; nothing replaces it |
| Content visible without JavaScript | AI crawlers (GPTBot, ClaudeBot, PerplexityBot) generally don't run JavaScript | Pre-rendering (fix 2) |
| Answer-first sections, short paragraphs, tables, real numbers | Repeated across industry studies of cited pages; consistent with Google's guidance on helpful content | Every page opens sections with a one-sentence answer; comparison tables in guides |
| Structured data matching visible text | Google says markup helps understanding when the content is also visible | Schema per page type, never markup for content that isn't shown |
| Consistent brand entity | Assistants resolve brands through consistent names, profiles and references | One name ("SiliconScale Tech"), matching profiles (LinkedIn, Instagram, GitHub, Clutch, Shopify), `sameAs` in schema |
| Third-party mentions | Assistants lean on reviews, directories and lists | Clutch reviews, honest listicle inclusion, guest posts |
| `llms.txt` | Proposed standard; **no evidence** that major assistants use it for ranking | Keep it accurate (cheap), don't expect results from it |

We will monitor a fixed list of prompts monthly in ChatGPT, Perplexity, Gemini, Copilot, Claude and Google AI Mode (for example "best headless Shopify agency in India", "who can build a WhatsApp order bot for my Shopify store in India") and log whether SiliconScale is mentioned or cited. This is experimental and reported as such.

## Off-page authority (white-hat only)

| Channel | Action | When |
|---|---|---|
| Clutch | Create the profile; ask Plaam, Lavvi, Siri and WorkMitra for verified reviews | Month 1 |
| Google Business Profile | Nellore service-area business, services, photos of work, reviews from clients | Month 1 |
| Shopify Partner Directory | Listing is invite-only; build toward the invite (active stores, certifications, referrals) | Ongoing |
| Client "built by" credits | Footer credit on client stores where clients agree | Month 1–2 |
| Directories with editorial review | GoodFirms, DesignRush, Upwork agency profile, Udyam/MSME listings | Month 2 |
| Guest writing and PR | Practical articles for Indian D2C and Shopify communities; founder story for local and startup press | Month 2–6 |
| Communities | Shopify Community, Reddit r/shopify and r/IndianEcommerce, LinkedIn posts with real numbers | Ongoing |

Never: bought links, link exchanges at scale, private blog networks, fake or incentivised reviews.

## Measurement

Reporting: a Looker Studio dashboard on GA4 and Search Console (setup in `ANALYTICS_SETUP.md`), reviewed monthly in `SEO_PROGRESS.md`.

| KPI | Baseline (Dec 2026) | 30 days | 60 days | 90 days | 6 months | 12 months |
|---|---|---|---|---|---|---|
| Pages indexed (of sitemap) | 3 of 14 | All core pages | All core + new service pages | 20+ | 35+ | 60+ |
| Non-brand queries with impressions | 0 | First appear | 25+ | 75+ | 250+ | 750+ |
| Organic clicks per month | about 5 | 20 | 40 | 80 | 250 | 750 |
| "silicon scale" position | 4.5 | 1–2 | 1 | 1 | 1 | 1 |
| Keywords in top 10 (priority 1 list) | 0 | 0 | 2 | 5 | 12 | 25 |
| Organic leads (form, WhatsApp, email) per month | Not tracked | Tracked | 1 | 2–3 | 5–8 | 12–20 |
| Clutch / Google reviews | 0 | 3 | 5 | 6+ | 10+ | 15+ |
| Referring domains | Unknown (no tool) | Baseline set | +5 | +10 | +25 | +50 |
| CWV (mobile) | CLS 0.14, LCP 2.6 s | CLS < 0.1, LCP < 2.5 s | All good | All good | All good | All good |

These are targets, not promises: rankings depend on Google and competitors. If a milestone is missed two months in a row, the monthly review records why and what changes.
