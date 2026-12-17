# SEO implementation log

Every change made for SEO, why it was made, what it should do, and how to tell. Branch `seo/foundation`, commit `bd427b7` (18 December 2026). Not live until merged to main.

## 1. Crawlable HTML for every page (pre-render)

- **What:** `npm run prerender` builds the site, opens each public route in headless Chrome and saves clean semantic HTML (headings, text, links, images with alt) to `lib/server/prerender-content.ts`. The edge middleware places it inside `#root` as `<div id="ss-prerender">` with a simple nav and footer. Blog posts are rendered from the same database markdown; the blog index lists published posts from the database.
- **Why:** The server sent an empty `<div id="root">` to every crawler. Google renders JavaScript later and less reliably; Bing, link previews and AI assistants (ChatGPT, Claude, Perplexity crawlers) mostly don't run it at all, so they saw no content.
- **Visitors:** unaffected. An inline script adds the `js` class before first paint (CSS hides `#ss-prerender`) and React replaces the contents on mount. The content matches what React renders, so it is not cloaking.
- **Keep it current:** run `npm run prerender` after changing page copy and commit the regenerated file. Blog content needs nothing; it comes from the database on each request.
- **Measure:** `curl -s https://siliconscale.dev/services | grep -c "<h1>"` returns 1; Search Console → URL Inspection → *View crawled page* shows the text; Bing Webmaster Tools indexes the pages.

## 2. Real 404s

- **What:** The middleware now handles every document path. Unknown paths, unknown case studies and unpublished blog slugs return status 404 with `noindex` and no canonical. React still shows the designed not-found page.
- **Why:** Every made-up URL returned 200, which Google treats as soft 404s and wastes crawl on.
- **Measure:** `curl -sI https://siliconscale.dev/xyz` → `HTTP/2 404`; Search Console *Soft 404* count stays at 0.

## 3. Titles and descriptions

| Page | New title | Why |
|---|---|---|
| Home | SiliconScale Tech \| Headless Shopify, Platforms & AI Agents | Brand first (brand queries are most of today's clicks), then the three services |
| Services | Shopify & Headless Commerce Development \| SiliconScale | Was getting 325 impressions at position 6 with 1.5% CTR; the title now matches the queries |
| About | About SiliconScale Tech — Commerce Engineering Studio | Matches the new positioning |
| Work | Shopify & Commerce Case Studies \| SiliconScale | Names the proof, with real numbers in the description |
| Plaam | Plaam: Headless Shopify Case Study \| SiliconScale | Was "PLAAM Case Study" |
| Cookies | Cookie Policy — SiliconScale | New page |

Descriptions use verified figures only (Plaam 14–17% conversion, ₹12.8 lakh+ sold). `og:site_name` and author are now "SiliconScale Tech". **Measure:** Services CTR in Search Console, aiming for 3%+ in 60 days.

## 4. Structured data

- **Organization → ProfessionalService** (home, about, services, team): description, slogan, logo, image, email, founding date, founder, Nellore address, areaServed India + worldwide, knowsAbout, sameAs for all four social profiles. Same `@id` everywhere, so Google sees one entity.
- **WebSite** with `@id`, `inLanguage: en-IN` and publisher reference.
- **Services:** an ItemList of five `Service` items (headless Shopify, custom platforms, AI agents, integrations, Store Ops), each linked to its section.
- **BreadcrumbList** names fixed to short labels (they were taking the whole title).
- **BlogPosting** author/publisher renamed to SiliconScale Tech with the organisation `@id`.
- **Measure:** Rich Results Test and validator.schema.org show no errors; Search Console *Breadcrumbs* report.

## 5. Consent-first analytics and lead tracking

See `ANALYTICS_SETUP.md`. GA4 previously loaded for every visitor without consent; it now waits for consent (Consent Mode v2, basic). Lead events added: `generate_lead`, `whatsapp_click`, `email_click`, `phone_click`. New `/cookies` page, cookie settings in the footer, privacy policy sections 3, 4 and 9 updated (GA4, Clarity, EmailJS, Vercel, DPDP Act 2023, GDPR). *The policy wording is a sensible draft, not legal advice.*

## 6. Content fixes

- **Counters:** `useCount`, `CountUp` and `CountUpNumber` now start at the final value. Before, the HTML and any non-scrolling crawler saw "₹0" and "0%".
- **Alt text:** descriptive alt on team portraits, about-page screenshots, Plaam case-study shots and the Siri / WorkMitra store screenshots. Logos and icons beside their names stay decorative (`alt=""`), which is correct for accessibility.
- **llms.txt** rewritten around the commerce positioning, with verified facts, live clients and service anchors. (There is no evidence that AI assistants read llms.txt yet; it is cheap to keep.)

## Not changed, deliberately

- No visual design changes besides the cookie banner (bottom-right on desktop, full-width bottom sheet on mobile, Sora, brand colours, equal-size Accept and Reject).
- No new runtime dependencies (`marked` and `puppeteer` were already in the project).
- CLS: PageSpeed reported 0.14 on mobile, but a local trace shows ~0. Re-test with PageSpeed Insights after launch before changing anything.

## Waiting on you

1. Vercel: make `siliconscale.dev` the primary domain and redirect `www` to it (308). All canonicals already point to the bare domain.
2. Search Console: resubmit the sitemap and request indexing for /, /services, /work and /work/plaam.
3. GA4 key events, GA4 ↔ Search Console link, data retention (see ANALYTICS_SETUP.md).
4. Clarity project and `VITE_CLARITY_ID`.
5. Google Ads payments profile (account 796-857-9674) to unlock Keyword Planner volumes. There's no charge without a campaign.
