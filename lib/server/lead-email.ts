/**
 * The email SiliconScale receives for each contact form enquiry.
 *
 * Design, after studying how Vercel, Linear, Stripe and React Email's own
 * templates lay out notification emails:
 * - One open column, 560px wide, no card or box around it.
 * - The headline says what happened in one sentence; the brief follows straight
 *   away, because it's what you read first. Project, budget and timeline sit in
 *   one row between hairlines; contact details are rows below.
 * - One accent moment: the Signal Blue "Reply on WhatsApp" button.
 *
 * Dark mode: light by default, with a full dark palette under
 * prefers-color-scheme (Apple Mail, iOS Mail, Outlook apps) and [data-ogsc]
 * (Outlook.com). Gmail's apps ignore that query and recolour the email
 * themselves, so there's no dark ink inside images: the wordmark is live text
 * and the logo is the app icon, which carries its own dark tile.
 */

export type LeadEmailInput = {
  id: number
  name: string
  company: string
  phone: string
  email: string
  projectType: string
  budget: string
  timeline: string
  description: string
  page: string
  /** Where the visit came from, e.g. "Google Ads" or "linkedin / social"; empty if unknown. */
  source?: string
  receivedAt: Date
}

const SITE = "https://siliconscale.dev"
const ASSETS = `${SITE}/email`
const FONT = "'Sora','Segoe UI',Helvetica,Arial,sans-serif"

// Light (default) and dark palettes from the brand kit.
const L = { bg: "#FFFFFF", ink: "#0B1220", body: "#1F2937", muted: "#4B5563", faint: "#6B7280", line: "#E3E8EF" }
const D = { bg: "#07090C", ink: "#F2F4F7", body: "#D5DBE3", muted: "#A9B4C2", faint: "#7D8796", line: "#23272E" }
const ACCENT = "#8FABD4"
const ON_ACCENT = "#0B1220"

const BUDGET_LABELS: Record<string, string> = {
  "35000 INR": "₹35k",
  "50000 INR": "₹50k",
  "100000 INR": "₹1L",
  Enterprise: "₹1L+",
}

const WANTS: Record<string, string> = {
  "Shopify store": "wants a Shopify store",
  "Custom platform": "wants a custom platform",
  "AI agent": "wants an AI agent",
  Integrations: "needs integrations",
  Redesign: "wants a redesign",
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

/** Digits for wa.me and tel: links; a bare 10-digit number is taken as Indian. */
function phoneDigits(phone: string): string {
  const d = phone.replace(/\D/g, "")
  if (d.length === 10) return `91${d}`
  if (d.length === 11 && d.startsWith("0")) return `91${d.slice(1)}`
  return d
}

function when(date: Date): string {
  const day = date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" })
  const time = date.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })
  return `${day} at ${time.replace(/\s?(am|pm)$/i, (m) => m.toLowerCase())} IST`
}

/** Label and value stacked; used for the project, budget and timeline row. */
function fact(k: string, v: string, cls: string, width: string): string {
  return `<td class="${cls}" valign="top" width="${width}" style="width:${width};padding:16px 12px 16px 0">
  <p class="c-faint" style="margin:0 0 4px;font-family:${FONT};font-size:12px;line-height:16px;color:${L.faint}">${esc(k)}</p>
  <p class="c-ink" style="margin:0;font-family:${FONT};font-size:15px;line-height:22px;font-weight:600;color:${L.ink}">${esc(v)}</p>
</td>`
}

/** Label on the left, value on the right, hairline above. */
function row(k: string, v: string, href?: string): string {
  const value = href
    ? `<a href="${esc(href)}" class="c-ink" style="color:${L.ink};text-decoration:none;word-break:break-word">${esc(v)}</a>`
    : esc(v)
  return `<tr>
  <td class="c-faint b-line" valign="top" style="padding:13px 16px 13px 0;border-top:1px solid ${L.line};font-family:${FONT};font-size:13px;line-height:20px;color:${L.faint};width:96px">${esc(k)}</td>
  <td class="c-ink b-line" valign="top" style="padding:13px 0;border-top:1px solid ${L.line};font-family:${FONT};font-size:14px;line-height:20px;font-weight:600;color:${L.ink}">${value}</td>
</tr>`
}

