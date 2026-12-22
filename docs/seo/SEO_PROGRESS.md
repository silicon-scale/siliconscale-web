# SEO progress

Last updated: 22 December 2026.

## Checklist

### Done (on branch `seo/foundation`, not yet live)
- [x] Baseline from Search Console, GA4 and PageSpeed (`PERFORMANCE_BASELINE.md`)
- [x] Full audit, 16 findings (`SEO_AUDIT.md`)
- [x] Keyword research from free sources (`KEYWORD_RESEARCH.md`)
- [x] Competitor analysis (`COMPETITOR_ANALYSIS.md`)
- [x] Strategy, keyword-to-page map, KPIs (`SEO_STRATEGY.md`)
- [x] 13-week content roadmap (`CONTENT_ROADMAP.md`)
- [x] Consent banner, Consent Mode v2, cookie policy, privacy policy update
- [x] Lead events: generate_lead, whatsapp_click, email_click, phone_click
- [x] Pre-rendered HTML for all public pages, blog posts and blog index
- [x] Real 404 status for unknown URLs
- [x] New titles and descriptions (home, about, services, work, Plaam)
- [x] ProfessionalService, WebSite, Service and Breadcrumb schema
- [x] Counter values in HTML, content image alt text, llms.txt
- [x] Analytics setup and implementation docs

### Done on 18 December 2026 (live)
- [x] `seo/foundation` merged to main and deployed; live checks pass (server HTML on every page, blog from the database, 404 on unknown URLs, banner shows)
- [x] Vercel: siliconscale.dev is primary; www and http redirect with 308
- [x] Search Console: new sitemap submitted; indexing requested for /, /services, /work, /work/plaam
- [x] GA4: 14-month retention, linked to Search Console
- [x] Microsoft Clarity project `zuo4dl1b1e`; `VITE_CLARITY_ID` set in Vercel
- [x] Keyword Planner ranges for India and US/UK/UAE/Australia added to KEYWORD_RESEARCH.md

- [x] Social profiles aligned (18 Dec): new logo on Google, Instagram, X and LinkedIn; LinkedIn overview rewritten with verified proof points and 16 specialties; X renamed SiliconScale Tech with bio, location and website; Instagram bio rewritten. Same descriptor and credential line everywhere, matching the site's schema `sameAs`.

- [x] Google account display name is now SiliconScale Tech; LinkedIn page button is "Visit website" (UTM-tagged); X birth date already private
- [x] Google Business Profile created (18 Dec): SiliconScale Tech, Web Designer + Software company + E-commerce service, service areas Nellore / Andhra Pradesh / Telangana, address hidden, phone, UTM-tagged website, description, opening date May 2026. Not public until verified.

- [x] Google Ads search campaign "Search | Shopify development | India" (18–28 Dec, ₹500 total, max ₹30 CPC, Search network only, India, 17 Shopify-hiring keywords, 27 negatives, lands on /services). Paid traffic: report it separately from organic.

### Done on 22 December 2026 (branch `ai-seo`, not yet live)
- [x] AI search audit against eleven techniques; method and off-site plan in `AI_SEO.md`
- [x] Structured data: one shared builder for edge and browser; BlogPosting with `about`, `citation` and FAQPage; Article on case studies; ItemList on /work; Service on /whatsapp-agent; co-founder Person; organisation `sameAs`, `memberOf`, `contactPoint` and service catalogue
- [x] Six guides: answer-first openings, "Common questions" sections, vendor sources, links between guides and to their pillar page, `updated` dates
- [x] Short-answer passages on the Shopify development and Store Ops pages
- [x] About page: the studio in plain facts
- [x] robots.txt names the search and AI crawlers; llms.txt lists every guide and service page

### Pending
- [ ] Google Business Profile: verify (mailing address + Google's video/postcard step), then add the logo and opening hours
- [x] GA4: generate_lead, whatsapp_click, email_click and phone_click set as key events (18 Dec 2026, no default value, counted once per event). None had fired yet, so they were created by name; web stream URL changed to https://siliconscale.dev
- [ ] GA4 internal-traffic filter (optional)

### Next (from the roadmap, starting about 4 January 2027)
- [ ] `/services/headless-shopify` and `/services/shopify-development` pages
- [ ] Blog: "Shopify store cost in India" guide
- [ ] Google Business Profile (Nellore), Clutch, Shopify Partner Directory profiles
- [ ] Monthly Looker Studio review

## Monthly log

| Month | Organic clicks | Impressions | Avg position | Leads | Notes |
|---|---|---|---|---|---|
| Baseline (Mar–Dec 2026) | 35 | 597 | 11 | not tracked | Mostly brand queries; 3 pages indexed |
