/**
 * Service landing pages (/services/:slug). One source for the React page,
 * the edge-rendered title/description and the JSON-LD (Service + FAQPage),
 * so the copy Google reads and the copy visitors see never drift apart.
 * Edge-safe: plain data, no imports.
 */

export type ServiceFaq = { q: string; a: string }

export type ServicePageLink = { label: string; to: string }

export type ServicePage = {
  slug: string
  /** Breadcrumb and schema name. */
  name: string
  serviceType: string
  title: string
  description: string
  kicker: string
  h1: string
  /** Words in the h1 to set on the blue highlight band (must appear in h1). */
  mark: string
  lede: string
  /** A question people search, answered in two sentences straight under the hero. */
  answer?: { q: string; a: string }
  /** A small table of what things cost, in rupees. Use only published figures. */
  /** `costAbroad` is shown in place of `cost` on the language versions for visitors outside India. */
  costs?: { heading: string; rows: { item: string; cost: string; costAbroad?: string }[]; note?: string }
  /** Places named in the Service schema when the page is about one area. Defaults to India and worldwide. */
  areaServed?: string[]
  includesHeading: string
  includes: { title: string; text: string }[]
  proofHeading: string
  proof: { value: string; label: string; to?: string; href?: string }[]
  proofNote?: string
  plans?: { name: string; price: string; text: string; ask: string }[]
  stepsHeading?: string
  steps?: { title: string; text: string }[]
  faqs: ServiceFaq[]
  related: ServicePageLink[]
  cta: { label: string; to: string; location: string }
}

