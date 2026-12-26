---
date: 2026-12-19 09:30
updated: 2026-12-22 18:00
cover: /blog/headless-shopify-when-its-worth-it/cover-headless.jpg
slug: headless-shopify-when-its-worth-it
title: "Headless Shopify: when it is worth it, and when a theme is enough"
excerpt: What headless Shopify means, what it costs you, and how to tell whether your store needs it. With the numbers from two headless stores we run.
tags: [Shopify, Headless, Storefronts]
meta_title: "Headless Shopify: When It's Worth It (With Real Numbers)"
meta_description: What headless Shopify means, when it beats a theme, and when it doesn't. A plain guide for Indian brands, with numbers from two live headless stores.
---

Headless Shopify means keeping Shopify for everything behind the scenes and building the shop window yourself. Shopify still runs the checkout, payments, inventory, orders and the admin your team uses. The pages customers browse are a separate website that reads products from Shopify. Shopify documents this setup in its [guide to headless storefronts](https://shopify.dev/docs/storefronts/headless).

That sounds like a technical detail. In practice it decides how your store looks, how fast it loads and what it costs to change. Here is how we decide, after building two headless stores that now sell every day.

## Theme vs headless, side by side

| | Shopify theme | Headless storefront |
| --- | --- | --- |
| Who builds the pages | Shopify's theme system, customised | A custom frontend, in our case React |
| Checkout | Shopify's | Shopify's |
| Admin for your team | Shopify admin | Shopify admin |
| Design freedom | Within the theme's sections | Anything you can design |
| Shopify App Store apps | Most work out of the box | Apps that add things to your pages usually need custom work |
| Cost to build | Lower | Higher |
| Who can make changes | Your team, in the theme editor | Mostly a developer |


<figure><picture><source media="(max-width: 767px)" srcset="/blog/headless-shopify-when-its-worth-it/architecture-m.webp" width="1200" height="2898"><img src="/blog/headless-shopify-when-its-worth-it/architecture.webp" alt="Diagram comparing a Shopify theme and a headless storefront. Both run on Shopify for checkout, inventory, orders and admin; headless replaces only the pages with a custom React storefront." width="1600" height="1004" loading="lazy" decoding="async"></picture><figcaption>Both setups keep Shopify for checkout, inventory, orders and admin.</figcaption></figure>

The checkout and admin rows matter most. Going headless does not mean giving up Shopify's checkout or making your team learn new software.

## What headless did for two real stores

**Plaam** sells jewellery-making and craft materials. Before the store, every order came through WhatsApp, and the team could not keep up. Their catalogue, with silk threads, kundans and clip stones in many types, did not fit the way any theme presented products. We built a headless storefront on Shopify's Storefront API, designed around how their customers actually shop.

Since launch in May 2026: ₹12.8 lakh+ in sales, 1,315 orders, and about 17% of visitors buy.

**Lavvi**, another headless store for jewellery-making materials, went live in August 2026: ₹5.3 lakh+ in sales, 491 orders, and about 14% of visitors buy.


<figure><picture><source media="(max-width: 767px)" srcset="/blog/headless-shopify-when-its-worth-it/stores-m.webp" width="1200" height="3354"><img src="/blog/headless-shopify-when-its-worth-it/stores.webp" alt="Screenshots of three headless stores we built: Plaam, Lavvi and Siri Bridal Bangles, with their results." width="1600" height="1004" loading="lazy" decoding="async"></picture><figcaption>Three headless storefronts we built and run.</figcaption></figure>

A typical online store converts 1–3% of visitors. To be fair to themes: Plaam already had loyal customers ordering on WhatsApp, and returning buyers convert well on any store. The storefront did not create that demand. What it did was give those customers a fast place to browse and pay without waiting for a reply.

## When headless is worth it

Choose headless when one of these is true:

- **Your catalogue does not fit a theme.** Many variants, unusual filters, or products customers compare in ways a standard grid does not support.
- **Your brand is the product.** A store that looks like a thousand others costs you trust, and a theme can only be pushed so far.
- **Speed is costing you sales.** A custom frontend loads only what each page needs. A theme with many apps can get slow, and slow stores lose mobile shoppers.
- **You need features no app provides.** For example, a cash on delivery fee that applies only to small orders, or reviews shown in a layout your theme cannot do.

## When a theme is enough

Stay with a theme when:

- you are testing a new product and need to launch in days, not weeks;
- your catalogue is small and a standard product grid works;
- you rely on several Shopify apps that place things on your pages;
- your team wants to change layouts themselves without a developer;
- the budget for the build is tight. A good theme, set up well, sells.

You can also start with a theme and move to headless later. Your products, customers and orders stay in Shopify, so the move replaces only the pages.

## Hydrogen or your own React frontend?

Shopify offers Hydrogen, its own React framework for headless stores, with hosting on Shopify's Oxygen. It is a solid choice. Our stores use React with Vite and the Storefront API, with small serverless functions for things like reviews and cart rules, because that lets us host the frontend wherever it is cheapest for the client. Either way, checkout stays on Shopify.

## Questions to ask before you go headless

1. Which Shopify apps do we use today, and will each one work on a headless store?
2. Who will make small changes after launch, and how fast?
3. Where will the frontend be hosted, and what does that cost a month? Our guide to [Shopify maintenance cost in India](/blog/shopify-maintenance-cost-india) covers hosting and upkeep.
4. How will search engines see the pages? (Each page should load real text, a title and a description without waiting for JavaScript.)
5. What happens if we stop working with the agency? The code and accounts should be yours.

If you are weighing a theme against headless for your store, [tell us what you sell](/contact). We will tell you which we would build and why, even if the answer is a theme. See how we build [headless Shopify stores](/services/headless-shopify), and for every cost line by line, see [Headless Shopify pricing in India](/blog/headless-shopify-pricing-india). For a theme store, see [Shopify pricing in India](/blog/shopify-store-cost-india).

## Common questions

### Does a headless store still use Shopify's checkout?

Yes. Shopify still runs the checkout, payments, inventory, orders and the admin. Headless replaces only the pages customers browse.

### Is headless Shopify more expensive than a theme?

The build costs more. The Shopify plan and payment fees are the same as for a theme store, and the frontend needs its own hosting: Plaam spends ₹2,999 a month on hosting and infrastructure. Our build starts at ₹35,000; the sums are in [Headless Shopify pricing in India](/blog/headless-shopify-pricing-india).

### Do Shopify apps work on a headless store?

Apps that work in the Shopify admin keep working. Apps that add things to your pages usually need custom work, so list the apps you rely on before you decide.

### Can I start with a theme and go headless later?

Yes. Your products, customers and orders stay in Shopify, so the move replaces only the pages.

## Sources

- [Plaam case study](/work/plaam)
- [Shopify Hydrogen](https://hydrogen.shopify.dev/)
- [Shopify Storefront API](https://shopify.dev/docs/api/storefront)
- [Shopify: headless storefronts](https://shopify.dev/docs/storefronts/headless)
