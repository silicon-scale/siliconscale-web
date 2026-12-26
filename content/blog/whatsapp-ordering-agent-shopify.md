---
date: 2026-12-19 09:45
updated: 2026-12-22 18:00
cover: /blog/whatsapp-ordering-agent-shopify/cover-whatsapp.jpg
slug: whatsapp-ordering-agent-shopify
title: How a WhatsApp ordering agent takes an order on Shopify, step by step
excerpt: Many Indian customers would rather message than browse. Here is how our WhatsApp agent answers them, takes the order, collects payment and records it in Shopify.
tags: [WhatsApp, AI agents, Shopify]
meta_title: WhatsApp Ordering Agent for Shopify, Step by Step
meta_description: How an AI WhatsApp agent sends the catalogue, checks live stock, takes the order, sends a Razorpay link and records it in Shopify, in Telugu too.
---

A lot of Indian shoppers would rather send a WhatsApp message than browse a website. "Is this in stock?", "Send a photo", "What is the price for 3?" Every one of those messages is a sale waiting for a reply. When replies take hours, the customer buys somewhere else.

[Plaam](/work/plaam), a craft and jewellery store we work with, started exactly there: every order came through WhatsApp, and the team could not keep up. We built them a website. Then we built something for the customers who still want to order in the chat: a WhatsApp agent that answers, takes the order and gets paid, without anyone typing.

Here is what happens in a conversation, step by step.

<figure><picture><source media="(max-width: 767px)" srcset="/blog/whatsapp-ordering-agent-shopify/agent-flow-m.webp" width="1200" height="2532"><img src="/blog/whatsapp-ordering-agent-shopify/agent-flow.webp" alt="Flow diagram: customer messages on WhatsApp, the agent picks the next step, checks Shopify, sends a Razorpay link, and the paid order is created in Shopify. The store team can take over any chat." width="1600" height="815" loading="lazy" decoding="async"></picture><figcaption>Behind one conversation: WhatsApp, Shopify, Razorpay and the order.</figcaption></figure>

## 1. The customer says hi and gets the catalogue

The first message triggers a catalogue: a PDF made from the store's own Shopify products, with photos and prices. The customer can scroll it in WhatsApp, the way they would flip through a shop's book.

## 2. Questions are answered from live data

When the customer asks about a product, the agent looks it up in Shopify at that moment. Prices, stock and photos come from the store, never from memory, so it never promises something that sold out an hour ago. Ask for a photo, and the product's picture arrives in the chat.

## 3. It speaks the customer's language

The agent replies in the language and script the customer uses: English, Telugu, Hindi or Tamil, including Telugu typed in English letters, which is how many people actually type.

## 4. The order is confirmed before anything is charged

When the customer has chosen, the agent repeats the order back: items, quantities, delivery and total. Nothing moves until the customer confirms.

## 5. Payment happens in the chat

After the customer confirms, the agent sends a [Razorpay payment link](https://razorpay.com/docs/payments/payment-links/). The customer pays by UPI, card or netbanking without leaving WhatsApp.

## 6. The paid order lands in Shopify

When the payment goes through, the order is created in Shopify like any website order, and the customer gets a confirmation at once. The store's team packs and ships it from the same admin they already use.

## 7. A person can take over at any time

Some conversations need a human: a custom request, a complaint, a bulk order. The store's team can read every chat, step in and reply themselves, and the agent stays quiet in that chat.

## What a store needs to run one

- **A Shopify store.** Products, prices and stock come from it. If you do not have one yet, see [what a Shopify store costs in India](/blog/shopify-store-cost-india).
- **A phone number for WhatsApp.** It runs on WhatsApp's official Business API through Meta. Meta's [rules for business phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers/) say a number registered there cannot also be used on the regular WhatsApp app, so most stores use a separate number.
- **A Razorpay account** for payment links. The fees are the same as on a website order; see [Razorpay on Shopify](/blog/razorpay-shopify-india).
- **A few store rules.** Delivery charges, cash on delivery, return policy and the languages to reply in.

## Is it a chatbot?

Not in the old sense. Older WhatsApp bots work from menus: press 1 for catalogue, press 2 for order status. Customers who type a real question get stuck. This agent reads the message as written, in any of those languages, and decides what to do: look up a product, send a photo, add to the order or hand over to a person.

## Common questions

### What does a store need before it can use a WhatsApp ordering agent?

A Shopify store, a phone number for WhatsApp's Business API, a Razorpay account for payment links, and a few store rules such as delivery charges and the languages to reply in.

### Can the agent use my existing WhatsApp number?

Usually not. A number registered on WhatsApp's Business API cannot also be used on the regular WhatsApp app, so most stores use a separate number for the agent.

### Which languages does the agent reply in?

English, Telugu, Hindi and Tamil, in the language and script the customer uses. That includes Telugu typed in English letters.

### What happens when the agent cannot handle a conversation?

The store's team can read every chat, step in and reply themselves. The agent stays quiet in that chat.

## Try it

You can chat with the same agent on a demo store, place an order and pay in Razorpay test mode, on our [WhatsApp agent demo](/whatsapp-agent). Every step runs in real systems.

If your customers already order on WhatsApp, [tell us about your store](/contact?service=ai-agents). We will tell you honestly whether an agent would save your team time. You can [try the agent](/whatsapp-agent) first, and its plans are on the [pricing page](/pricing).

## Sources

- [Meta: WhatsApp Business Platform, business phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers/)
- [Razorpay: Payment Links](https://razorpay.com/docs/payments/payment-links/)
- [Plaam case study](/work/plaam)
