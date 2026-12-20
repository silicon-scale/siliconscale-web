/**
 * The automatic reply a visitor gets after sending the contact form with an
 * email address. Same look as the enquiry email (lead-email.ts): one open
 * column, light by default with a dark palette for Apple Mail and Outlook,
 * app icon and live-text wordmark so Gmail's recolouring can't hide the logo.
 *
 * Only safe values are echoed back: the first name (short, plain) and the
 * options picked from the form's fixed lists. The free-text brief and company
 * name are never repeated, so the form can't be used to send someone else
 * arbitrary text from our domain.
 */

const SITE = "https://siliconscale.dev"
const ASSETS = `${SITE}/email`
const FONT = "'Sora','Segoe UI',Helvetica,Arial,sans-serif"
const WHATSAPP = "919121199293"
const WHATSAPP_LABEL = "+91 91211 99293"

const L = { bg: "#FFFFFF", ink: "#0B1220", body: "#1F2937", muted: "#4B5563", faint: "#6B7280", line: "#E3E8EF" }
const D = { bg: "#07090C", ink: "#F2F4F7", body: "#D5DBE3", muted: "#A9B4C2", faint: "#7D8796", line: "#23272E" }
const ACCENT = "#8FABD4"
const ON_ACCENT = "#0B1220"

/** Values the form offers; anything else is not echoed. */
const PROJECT_TYPES = ["Shopify store", "Custom platform", "AI agent", "Integrations", "Redesign", "Something else"]
const BUDGETS: Record<string, string> = { "35000 INR": "₹35k", "50000 INR": "₹50k", "100000 INR": "₹1L", Enterprise: "₹1L+" }
const TIMELINES = ["< 1 month", "1 – 3 months", "3 – 6 months", "6+ months"]

export type ConfirmEmailInput = {
  name: string
  projectType: string
  budget: string
  timeline: string
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

/** First word of the name, letters only, at most 30 characters; else no name. */
function safeFirstName(name: string): string {
  const first = (name.trim().split(/\s+/)[0] || "").replace(/[^\p{L}\p{M}'.-]/gu, "").slice(0, 30)
  return first.length >= 2 ? first : ""
}

function fact(k: string, v: string, width: string): string {
  return `<td class="f" valign="top" width="${width}" style="width:${width};padding:16px 12px 16px 0">
  <p class="c-faint" style="margin:0 0 4px;font-family:${FONT};font-size:12px;line-height:16px;color:${L.faint}">${esc(k)}</p>
  <p class="c-ink" style="margin:0;font-family:${FONT};font-size:15px;line-height:22px;font-weight:600;color:${L.ink}">${esc(v)}</p>
</td>`
}

export function confirmEmail(input: ConfirmEmailInput): { subject: string; html: string; text: string } {
  const first = safeFirstName(input.name)
  const project = PROJECT_TYPES.includes(input.projectType) ? input.projectType : ""
  const budget = BUDGETS[input.budget] ?? ""
  const timeline = TIMELINES.includes(input.timeline) ? input.timeline : ""
  const subject = "We've got your message – SiliconScale Tech"
  const hello = first ? `Thanks, ${first}. We've got your message.` : "Thanks. We've got your message."

  const facts = [
    project && ["Project", project],
    budget && ["Budget", budget],
    timeline && ["Timeline", timeline],
  ].filter(Boolean) as [string, string][]
  const factRow = facts.length
    ? `<tr><td class="b-line" style="border-top:1px solid ${L.line};border-bottom:1px solid ${L.line}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${facts
      .map(([k, v]) => fact(k, v, `${Math.floor(100 / facts.length)}%`))
      .join("")}</tr></table>
  </td></tr>`
    : ""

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
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Someone from our team will get back to you within 4–6 hours.&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" bgcolor="${L.bg}" style="background:${L.bg}">
<tr><td align="center" class="wrap" style="padding:40px 24px 44px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px">

  <tr><td style="padding:0 0 36px">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td valign="middle" width="42" style="width:42px">
        <a href="${SITE}"><img src="${ASSETS}/icon.png" width="32" height="32" alt="" style="display:block;border:0;width:32px;height:32px;border-radius:8px"></a>
      </td>
      <td valign="middle" style="font-family:${FONT};font-size:15px;line-height:20px;white-space:nowrap">
        <a href="${SITE}" class="c-ink" style="color:${L.ink};text-decoration:none;font-weight:600">SiliconScale<span class="logo-tech" style="font-weight:300;color:${L.muted}">&nbsp;Tech</span></a>
      </td>
    </tr></table>
  </td></tr>

  <tr><td>
    <p class="c-muted" style="margin:0 0 10px;font-family:${FONT};font-size:13px;line-height:18px;color:${L.muted}"><img src="${ASSETS}/marker.png" width="12" height="8" alt="" style="display:inline-block;border:0;width:12px;height:8px;margin-right:8px;vertical-align:1px">Enquiry received</p>
    <h1 class="h1 c-ink" style="margin:0 0 16px;font-family:${FONT};font-size:26px;line-height:34px;font-weight:600;letter-spacing:-0.4px;color:${L.ink}">${esc(hello)}</h1>
    <p class="c-body" style="margin:0 0 28px;font-family:${FONT};font-size:16px;line-height:26px;color:${L.body}">Thanks for contacting SiliconScale Tech. Someone from our team will get back to you within 4–6 hours, with questions if we have any.</p>
  </td></tr>

  ${factRow}

  <tr><td style="padding:28px 0 12px">
    <p class="c-body" style="margin:0 0 18px;font-family:${FONT};font-size:15px;line-height:24px;color:${L.body}">Need us sooner? Message us on WhatsApp and we'll pick it up from there.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" class="btn"><tr><td class="btn" bgcolor="${ACCENT}" style="background:${ACCENT};border-radius:10px">
      <a href="https://wa.me/${WHATSAPP}" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:${ON_ACCENT};text-decoration:none;border-radius:10px">Message us on WhatsApp</a>
    </td></tr></table>
  </td></tr>

  <tr><td style="padding:24px 0 36px">
    <p class="c-muted" style="margin:0;font-family:${FONT};font-size:14px;line-height:22px;color:${L.muted}">While you wait, see <a href="${SITE}/work" class="c-ink" style="color:${L.ink};font-weight:600;text-decoration:underline">stores we've built</a>.</p>
  </td></tr>

  <tr><td class="c-faint b-line" style="padding:20px 0 0;border-top:1px solid ${L.line};font-family:${FONT};font-size:12px;line-height:19px;color:${L.faint}">
    You're getting this because you sent an enquiry on siliconscale.dev. Reply to this email to add anything, or write to contact@siliconscale.dev.<br>
    SiliconScale Tech, Nellore, Andhra Pradesh. WhatsApp ${WHATSAPP_LABEL}.
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`

  const text = [
    hello,
    "",
    "Thanks for contacting SiliconScale Tech. Someone from our team will get back to you within 4–6 hours, with questions if we have any.",
    "",
    ...facts.map(([k, v]) => `${k}: ${v}`),
    facts.length ? "" : "",
    `Need us sooner? Message us on WhatsApp: https://wa.me/${WHATSAPP}`,
    "",
    "SiliconScale Tech",
    SITE,
  ].join("\n")

  return { subject, html, text }
}