export function leadEmail(lead: LeadEmailInput): { subject: string; html: string; text: string } {
  const digits = phoneDigits(lead.phone)
  const first = lead.name.trim().split(/\s+/)[0] || lead.name
  const no = String(lead.id).padStart(3, "0")
  const budget = BUDGET_LABELS[lead.budget] ?? lead.budget
  const wants = WANTS[lead.projectType] ?? "sent an enquiry"
  const subject = `New enquiry: ${lead.name}, ${lead.company}${lead.projectType ? ` (${lead.projectType})` : ""}`

  const facts = [
    ["Project", lead.projectType || "Not said"],
    ["Budget", budget || "Not said"],
    ["Timeline", lead.timeline || "Not said"],
  ]
    .map(([k, v], i) => fact(k, v, `f f${i}`, ["38%", "24%", "38%"][i]))
    .join("")

  const rows = [
    row("Phone", lead.phone, digits ? `tel:+${digits}` : undefined),
    lead.email ? row("Email", lead.email, `mailto:${lead.email}`) : row("Email", "Not given"),
    row("Page", `siliconscale.dev${lead.page || "/contact"}`, `${SITE}${lead.page || "/contact"}`),
    lead.source ? row("Came from", lead.source) : "",
  ].join("")

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600&display=swap" rel="stylesheet">
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
  a[x-apple-data-detectors] { color:inherit !important; text-decoration:none !important; }
  @media (max-width:520px) {
    .wrap { padding:28px 20px 32px !important; }
    .h1 { font-size:23px !important; line-height:31px !important; }
    table.btn { width:100% !important; }
    .btn a { display:block !important; text-align:center !important; }
  }
  @media (max-width:360px) {
    .f { display:block !important; width:100% !important; padding:10px 0 !important; }
    .f0 { padding-top:16px !important; }
    .f2 { padding-bottom:16px !important; }
  }
  @media (prefers-color-scheme: dark) {
    body, .bg { background:${D.bg} !important; }
    .c-ink { color:${D.ink} !important; }
    .c-body { color:${D.body} !important; }
    .c-muted { color:${D.muted} !important; }
    .c-faint { color:${D.faint} !important; }
    .b-line { border-color:${D.line} !important; }
    .logo-tech { color:${D.muted} !important; }
  }
  [data-ogsc] .c-ink { color:${D.ink} !important; }
  [data-ogsc] .c-body { color:${D.body} !important; }
  [data-ogsc] .c-muted { color:${D.muted} !important; }
  [data-ogsc] .c-faint { color:${D.faint} !important; }
  [data-ogsb] .bg { background:${D.bg} !important; }
  [data-ogsb] .b-line { border-color:${D.line} !important; }
</style>
</head>
<body class="bg" style="margin:0;padding:0;background:${L.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(lead.company)}: ${esc(lead.description.slice(0, 120))}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" bgcolor="${L.bg}" style="background:${L.bg}">
<tr><td align="center" class="wrap" style="padding:40px 24px 44px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px">

  <!-- Header -->
  <tr><td style="padding:0 0 36px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="middle" width="42" style="width:42px">
        <a href="${SITE}"><img src="${ASSETS}/icon.png" width="32" height="32" alt="" style="display:block;border:0;width:32px;height:32px;border-radius:8px"></a>
      </td>
      <td valign="middle" style="font-family:${FONT};font-size:15px;line-height:20px;white-space:nowrap">
        <a href="${SITE}" class="c-ink" style="color:${L.ink};text-decoration:none;font-weight:600">SiliconScale<span class="logo-tech" style="font-weight:300;color:${L.muted}">&nbsp;Tech</span></a>
      </td>
      <td valign="middle" align="right" class="c-faint" style="font-family:${FONT};font-size:12px;line-height:16px;color:${L.faint};white-space:nowrap">Enquiry #${no}</td>
    </tr></table>
  </td></tr>

  <!-- What happened -->
  <tr><td>
    <p class="c-muted" style="margin:0 0 10px;font-family:${FONT};font-size:13px;line-height:18px;color:${L.muted}"><img src="${ASSETS}/marker.png" width="12" height="8" alt="" style="display:inline-block;border:0;width:12px;height:8px;margin-right:8px;vertical-align:1px">New website enquiry, ${esc(when(lead.receivedAt))}</p>
    <h1 class="h1 c-ink" style="margin:0 0 24px;font-family:${FONT};font-size:26px;line-height:34px;font-weight:600;letter-spacing:-0.4px;color:${L.ink}">${esc(lead.name)} from ${esc(lead.company)} ${esc(wants).replace(/ (\S+)$/, "&nbsp;$1")}.</h1>
  </td></tr>

  <!-- The brief, in their words -->
  <tr><td style="padding:0 0 28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td width="3" style="width:3px;background:${ACCENT};font-size:0;line-height:0">&nbsp;</td>
      <td class="c-body" style="padding:2px 0 2px 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${L.body};white-space:pre-wrap">${esc(lead.description)}</td>
    </tr></table>
  </td></tr>

  <!-- Project, budget, timeline -->
  <tr><td class="b-line" style="border-top:1px solid ${L.line};border-bottom:1px solid ${L.line}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${facts}</tr></table>
  </td></tr>

  <!-- Action -->
  <tr><td style="padding:28px 0 32px">
    ${
      digits
        ? `<table role="presentation" cellpadding="0" cellspacing="0" class="btn"><tr><td class="btn" bgcolor="${ACCENT}" style="background:${ACCENT};border-radius:10px">
      <a href="https://wa.me/${digits}" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:${ON_ACCENT};text-decoration:none;border-radius:10px">Reply to ${esc(first)} on WhatsApp</a>
    </td></tr></table>`
        : ""
    }
  </td></tr>

  <!-- Contact -->
  <tr><td style="padding:0 0 28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
  </td></tr>

  <!-- Footer -->
  <tr><td class="c-faint b-line" style="padding:20px 0 0;border-top:1px solid ${L.line};font-family:${FONT};font-size:12px;line-height:19px;color:${L.faint}">
    ${lead.email ? `Reply to this email to answer ${esc(first)} directly.` : `${esc(first)} left no email, so WhatsApp or a call is the way to reply.`}
    Saved on the website as enquiry #${no}.
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`

  const text = [
    `New enquiry #${no}: ${lead.name} from ${lead.company} ${wants}.`,
    when(lead.receivedAt),
    "",
    lead.description,
    "",
    `Project: ${lead.projectType || "Not said"}`,
    `Budget: ${budget || "Not said"}`,
    `Timeline: ${lead.timeline || "Not said"}`,
    "",
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || "Not given"}`,
    digits ? `WhatsApp: https://wa.me/${digits}` : "",
    `Page: siliconscale.dev${lead.page || "/contact"}`,
    lead.source ? `Came from: ${lead.source}` : "",
  ].join("\n")

  return { subject, html, text }
}
