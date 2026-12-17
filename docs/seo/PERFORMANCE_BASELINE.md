# Performance baseline

Captured on 18 December 2026, before any SEO or analytics change. Every later report compares against these numbers.

Sources: Google Search Console (Domain property `sc-domain:siliconscale.dev`, account siliconscale@gmail.com), GA4 property "Silicon Scale" (`p528791349`, stream `G-4HEME52XWZ`), PageSpeed Insights (Lighthouse 13.8, emulated Moto G Power, slow 4G), and a crawl of the live HTML from Chrome.

## Search (Google Search Console)

Period: 16 March to 15 December 2026, all the data the property holds.

| Metric | Value |
|---|---|
| Clicks | 35 |
| Impressions | 597 |
| Average CTR | 5.9% |
| Average position | 11 |
| Indexed pages | 3 |
| Pages not indexed | 7 |
| Sitemap | `https://www.siliconscale.dev/sitemap.xml`, submitted 18 Mar 2026, last read 26 Mar 2026, 6 pages discovered |

Top queries (all branded or irrelevant; no service keyword has impressions yet):

| Query | Clicks | Impressions | CTR | Position |
|---|---|---|---|---|
| silicon scale | 6 | 285 | 2.1% | 4.5 |
| silicus technologies | 0 | 22 | 0% | 63.0 |
| siliconcloud console | 0 | 20 | 0% | 53.1 |
| lavvistore.com | 0 | 3 | 0% | 7.0 |
| silicone scale | 0 | 2 | 0% | 8.5 |

Pages:

| Page | Clicks | Impressions | CTR | Position |
|---|---|---|---|---|
| https://siliconscale.dev/ | 28 | 267 | 10.5% | 14.4 |
| https://www.siliconscale.dev/services | 5 | 325 | 1.5% | 6.2 |
| https://www.siliconscale.dev/team | 3 | 83 | 3.6% | 11.3 |
| https://www.siliconscale.dev/privacy | 0 | 35 | 0% | 5.2 |
| https://www.siliconscale.dev/work | 0 | 31 | 0% | 12.5 |
| https://www.siliconscale.dev/about | 0 | 24 | 0% | 4.3 |
| https://www.siliconscale.dev/ | 0 | 2 | 0% | 1.5 |

Countries: India 29 clicks / 363 impressions (position 4.9); United States 1 / 79 (position 34.8); the rest are single clicks.
Devices: mobile 19 clicks / 406 impressions, desktop 16 / 180, tablet 0 / 11.

Indexing (why pages are not indexed):

| Reason | Pages | Example |
|---|---|---|
| Page with redirect | 3 | http://www.siliconscale.dev/ |
| Alternate page with proper canonical tag | 2 | https://www.siliconscale.dev/, https://www.siliconscale.dev/about |
| Crawled, currently not indexed | 2 | https://www.siliconscale.dev/privacy, https://www.siliconscale.dev/work |

## Visitors (GA4)

Period: last 28 days, 20 November to 17 December 2026.

| Channel | Sessions | Engaged sessions | Engagement rate | Avg engagement time |
|---|---|---|---|---|
| Direct | 59 | 16 | 27.1% | 39 s |
| Organic Search | 15 | 10 | 66.7% | 1 m 35 s |
| Organic Social | 13 | 9 | 69.2% | 15 s |
| Referral | 7 | 2 | 28.6% | 40 s |
| Unassigned | 1 | 0 | 0% | 2 m 30 s |
| **Total** | **95** | **37** | **39.0%** | **46 s** |

Key events (conversions): none configured; only GA4's default `purchase`, with no data.
Events already sent by the site: `agent_demo_ask`, `agent_demo_channel`, `agent_demo_pay`, `blog_open`, `case_study_view`, `click`, `cta_click`, `first_visit`, `form_start`, `nav_click`, `page_view`, `project_click`, `scroll`, `services_finder`, `session_start`, `testimonial_open`, `user_engagement`, `work_open`.
Missing: a lead event for a sent contact form, WhatsApp, email and phone clicks, and consent state.

## Speed (PageSpeed Insights, home page, mobile)

| Metric | Value | Google's "good" threshold |
|---|---|---|
| Performance score | 87 | 90+ |
| Accessibility | 93 | |
| Best practices | 100 | |
| SEO | 100 | |
| First Contentful Paint | 2.6 s | 1.8 s |
| Largest Contentful Paint | 2.6 s | 2.5 s |
| Total Blocking Time | 50 ms | 200 ms |
| Cumulative Layout Shift | **0.14** | 0.1 |
| Speed Index | 3.5 s | 3.4 s |
| Real-user data (CrUX) | Not enough traffic yet | |

Lighthouse flags: layout shift culprits, network dependency chain, image delivery (about 143 KiB to save), render-blocking requests, unused JavaScript.

## What crawlers receive

Every public page returns status 200 with a correct `<title>`, description, canonical and JSON-LD from the edge middleware, but **no visible text in the `<body>`**: the content only exists after JavaScript runs. Google renders JavaScript (with a delay); most AI crawlers do not.

| Page | Title length | Description length | JSON-LD types | Body text characters |
|---|---|---|---|---|
| / | 43 | 148 | Organization, Person, WebSite | 0 |
| /services | 39 | 125 | BreadcrumbList | 0 |
| /work | 30 | 134 | BreadcrumbList | 0 |
| /work/plaam | 31 | 133 | BreadcrumbList | 0 |
| /about | 33 | 131 | BreadcrumbList, Organization, Person | 0 |
| /contact | 38 | 111 | BreadcrumbList | 0 |
| /blog | 38 | 118 | BreadcrumbList | 0 |
| /blog/why-we-built-our-own-blog | 67 | 151 | BlogPosting, WebPage, BreadcrumbList | 0 |
| /team | 51 | 136 | ProfilePage, Person, BreadcrumbList | 0 |
| /tool-stack | 25 | 116 | BreadcrumbList | 0 |
| /this-page-does-not-exist | (home title) | | | status **200** (soft 404) |

Rendered home page: 1 `<h1>`, 51 images of which 45 have no `alt` attribute, `lang="en"`.
