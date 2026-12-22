# AI search: what the site does and why

Last updated: 22 December 2026.

AI answers (Google AI Overviews and AI Mode, ChatGPT search, Claude, Perplexity) are built on ordinary search indexes plus pages fetched at question time. Google's own guide says there is no separate optimisation for AI features: pages need to be crawlable, clear, accurate and written from first-hand work. So everything below is ordinary good practice, applied with AI retrieval in mind. Nothing here invents content, hides text from visitors or creates pages only for crawlers.

## The eleven techniques, and where the site stands

| Technique | Status | What we do | What we do not do |
|---|---|---|---|
| Query fan-out | On site | Each guide answers the follow-up questions a buyer asks next, in a "Common questions" section built from facts already in the guide. Service pages open with a short answer to one searched question. | No separate thin page per question variant. Google treats that as scaled content abuse. |
| Schema optimisation | On site | JSON-LD on every public page, built from the same data the page shows: ProfessionalService, WebSite, Person, Service, FAQPage, BlogPosting, Article, ItemList, BreadcrumbList. One builder serves the edge and the browser. | No schema for content that is not visible. No review or rating markup: we have no reviews to mark up. |
| OBLs (outbound links) | On site | Every guide links the vendor page behind each price or rule (Shopify, Razorpay, Meta) and lists them under Sources. The links are also emitted as `citation` in the post's schema. | No links to low-quality pages, no link exchanges. |
| Entity stacking | On site, honest version | One Organization entity with a stable `@id`, the same name, descriptor and address everywhere, and `sameAs` to the profiles the studio really runs. | No "Google stack" of Sites, Docs and Drive files built to pass links. It is a spam tactic and the people who study entities advise against it. |
| Non-branded mentions | Off site | See the off-site plan. | No paid or manufactured mentions. |
| Citation seed sites | Off site | See the off-site plan. | No fake reviews or sock-puppet posts. |
| Semantic content network | On site | Three clusters, each with a pillar page that every guide in the cluster links to, and guides that link to each other where one answers a question the other raises. | No sitewide blocks of keyword links. |
| Passage optimisation | On site | Answer first, then detail. Headings phrased as the question. Tables for comparisons. Each passage makes sense on its own. | No rewriting into fragments. Google says chunking for AI is not needed. |
| Semantic triples | On site | Plain subject, verb, object sentences for the facts that matter ("SiliconScale Tech is a commerce engineering studio and registered Shopify Partner based in Nellore"), repeated word for word on the About page, in `llms.txt` and in schema. | No keyword-stuffed fact lists. |
| Third-party listicles | Off site | Get listed on independent directories and lists. | No "best Shopify agencies" list on our own site with us at the top. Google began demoting those in January 2026. |
| Press syndication | Not recommended | Earned coverage only (see below). | No paid wire distribution. Studies of AI citations find syndicated releases are almost never cited. |

## On site: how it works

**Crawlers.** `public/robots.txt` names the search and AI crawlers and allows all of them everywhere except `/admin`. The edge middleware sends real HTML for every page, so crawlers that do not run JavaScript still read the text. `public/llms.txt` gives a plain summary; Google does not use it, other tools sometimes do, and it costs nothing to keep accurate.

**Structured data.** `lib/server/route-meta.ts` builds the schema for static pages and case studies. `lib/server/post-schema.ts` builds it for blog posts from the post's own markdown. `src/lib/document-seo.ts` calls the same builders after a client-side navigation, so a page never carries another page's schema.

**Entities.** `lib/server/entities.ts` lists the things our pages are about (Shopify, Razorpay, WhatsApp, WooCommerce, UPI, headless commerce) with a public page that identifies each. They are used for `about` on posts and `knowsAbout` on the organisation.

**The studio's own profiles** are in `sameAs` in `organizationJsonLd`. Add a profile there only when it is live and uses the same name, descriptor and website as the site.

## Writing a guide

1. Open with the answer in one or two sentences, then explain.
2. Phrase section headings the way a buyer would ask.
3. Link the vendor page for every price, fee or rule, and list the links under `## Sources`.
4. Link the cluster's pillar page and one or two sibling guides where they answer the next question.
5. Add `## Common questions` with three or four `### Question?` headings, each followed by a short answer that uses only facts already in the guide. The questions and answers become FAQPage schema automatically, word for word.
6. When the text changes after publishing, set `updated: YYYY-MM-DD HH:MM` in the front matter and run `npm run posts`.

## Clusters

| Cluster | Pillar | Guides |
|---|---|---|
| Shopify in India | `/services/shopify-development` | Shopify pricing in India, Shopify or WooCommerce, Razorpay on Shopify |
| Headless Shopify | `/services/headless-shopify` | Headless: when it is worth it, Plaam case study |
| Running a store | `/services/store-ops` | Shopify maintenance cost in India |
| AI agents | `/whatsapp-agent` | WhatsApp ordering agent, step by step |

## Off-site plan

These decide whether assistants mention the studio when nobody types its name. They are slow and cannot be done from the code.

1. **Review directories.** Complete profiles on Clutch, GoodFirms and TechBehemoths with the same name, descriptor, address and services as the site, then ask Plaam and Lavvi for a review each. Directory profiles are the sources assistants use most for "which agency" questions.
2. **Shopify Partner Directory.** Apply once the listing requirements are met.
3. **Google Business Profile.** Finish verification so the Nellore entity is confirmed.
4. **LinkedIn and Substack.** One post per guide with one real number, linking to the guide.
5. **Communities.** Answer real Shopify India questions on Reddit and the Shopify Community as a person, with the studio named in the profile, linking a guide only when it answers the question.
6. **Independent lists.** Pitch inclusion in existing "Shopify agencies in India" lists run by others, with the Plaam numbers as the reason.
7. **Earned coverage.** Offer the Plaam story (WhatsApp orders to a store converting about 17% of visitors) to Indian D2C and startup publications. No paid releases.

Add each new live profile to `sameAs` when it exists.

## Measuring

- Search Console: impressions and clicks for question queries on the guides.
- Bing Webmaster Tools: ChatGPT search draws on Bing's index, so check the guides are indexed there. IndexNow already submits new URLs.
- Once a month, ask ChatGPT, Claude, Perplexity and Google AI Mode five buyer questions ("Shopify developer in Nellore", "what does Shopify maintenance cost in India", "headless Shopify agency India") and note whether the studio is named and which pages are cited.
- GA4 referrals from chatgpt.com, perplexity.ai, claude.ai and gemini.google.com.
