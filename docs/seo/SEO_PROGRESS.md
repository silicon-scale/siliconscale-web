# SEO progress

Last updated: 18 December 2026.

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

### Needs your approval
- [ ] Merge `seo/foundation` to main (production deploy)
- [ ] Vercel: siliconscale.dev primary, www → 308
- [ ] Search Console: resubmit sitemap, request indexing
- [ ] GA4: mark key events, link Search Console, 14-month retention, internal traffic filter
- [ ] Microsoft Clarity: create project, set `VITE_CLARITY_ID`

### Blocked
- [ ] Keyword volumes: Google Ads payments profile needed (you must add it yourself)
- [ ] Verifying the Vercel preview in a browser: preview links need a Vercel login, and Chrome isn't signed in to Vercel. The middleware was tested locally instead; blog rendering needs the live database and is checked after merge.

### Next (from the roadmap, starting about 4 January 2027)
- [ ] `/services/headless-shopify` and `/services/shopify-development` pages
- [ ] Blog: "Shopify store cost in India" guide
- [ ] Google Business Profile (Nellore), Clutch, Shopify Partner Directory profiles
- [ ] Monthly Looker Studio review

## Monthly log

| Month | Organic clicks | Impressions | Avg position | Leads | Notes |
|---|---|---|---|---|---|
| Baseline (Mar–Dec 2026) | 35 | 597 | 11 | not tracked | Mostly brand queries; 3 pages indexed |
