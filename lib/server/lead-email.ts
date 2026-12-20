/**
 * The email SiliconScale receives for each contact form enquiry.
 *
 * Built dark on purpose, in the SiliconScale dark palette: phones in dark mode
 * (iOS Mail, Gmail) recolour light emails badly, but leave a dark email as it
 * is, so it looks the same everywhere. Brand pieces: lockup on dark, rising 14°
 * bars, the slanted Signal Blue tile marker, the highlight band behind the
 * first name, Sora with safe fallbacks. Tables and inline styles for Gmail,
 * Outlook and Apple Mail.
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
  receivedAt: Date
}

const SITE = "https://siliconscale.dev"
const ASSETS = `${SITE}/email`
const C = {
  ground: "#07090C",
  surface: "#12161D",
  raised: "#181D26",
  line: "#23272E",
  ink: "#F2F4F7",
  muted: "#A9B4C2",
  faint: "#6B7585",
  accent: "#8FABD4",
  onAccent: "#07090C",
}
const FONT = "'Sora','Segoe UI',Helvetica,Arial,sans-serif"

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

function ist(date: Date): string {
  return (
    date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }) + " IST"
  )
}

function marker(): string {
  return `<img src="${ASSETS}/marker.png" width="12" height="8" alt="" style="display:inline-block;border:0;width:12px;height:8px;margin-right:8px;vertical-align:1px">`
}

function label(text: string): string {
  return `<p style="margin:0 0 12px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:600;color:${C.muted};letter-spacing:0.2px">${marker()}${esc(text)}</p>`
}

function button(href: string, text: string, primary: boolean): string {
  const style = primary
    ? `background:${C.accent};color:${C.onAccent};border:1px solid ${C.accent}`
    : `background:${C.surface};color:${C.ink};border:1px solid ${C.line}`
  return `<td style="padding:0 8px 8px 0"><a href="${esc(href)}" style="display:inline-block;${style};border-radius:999px;padding:11px 20px;font-family:${FONT};font-size:14px;font-weight:600;line-height:18px;text-decoration:none;white-space:nowrap">${esc(text)}</a></td>`
}

function pill(text: string): string {
  return `<span style="display:inline-block;margin:0 6px 8px 0;background:${C.raised};border:1px solid ${C.line};border-radius:999px;padding:6px 12px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:600;color:${C.ink};white-space:nowrap">${esc(text)}</span>`
}

function detail(k: string, v: string, href?: string): string {
  const value = href
    ? `<a href="${esc(href)}" style="color:${C.ink};text-decoration:none;word-break:break-all">${esc(v)}</a>`
    : esc(v)
  return `<tr>
  <td style="padding:14px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:13px;line-height:20px;color:${C.faint};width:120px;vertical-align:top">${esc(k)}</td>
  <td style="padding:14px 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:14px;line-height:20px;color:${C.ink};font-weight:600;vertical-align:top">${value}</td>
</tr>`
}

export function leadEmail(lead: LeadEmailInput): { subject: string; html: string; text: string } {
  const digits = phoneDigits(lead.phone)
  const parts = lead.name.trim().split(/\s+/)
  const first = parts[0] || lead.name
  const rest = parts.slice(1).join(" ")
  const no = String(lead.id).padStart(3, "0")
  const subject = `New enquiry: ${lead.name}, ${lead.company}${lead.projectType ? ` (${lead.projectType})` : ""}`

  const pills = [lead.projectType, lead.budget && `Budget ${lead.budget}`, lead.timeline && `Timeline ${lead.timeline}`]
    .filter(Boolean)
    .map((p) => pill(p as string))
    .join("")

  const actions = [
    digits ? button(`https://wa.me/${digits}`, "WhatsApp", true) : "",
    digits ? button(`tel:+${digits}`, "Call", false) : "",
    lead.email ? button(`mailto:${lead.email}?subject=${encodeURIComponent("Your enquiry to SiliconScale Tech")}`, "Email", false) : "",
  ].join("")

  const details = [
    detail("Phone", lead.phone, digits ? `tel:+${digits}` : undefined),
    detail("Email", lead.email || "Not given", lead.email ? `mailto:${lead.email}` : undefined),
    detail("Business", lead.company),
    detail("Sent from", `siliconscale.dev${lead.page || "/contact"}`, `${SITE}${lead.page || "/contact"}`),
  ].join("")

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600&display=swap" rel="stylesheet">
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body { margin:0; padding:0; background:${C.ground}; }
  a[x-apple-data-detectors] { color:inherit !important; text-decoration:none !important; }
  @media (max-width:480px) {
    .ss-pad { padding-left:22px !important; padding-right:22px !important; }
    .ss-h1 { font-size:30px !important; line-height:38px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.ground}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.ground}">${esc(lead.company)}: ${esc(lead.description.slice(0, 110))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.ground}" style="background:${C.ground}">
<tr><td align="center" style="padding:28px 12px 36px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px">

  <tr><td style="padding:0 6px 22px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="middle"><a href="${SITE}" style="text-decoration:none"><img src="${ASSETS}/lockup-on-dark.png" width="151" height="28" alt="SiliconScale Tech" style="display:block;border:0;width:151px;height:28px"></a></td>
      <td valign="middle" align="right" style="font-family:${FONT};font-size:12px;line-height:16px;color:${C.muted};white-space:nowrap">Enquiry&nbsp;<span style="color:${C.ink};font-weight:600">#${no}</span></td>
    </tr></table>
  </td></tr>

  <tr><td bgcolor="${C.surface}" style="background:${C.surface};border:1px solid ${C.line};border-radius:20px;overflow:hidden">

    <img src="${ASSETS}/bars.png" width="600" alt="" style="display:block;border:0;width:100%;max-width:600px;height:auto;border-radius:20px 20px 0 0">

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="ss-pad" style="padding:4px 36px 34px">

      ${label(`New enquiry, ${ist(lead.receivedAt)}`)}
      <h1 class="ss-h1" style="margin:0 0 8px;font-family:${FONT};font-size:36px;line-height:44px;font-weight:600;letter-spacing:-0.6px;color:${C.ink}">
        <span style="background:${C.accent};color:${C.onAccent};padding:0 8px;border-radius:3px">${esc(first)}</span>${rest ? ` ${esc(rest)}` : ""}
      </h1>
      <p style="margin:0 0 20px;font-family:${FONT};font-size:16px;line-height:24px;color:${C.muted}">wants to talk about <span style="color:${C.ink};font-weight:600">${esc(lead.company)}</span>.</p>

      ${pills ? `<div style="margin:0 0 14px;line-height:0">${pills}</div>` : ""}

      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 30px"><tr>${actions}</tr></table>

      ${label("The brief")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 30px"><tr>
        <td bgcolor="${C.raised}" style="background:${C.raised};border:1px solid ${C.line};border-left:3px solid ${C.accent};border-radius:12px;padding:20px 22px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.ink};white-space:pre-wrap">${esc(lead.description)}</td>
      </tr></table>

      ${label("Contact")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${details}</table>

    </td></tr></table>
  </td></tr>

  <tr><td style="padding:22px 6px 0;font-family:${FONT};font-size:12px;line-height:19px;color:${C.faint}">
    ${lead.email ? `Reply to this email to answer ${esc(first)} directly.` : `${esc(first)} left no email; reach them on WhatsApp or by phone.`}
    A copy is saved on the website as enquiry #${no}.
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`

  const text = [
    `New enquiry #${no} from ${lead.name}, ${lead.company}`,
    ist(lead.receivedAt),
    "",
    `Looking for: ${lead.projectType || "Not given"}`,
    `Budget: ${lead.budget || "Not given"}`,
    `Timeline: ${lead.timeline || "Not given"}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || "Not given"}`,
    "",
    "The brief:",
    lead.description,
    "",
    digits ? `WhatsApp: https://wa.me/${digits}` : "",
    `Sent from siliconscale.dev${lead.page || "/contact"}`,
  ].join("\n")

  return { subject, html, text }
}