export const SERVICE_PAGES: Record<string, ServicePage> = {
  "shopify-development": {
    slug: "shopify-development",
    name: "Shopify development",
    serviceType: "Shopify store development",
    title: "Shopify Development Company in India | SiliconScale",
    description:
      "Registered Shopify Partner in India building Shopify and headless stores with UPI, COD and Razorpay. Our live stores convert 14–17% of visitors.",
    kicker: "Registered Shopify Partner",
    h1: "Shopify stores for Indian brands, built to sell.",
    mark: "built to sell.",
    lede:
      "We are a registered Shopify Partner, creating, developing and managing stores. We design and build Shopify and headless Shopify stores with UPI, cash on delivery and Razorpay set up properly, then keep them running after launch.",
    answer: {
      q: "What does a Shopify store in India need before it can sell?",
      a: "It needs four things set up: a Shopify plan, a payment provider such as Razorpay for UPI, cards and netbanking, cash on delivery, and shipping. Shopify Payments is not available to businesses based in India, so the payment provider is connected separately. We design and build the store, set these up and test a real order before launch.",
    },
    includesHeading: "What we build",
    includes: [
      {
        title: "New Shopify stores",
        text: "Design, setup, products, payments, shipping and policies, ready to take orders on launch day.",
      },
      {
        title: "Headless storefronts",
        text: "A custom React frontend on Shopify's checkout, inventory and admin, for brands that have outgrown a theme.",
      },
      {
        title: "Payments that work in India",
        text: "Razorpay for UPI, cards and netbanking, plus cash on delivery with the limits and fees you choose.",
      },
      {
        title: "Integrations",
        text: "Shipping, WhatsApp order updates, reviews, invoices and the tools your team already uses.",
      },
      {
        title: "Speed and search basics",
        text: "Fast pages on mobile data, clean titles and descriptions, and analytics from day one.",
      },
      {
        title: "Care after launch",
        text: "Store Ops plans for hosting, backups, updates, fixes and monthly improvements.",
      },
    ],
    proofHeading: "Stores we built, in numbers",
    proof: [
      { value: "About 17%", label: "of Plaam's visitors buy. ₹12.8 lakh+ in sales and 1,315 orders since May 2026.", to: "/work/plaam" },
      { value: "About 14%", label: "of Lavvi's visitors buy. ₹5.3 lakh+ in sales and 491 orders since August 2026.", href: "https://www.lavvistore.com/" },
      { value: "Live", label: "Siri Bridal Bangles: Shopify storefront live since December 2026, with Razorpay checkout.", href: "https://www.siribridalbangles.in/" },
    ],
    proofNote: "Typical online stores convert 1–3% of visitors.",
    stepsHeading: "How a project runs",
    steps: [
      { title: "A call about your store", text: "What you sell, who buys it and what is not working today. We say honestly whether Shopify fits." },
      { title: "A written scope and a quote", text: "Pages, products, payments, shipping and integrations, listed, so you know exactly what you are paying for." },
      { title: "A preview every week", text: "You see the store working as it is built, on your phone, not a big reveal at the end." },
      { title: "Launch and Store Ops", text: "We test payments and orders end to end before launch, then keep the store running on a monthly plan if you want one." },
    ],
    faqs: [
      {
        q: "How much does a Shopify store cost in India?",
        a: "Four things add up: the Shopify plan (Basic is ₹1,499 a month on yearly billing, plus GST), payment fees of about 4.4% of online sales on Basic, the build, and upkeep after launch. We quote the build against a written scope. Our guide to Shopify store costs in India breaks down each part.",
      },
      {
        q: "Can customers pay by UPI and cash on delivery?",
        a: "Yes. Shopify Payments is not available to businesses based in India, so we connect Razorpay for UPI, cards and netbanking, and set up cash on delivery with any order limit or fee you want.",
      },
      {
        q: "Should my store be headless or use a Shopify theme?",
        a: "A theme is cheaper and faster to launch, and suits small catalogues and stores that rely on many Shopify apps. Headless suits brands whose catalogue or design does not fit a theme, or whose theme has become slow. We will recommend a theme when a theme is enough.",
      },
      {
        q: "Do you only work with businesses in Nellore?",
        a: "No. We are based in Nellore, Andhra Pradesh, and work with brands across India and abroad. Calls, previews and handover all happen online.",
      },
      {
        q: "Who owns the store and the code?",
        a: "You do. The Shopify store is in your name, and for headless stores the code lives in your own repository.",
      },
      {
        q: "What happens after launch?",
        a: "Your team runs orders from the Shopify admin. If you want us to look after the store, Store Ops plans start at ₹2,999 a month for hosting, backups, updates and small edits.",
      },
    ],
    related: [
      { label: "What a Shopify store costs in India", to: "/blog/shopify-store-cost-india" },
      { label: "Headless Shopify: when it is worth it", to: "/blog/headless-shopify-when-its-worth-it" },
      { label: "Razorpay on Shopify: fees and setup", to: "/blog/razorpay-shopify-india" },
      { label: "Shopify or WooCommerce for an Indian store", to: "/blog/shopify-vs-woocommerce-india" },
      { label: "Headless Shopify development", to: "/services/headless-shopify" },
      { label: "Store Ops plans", to: "/services/store-ops" },
      { label: "Shopify developer in Nellore", to: "/services/shopify-developer-nellore" },
    ],
    cta: { label: "Ask about a store", to: "/contact", location: "svc_shopify" },
  },
  "headless-shopify": {
    slug: "headless-shopify",
    name: "Headless Shopify development",
    serviceType: "Headless Shopify development",
    title: "Headless Shopify Development in India | SiliconScale",
    description:
      "Custom React storefronts on Shopify's checkout, inventory and admin, with UPI, COD and Razorpay. Our headless stores convert 14–17% of visitors.",
    kicker: "Headless Shopify",
    h1: "A store nobody else has, on Shopify's checkout.",
    mark: "nobody else has,",
    lede:
      "We design and build custom React storefronts on top of Shopify. Shopify still runs the checkout, payments, inventory, orders and the admin your team knows. The pages your customers browse are built around your products instead of a theme's grid.",
    answer: {
      q: "Is headless Shopify worth it?",
      a: "It is worth it when your catalogue or brand does not fit a theme, a slow theme is costing you sales, or you need features no app provides. For a small catalogue, a new product you are still testing or a store that leans on many Shopify apps, a theme is the better buy.",
    },
    costs: {
      heading: "What a headless Shopify store costs in India",
      rows: [
        { item: "Shopify plan", cost: "Basic is ₹1,499 a month on yearly billing, plus GST" },
        { item: "Payment fees", cost: "About 4.4% of online sales on Basic" },
        { item: "Hosting for the storefront", cost: "Plaam spends ₹2,999 a month on hosting and infrastructure" },
        { item: "Upkeep, if you want us to run it", cost: "Store Ops plans start at ₹2,999 a month and include hosting" },
        {
          item: "The build",
          cost: "From ₹35,000 for eleven pages, Shopify setup included",
          costAbroad: "Quoted against a written scope",
        },
      ],
      note: "The plan and payment fees are the same as for a theme store. Prices checked in December 2026.",
    },
    includesHeading: "What a headless build includes",
    includes: [
      {
        title: "A storefront designed for your catalogue",
        text: "Pages, filters and product layouts built around how your customers compare and buy.",
      },
      {
        title: "Shopify's checkout and admin",
        text: "Checkout, inventory, orders and the admin stay on Shopify, so your team runs the store the way it already does.",
      },
      {
        title: "UPI, cards and cash on delivery",
        text: "Razorpay for UPI, cards and netbanking, plus cash on delivery with the limits and fees you choose.",
      },
      {
        title: "Features no app provides",
        text: "Small serverless functions for things like reviews and cart rules, built into the store instead of bolted on.",
      },
      {
        title: "Speed and search basics",
        text: "A React frontend that loads only what each page needs, clean titles and descriptions, and analytics from day one.",
      },
      {
        title: "Code you own",
        text: "The frontend lives in your own repository and the Shopify store is in your name.",
      },
    ],
    proofHeading: "Headless stores we built, in numbers",
    proof: [
      { value: "About 17%", label: "of Plaam's visitors buy. ₹12.8 lakh+ in sales and 1,315 orders since May 2026.", to: "/work/plaam" },
      { value: "About 14%", label: "of Lavvi's visitors buy. ₹5.3 lakh+ in sales and 491 orders since August 2026.", href: "https://www.lavvistore.com/" },
      { value: "₹2,999", label: "a month: what Plaam spends on hosting and infrastructure. It sells ₹1.7 lakh+ a month.", to: "/work/plaam" },
    ],
    proofNote: "Typical online stores convert 1–3% of visitors.",
    stepsHeading: "How a headless build runs",
    steps: [
      { title: "Theme or headless?", text: "A call about what you sell and which apps you use. If a theme is enough, we say so and quote a theme build." },
      { title: "A written scope and a quote", text: "Pages, filters, payments, integrations and hosting, listed, so you know exactly what you are paying for." },
      { title: "A preview every week", text: "You see the storefront working on your phone as it is built, connected to your real Shopify products." },
      { title: "Launch and Store Ops", text: "We test checkout and orders end to end before launch, then host and look after the frontend on a monthly plan if you want one." },
    ],
    faqs: [
      {
        q: "What is headless Shopify?",
        a: "Shopify keeps running everything behind the scenes: checkout, payments, inventory, orders and the admin. The pages customers browse are a separate website, in our case built with React, that reads products from Shopify's Storefront API.",
      },
      {
        q: "Is headless Shopify worth it for my store?",
        a: "It is worth it when your catalogue does not fit a theme, your brand needs a store nobody else has, a slow theme is costing you sales, or you need features no app provides. If you are testing a product, have a small catalogue or rely on many Shopify apps, a theme is usually the better buy, and we will tell you so.",
      },
      {
        q: "Do Shopify apps work with a headless store?",
        a: "Apps that work in the admin, such as shipping and invoicing, keep working. Apps that add things to your theme's pages, such as review widgets, usually need custom work, so list your apps before you decide.",
      },
      {
        q: "Do you use Hydrogen?",
        a: "Hydrogen, Shopify's own React framework, is a solid choice. Our stores use React with Vite and the Storefront API, which lets us host the frontend wherever it is cheapest for the client. Either way, checkout stays on Shopify.",
      },
      {
        q: "Can I move my theme store to headless later?",
        a: "Yes. Your products, customers and orders stay in Shopify, so moving to headless replaces only the pages customers see.",
      },
      {
        q: "What does a headless store cost to run?",
        a: "The Shopify plan and payment fees are the same as for a theme store. On top comes hosting for the frontend: Plaam spends ₹2,999 a month on hosting and infrastructure. Our Store Ops plans start at ₹2,999 a month and include hosting.",
      },
    ],
    related: [
      { label: "Headless Shopify pricing in India", to: "/blog/headless-shopify-pricing-india" },
      { label: "Headless Shopify: when it is worth it", to: "/blog/headless-shopify-when-its-worth-it" },
      { label: "Plaam case study", to: "/work/plaam" },
      { label: "What a Shopify store costs in India", to: "/blog/shopify-store-cost-india" },
      { label: "Shopify development", to: "/services/shopify-development" },
    ],
    cta: { label: "Ask about a headless store", to: "/contact", location: "svc_headless" },
  },
  "store-ops": {
    slug: "store-ops",
    name: "Store Ops",
    serviceType: "Shopify store maintenance",
    title: "Shopify Maintenance in India from ₹2,999 a Month | SiliconScale",
    description:
      "Shopify maintenance in India from ₹2,999 a month: hosting, backups, uptime checks, updates, fixes, new offers, speed and SEO upkeep, and a monthly report.",
    kicker: "Monthly plans for live stores",
    h1: "We keep it running. You keep selling.",
    mark: "You keep selling.",
    lede:
      "Store Ops is our monthly plan for live Shopify stores and web platforms. We host, back up, watch and keep improving the store, so you hear about problems from us, not from a customer.",
    answer: {
      q: "How much does Shopify maintenance cost in India?",
      a: "Our Store Ops plans cost ₹2,999, ₹5,499 and ₹7,499 a month. Care covers hosting, uptime checks, daily backups, updates and small edits. Growth adds new pages, offers and banners each month, speed and SEO upkeep and a monthly report. Partner adds new features every month, priority fixes and a monthly call with the founders.",
    },
    includesHeading: "What every plan covers",
    includes: [
      { title: "Hosting and backups", text: "Hosting, uptime checks and daily backups." },
      { title: "Updates", text: "Security and app updates, applied and checked." },
      { title: "Small edits", text: "Text, prices, images and policy changes when you need them." },
      { title: "Fixes", text: "When something breaks, we fix it. On Partner, fixes jump the queue." },
    ],
    proofHeading: "What running a store costs, for real",
    proof: [
      {
        value: "₹2,999",
        label: "a month: what Plaam spends on hosting and infrastructure. It sells ₹1.7 lakh+ a month.",
        to: "/work/plaam",
      },
    ],
    plans: [
      {
        name: "Care",
        price: "₹2,999 a month",
        text: "Keep it running, secure and backed up: hosting, uptime checks and daily backups; security and app updates; small content edits.",
        ask: "Ask about Care",
      },
      {
        name: "Growth",
        price: "₹5,499 a month",
        text: "Keep it running and keep it improving: everything in Care, new pages, offers and banners each month, speed and SEO upkeep, and a monthly sales and traffic report.",
        ask: "Ask about Growth",
      },
      {
        name: "Partner",
        price: "₹7,499 a month",
        text: "A dev team on call: everything in Growth, new features every month, priority fixes and a monthly call with the founders.",
        ask: "Ask about Partner",
      },
    ],
    faqs: [
      {
        q: "What does Shopify maintenance include?",
        a: "Every Store Ops plan includes hosting, uptime checks, daily backups, security and app updates, and small content edits. Growth adds new pages, offers and banners each month, speed and SEO upkeep, and a monthly sales and traffic report. Partner adds new features every month, priority fixes and a monthly call with the founders.",
      },
      {
        q: "How much does Shopify maintenance cost per month in India?",
        a: "Our Store Ops plans cost ₹2,999 a month for Care, ₹5,499 a month for Growth and ₹7,499 a month for Partner. Every plan includes hosting, uptime checks, daily backups, security and app updates, and small content edits.",
      },
      {
        q: "How do I sign up?",
        a: "Plans are not bought on the site. Send us a message through the contact form with your store's address, and we will look at it before recommending a plan.",
      },
      {
        q: "Which plan should a new store pick?",
        a: "Care, if the store mostly needs to stay up and safe. Growth, if you run offers every month and want a monthly sales and traffic report. Partner, if you plan new features and want a developer on call.",
      },
    ],
    related: [
      { label: "What Shopify maintenance costs in India", to: "/blog/shopify-maintenance-cost-india" },
      { label: "What a Shopify store costs in India", to: "/blog/shopify-store-cost-india" },
      { label: "Shopify development", to: "/services/shopify-development" },
      { label: "Plaam case study", to: "/work/plaam" },
    ],
    cta: { label: "Ask about a Store Ops plan", to: "/contact", location: "svc_store_ops" },
  },
  "shopify-developer-nellore": {
    slug: "shopify-developer-nellore",
    name: "Shopify developer in Nellore",
    serviceType: "Shopify store development",
    title: "Shopify Developer in Nellore, Andhra Pradesh | SiliconScale",
    description:
      "Shopify Partner studio based in Nellore, building and running Shopify stores with UPI, COD and Razorpay. Our live stores convert 14–17% of visitors.",
    kicker: "Based in Nellore, Andhra Pradesh",
    h1: "Shopify stores built in Nellore, for businesses across Andhra Pradesh.",
    mark: "built in Nellore,",
    lede:
      "SiliconScale Tech is a commerce engineering studio and registered Shopify Partner based in Nellore. We design, build and run Shopify stores for businesses in Nellore and across Andhra Pradesh and Telangana, with UPI, cash on delivery and Razorpay set up properly.",
    answer: {
      q: "Is there a Shopify developer in Nellore?",
      a: "Yes. SiliconScale Tech is a registered Shopify Partner studio based in Nellore, Andhra Pradesh. We build new Shopify stores and custom headless storefronts, set up ordering on WhatsApp, and look after live stores from ₹2,999 a month.",
    },
    areaServed: ["Nellore", "Andhra Pradesh", "Telangana", "India"],
    includesHeading: "What we do for a business selling online",
    includes: [
      {
        title: "A store that takes UPI and cash on delivery",
        text: "Razorpay for UPI, cards and netbanking, plus cash on delivery with the limits and fees you choose.",
      },
      {
        title: "From Instagram and WhatsApp to your own store",
        text: "Your products, prices and photos set up on Shopify, so orders stop living in chats and screenshots.",
      },
      {
        title: "Orders on WhatsApp",
        text: "An ordering agent that takes the order in a WhatsApp chat and records it in Shopify, with payment by Razorpay link or UPI.",
      },
      {
        title: "Telugu and English",
        text: "Talk to us in Telugu or English. This website has a Telugu version too.",
      },
      {
        title: "Shipping and order updates",
        text: "Shipping, WhatsApp order updates, reviews, invoices and the tools your team already uses, connected to the store.",
      },
      {
        title: "Care after launch",
        text: "Store Ops plans for hosting, backups, updates, fixes and monthly improvements.",
      },
    ],
    proofHeading: "Stores and platforms we built, in numbers",
    proof: [
      { value: "About 17%", label: "of Plaam's visitors buy. ₹12.8 lakh+ in sales and 1,315 orders since May 2026.", to: "/work/plaam" },
      { value: "About 14%", label: "of Lavvi's visitors buy. ₹5.3 lakh+ in sales and 491 orders since August 2026.", href: "https://www.lavvistore.com/" },
      { value: "100+", label: "customers every day use WorkMitra, a home services booking platform in Kakinada.", to: "/work" },
    ],
    proofNote: "Typical online stores convert 1–3% of visitors.",
    stepsHeading: "How a project runs",
    steps: [
      { title: "A call about your business", text: "What you sell, who buys it and how orders reach you today. We say honestly whether Shopify fits." },
      { title: "A written scope and a quote", text: "Pages, products, payments, shipping and integrations, listed, so you know exactly what you are paying for." },
      { title: "A preview every week", text: "You see the store working as it is built, on your phone, not a big reveal at the end." },
      { title: "Launch and Store Ops", text: "We test payments and orders end to end before launch, then keep the store running on a monthly plan if you want one." },
    ],
    faqs: [
      {
        q: "Do you only work with businesses in Nellore?",
        a: "No. We are based in Nellore, Andhra Pradesh, and work with brands across India and abroad. Calls, previews and handover all happen online.",
      },
      {
        q: "How much does a Shopify store cost in India?",
        a: "Four things add up: the Shopify plan (Basic is ₹1,499 a month on yearly billing, plus GST), payment fees of about 4.4% of online sales on Basic, the build, and upkeep after launch. We quote the build against a written scope. Our guide to Shopify store costs in India breaks down each part.",
      },
      {
        q: "Can customers pay by UPI and cash on delivery?",
        a: "Yes. Shopify Payments is not available to businesses based in India, so we connect Razorpay for UPI, cards and netbanking, and set up cash on delivery with any order limit or fee you want.",
      },
      {
        q: "Can we talk in Telugu?",
        a: "Yes. We work in Telugu and English, and this website has a Telugu version.",
      },
      {
        q: "Who owns the store and the code?",
        a: "You do. The Shopify store is in your name, and for headless stores the code lives in your own repository.",
      },
      {
        q: "What happens after launch?",
        a: "Your team runs orders from the Shopify admin. If you want us to look after the store, Store Ops plans start at ₹2,999 a month for hosting, backups, updates and small edits.",
      },
    ],
    related: [
      { label: "Shopify development", to: "/services/shopify-development" },
      { label: "Store Ops plans", to: "/services/store-ops" },
      { label: "WhatsApp ordering agent", to: "/whatsapp-agent" },
      { label: "What a Shopify store costs in India", to: "/blog/shopify-store-cost-india" },
      { label: "Plaam case study", to: "/work/plaam" },
    ],
    cta: { label: "Tell us about your business", to: "/contact", location: "svc_nellore" },
  },
}

export function servicePagePath(slug: string): string {
  return `/services/${slug}`
}
