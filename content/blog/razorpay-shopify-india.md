---
date: 2026-12-19 09:15
updated: 2026-12-22 18:00
cover: /blog/razorpay-shopify-india/cover-razorpay.jpg
slug: razorpay-shopify-india
title: "Razorpay on Shopify in India: fees, setup and checks before launch"
excerpt: Why Indian Shopify stores need a payment provider like Razorpay, what it costs per order, how to connect it, and the tests we run before a store takes real money.
tags: [Shopify, Razorpay, Payments]
meta_title: "Razorpay on Shopify: Fees, Setup and Launch Checks"
meta_description: How Razorpay works with Shopify in India: the fees on each order, how to connect it in the Shopify admin, test mode, COD and the checks before launch.
---

If your business is in India, Shopify's own payment system, Shopify Payments, [is not available to you](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries). Every Indian Shopify store connects a separate payment provider to take UPI, cards and netbanking. Razorpay is the one we set up most often.

Here is what it costs, how to connect it and what we test before a store takes real money.

## What it costs per order

Two fees apply to each online payment:

| Fee | Rate |
| --- | --- |
| Razorpay's standard fee on domestic payments (UPI, cards, netbanking, wallets) | 2%, plus 18% GST on the fee |
| Shopify's fee for using a provider other than Shopify Payments | 2% on Basic, 1% on Grow, 0.6% on Advanced |

On a ₹1,000 order on Shopify Basic, that is ₹23.60 to Razorpay (including GST) and ₹20 to Shopify: about ₹43.60, before GST on Shopify's fee. Razorpay charges no setup fee and no yearly fee on its standard plan.

<figure><picture><source media="(max-width: 767px)" srcset="/blog/razorpay-shopify-india/fees-plans-m.webp" width="1200" height="1749"><img src="/blog/razorpay-shopify-india/fees-plans.webp" alt="Bar chart of fees on a ₹1,000 online order: ₹43.60 on Shopify Basic, ₹33.60 on Grow and ₹29.60 on Advanced. Razorpay’s ₹23.60 is the same on every plan." width="1600" height="815" loading="lazy" decoding="async"></picture><figcaption>Fees on a ₹1,000 online order by Shopify plan, before GST on Shopify’s fee.</figcaption></figure>

New Razorpay accounts activated from 1 July 2026 get a welcome offer: no platform fee on eligible domestic payments for 90 days or the first ₹5 lakh of sales, whichever comes first. GST still applies. For the full cost of running a store, see [Shopify pricing in India](/blog/shopify-store-cost-india).

## Connecting Razorpay to Shopify

1. **Open a Razorpay account and finish KYC.** You need your business documents and a bank account. Payments only go live once Razorpay activates the account.
2. **Add Razorpay in Shopify.** In the Shopify admin, go to Settings, then Payments, add a payment method and search by provider for Razorpay. Razorpay renames its Shopify app from time to time, so check [Razorpay's Shopify guide](https://razorpay.com/docs/payments/payment-gateway/ecommerce-plugins/shopify/integration-steps) for the current name.
3. **Log in as the store owner** when connecting. It links through Shopify's login, so you do not paste API keys anywhere.
4. **Turn on test mode** in the app's settings before you try anything.

## Cash on delivery

Many Indian buyers still choose cash on delivery, especially on a first order. Shopify has a built-in manual COD option, and Razorpay also offers its own COD app for Shopify. Whichever you use, decide three things before launch:

- **A limit.** Some stores allow COD only below a certain order value.
- **A fee.** One store we run adds a small COD fee to low-value orders, which pays for refused parcels without putting off bigger orders.
- **A check.** A quick confirmation call or message before shipping COD orders cuts returns.

## The checks we run before launch


<figure><picture><source media="(max-width: 767px)" srcset="/blog/razorpay-shopify-india/checklist-m.webp" width="1200" height="2103"><img src="/blog/razorpay-shopify-india/checklist.webp" alt="The six checks before launch: test each payment method, fail one on purpose, check the order in Shopify, refund a test order, read the confirmations, go live with one real order." width="1600" height="684" loading="lazy" decoding="async"></picture><figcaption>The six checks, in order.</figcaption></figure>

1. **A test payment** for each method you will accept: UPI, a card and netbanking, in test mode.
2. **A failed payment.** Cancel one on purpose and check the customer lands back on the checkout, not a dead end.
3. **The order in Shopify.** Each test order should appear with the right status: paid for online payments, pending for COD.
4. **A refund.** Refund one test order from Shopify and check it shows in Razorpay.
5. **The emails and messages.** The customer's confirmation should show the right total, taxes and delivery charge.
6. **Switch to live mode,** then place one small real order with your own card or UPI and refund it.

It takes less than an hour, and it is far cheaper than finding a broken checkout from a customer's message.

## When to change plans

Shopify's fee is the part you can reduce. Moving from Basic to Grow costs ₹4,100 more a month and halves Shopify's fee from 2% to 1%. That pays for itself once online sales pass about ₹4.1 lakh a month. If you are still choosing a platform, [Shopify or WooCommerce for an Indian store](/blog/shopify-vs-woocommerce-india) compares the monthly costs.

If you want Razorpay set up and tested on your store, or a store built around it, [tell us about your store](/contact). Our [Shopify development](/services/shopify-development) page shows how we build stores, and the same Razorpay account can take payments in chat through a [WhatsApp ordering agent](/blog/whatsapp-ordering-agent-shopify).

## Common questions

### Can I use Shopify Payments in India?

No. Shopify Payments is not available to businesses based in India, so every Indian Shopify store connects a separate provider such as Razorpay.

### What does Razorpay charge on a Shopify order?

Razorpay's standard fee is 2% of each domestic payment, plus 18% GST on the fee. Shopify adds its own fee of 2% on Basic, 1% on Grow or 0.6% on Advanced. On a ₹1,000 order on Basic that comes to about ₹43.60, before GST on Shopify's fee.

### Is there a setup fee for Razorpay?

No. Razorpay charges no setup fee and no yearly fee on its standard plan.

### Can a Shopify store offer cash on delivery with Razorpay?

Yes. Shopify has a built-in manual cash on delivery option, and Razorpay offers its own COD app for Shopify. Set an order limit, a fee and a confirmation check before launch.

## Sources

- [Razorpay pricing](https://razorpay.com/pricing)
- [Razorpay: pricing for Shopify stores in India](https://razorpay.com/blog/razorpay-shopify-payment-gateway-pricing-explained/)
- [Razorpay: Shopify integration steps](https://razorpay.com/docs/payments/payment-gateway/ecommerce-plugins/shopify/integration-steps)
- [Razorpay: COD app for Shopify](https://razorpay.com/docs/payments/payment-gateway/ecommerce-plugins/shopify-cod.md)
- [Shopify India pricing](https://www.shopify.in/pricing)
- [Shopify Help Center: supported countries for Shopify Payments](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries)
