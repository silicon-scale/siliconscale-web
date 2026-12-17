# Analytics setup

Last updated: 18 December 2026. Branch `seo/foundation`.

## What is installed

| Tool | ID | Loads when | Purpose |
|---|---|---|---|
| Google Analytics 4 | `G-4HEME52XWZ` | Only after the visitor accepts analytics | Traffic, sources, pages, events, conversions |
| Microsoft Clarity | `VITE_CLARITY_ID` (not created yet) | Only after consent, and only once the env var is set | Heatmaps, session replays, rage clicks |
| Google Search Console | Domain property, siliconscale@gmail.com | Not a script | Search queries, indexing, sitemaps |

Both scripts load only on `siliconscale.dev` / `www.siliconscale.dev` production builds. Previews and localhost never send data.

## Consent (Google Consent Mode v2, basic mode)

1. `index.html` sets the consent defaults before anything else: `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` = denied; `functionality_storage`, `security_storage` = granted.
2. No Google or Microsoft script is fetched until the visitor clicks **Accept analytics** (or turns Analytics on in Settings).
3. On accept, `loadAnalytics()` in `src/lib/consent.ts` updates consent to granted, injects `gtag.js`, sends one `page_view`, and loads Clarity with `clarity('consent')`.
4. The choice is stored in localStorage `ss-consent` as `{v: 1, analytics, at}`. Returning visitors who accepted get GA4 configured in the inline head script, before the first page view.
5. **Withdraw**: footer → *Cookie settings* → turn Analytics off → Save. Consent goes to denied, `_ga*`, `_clck`, `_clsk` cookies are deleted and the page reloads without the scripts.
6. Changing `CONSENT_VERSION` in `src/lib/consent.ts` asks everyone again (use it if the cookie list changes).

Basic mode means visitors who decline send nothing at all, so GA4 will show fewer sessions than before (the old tag ran for everyone). Expect the drop when this goes live; it is not lost traffic.

Tested on a simulated production host (18 Dec 2026): first visit sends nothing; Reject sends nothing; Accept loads gtag.js and sends exactly one page_view; return visit loads it again with one page_view; withdrawing clears cookies.

## Events

| Event | Fires when | Parameters | Key event? |
|---|---|---|---|
| `page_view` | Each route change (SPA) | `page_location`, `page_path`, `page_title` | No |
| `generate_lead` | Home contact form or final CTA form sent successfully | `form`, `service`, `budget` | **Yes (to mark)** |
| `contact_form_submit` | Same moment (kept for continuity with old reports) | `form` | No |
| `whatsapp_click` | Any link to wa.me / whatsapp.com | `link_location`, `page_path`, `link_url` | **Yes (to mark)** |
| `email_click` | Any `mailto:` link | `link_location`, `page_path` | **Yes (to mark)** |
| `phone_click` | Any `tel:` link | `link_location`, `page_path` | **Yes (to mark)** |

`link_location` is the nearest `data-track-zone`, else `header`/`footer`/`nav`, else the section's id. No names, emails, phone numbers or message text are ever sent.

## Account steps still to do (each needs your OK)

1. **GA4 → Admin → Events → mark as key event:** `generate_lead`, `whatsapp_click`, `email_click`, `phone_click`. They only appear in the list after each fires once in production.
2. **GA4 → Admin → Product links → Search Console:** link the siliconscale.dev property so Search Console queries show in GA4.
3. **GA4 → Admin → Data retention:** raise event data retention from 2 to 14 months (free).
4. **GA4 → Admin → Data filters:** add an internal-traffic filter for your own IP so your visits don't count.
5. **Microsoft Clarity:** create a free project for siliconscale.dev at clarity.microsoft.com, turn on *Cookie consent required*, copy the project ID, then add `VITE_CLARITY_ID` to Vercel (Production) and redeploy.
6. **Search Console:** after the domain change, resubmit `https://siliconscale.dev/sitemap.xml`.

## Custom dimensions (optional, after a month of data)

Register `form`, `service`, `budget` and `link_location` as event-scoped custom dimensions so they can be used in Explorations and Looker Studio.

## Reporting

See `PERFORMANCE_BASELINE.md` for the starting numbers and `SEO_STRATEGY.md` for KPIs.

**Looker Studio dashboard (free).** Create it from lookerstudio.google.com with two data sources: GA4 (`G-4HEME52XWZ`) and Search Console (siliconscale.dev, *Site impression* table). One page:

- Scorecards: organic sessions, leads (`generate_lead` + `whatsapp_click` + `email_click` + `phone_click`), organic CTR, average position, each compared to the previous period.
- Time series: organic clicks and impressions by week.
- Tables: top queries (clicks, impressions, CTR, position); top landing pages (sessions, leads); leads by `link_location`.
- Filters: date range, country (India / rest of world), device.

Review it monthly; write the month's numbers into `SEO_PROGRESS.md`.
