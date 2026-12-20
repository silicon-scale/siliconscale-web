/**
 * The email sent to SiliconScale for each contact form enquiry, in the
 * SiliconScale brand kit: light ground, white card, Sora (with safe fallbacks,
 * since many inboxes strip web fonts), ink text, Signal Blue highlight band on
 * one word. Table layout and inline styles so it holds up in Gmail, Outlook
 * and Apple Mail.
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
const C = {
  ground: "#F4F6F9",
  surface: "#FFFFFF",
  line: "#D9DFE7",
  ink: "#0B1220",
  muted: "#4B5563",
  accent: "#8FABD4",
  accentText: "#4A6890",
}
const FONT = "'Sora','Segoe UI',Helvetica,Arial,sans-serif"

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/** Digits for wa.me and tel: links; a bare 10-digit number is taken as Indian. */
function phoneDigits(phone: string): string {
  const d = phone.replace(/\D/g, "")
  if (d.length === 10) return `91${d}`
  if (d.length === 11 && d.startsWith("0")) return `91${d.slice(1)}`
  return d
}

function ist(date: Date): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }) + " IST"
}

function button(href: string, label: string, primary: boolean): string {
  const bg = primary ? C.ink : C.surface
  const fg = primary ? "#FFFFFF" : C.ink
  const border = primary ? C.ink : C.line
  return `<td style="padding:0 8px 8px 0">
  <a href="${esc(href)}" style="display:inline-block;background:${bg};color:${fg};border:1px solid ${border};border-radius:999px;padding:10px 18px;font-family:${FONT};font-size:14px;font-weight:600;line-height:18px;text-decoration:none;white-space:nowrap">${esc(label)}</a>
</td>`
}

export function leadEmail(lead: LeadEmailInput): { subject: string; html: string; text: string } {
  const digits = phoneDigits(lead.phone)
  const firstName = lead.name.split(/\s+/)[0] || lead.name
  const rest = lead.name.slice(firstName.length)
  const subject = `New enquiry: ${lead.name}, ${lead.company}${lead.projectType ? ` (${lead.projectType})` : ""}`

  const details: [string, string][] = [
    ["Business", lead.company],
    ["Phone / WhatsApp", lead.phone],
    ["Email", lead.email || "Not given"],
    ["Looking for", lead.projectType || "Not given"],
    ["Budget", lead.budget || "Not given"],
    ["Timeline", lead.timeline || "Not given"],
  ]

  const actions = [
    digits ? button(`https://wa.me/${digits}`, "WhatsApp", true) : "",
    digits ? button(`tel:+${digits}`, "Call", false) : "",
    lead.email
      ? button(`mailto:${lead.email}?subject=${encodeURIComponent(`Re: your enquiry to SiliconScale Tech`)}`, "Email", false)
      : "",
  ].join("")

  const rows = details
    .map(
      ([k, v], i) => `<tr>
  <td style="padding:12px 0;border-top:${i === 0 ? "0" : `1px solid ${C.line}`};font-family:${FONT};font-size:13px;line-height:18px;color:${C.muted};width:130px;vertical-align:top">${esc(k)}</td>
  <td style="padding:12px 0;border-top:${i === 0 ? "0" : `1px solid ${C.line}`};font-family:${FONT};font-size:14px;line-height:20px;color:${v === "Not given" ? C.muted : C.ink};font-weight:${v === "Not given" ? 400 : 600};vertical-align:top">${esc(v)}</td>
</tr>`,
    )
    .join("")

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:${C.ground}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(lead.company)}: ${esc(lead.description.slice(0, 90))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground}">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px">

    <tr><td style="padding:0 4px 20px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/email/lockup-on-light.png" width="151" height="28" alt="SiliconScale Tech" style="display:block;border:0;width:151px;height:28px"></a></td>
        <td align="right" style="font-family:${FONT};font-size:12px;line-height:16px;color:${C.muted}">
          <span style="display:inline-block;width:10px;height:10px;background:${C.accent};margin-right:6px;vertical-align:-1px"></span>Website enquiry #${lead.id}
        </td>
      </tr></table>
    </td></tr>

    <tr><td style="background:${C.surface};border:1px solid ${C.line};border-radius:16px;padding:32px">

      <p style="margin:0 0 8px;font-family:${FONT};font-size:13px;line-height:18px;color:${C.accentText};font-weight:600">New enquiry, ${esc(ist(lead.receivedAt))}</p>
      <h1 style="margin:0 0 6px;font-family:${FONT};font-size:26px;line-height:34px;color:${C.ink};font-weight:600;letter-spacing:-0.3px">
        <span style="background:${C.accent};padding:0 6px;border-radius:2px">${esc(firstName)}</span>${esc(rest)} wants to talk.
      </h1>
      <p style="margin:0 0 24px;font-family:${FONT};font-size:15px;line-height:22px;color:${C.muted}">${esc(lead.company)}${lead.projectType ? `, ${esc(lead.projectType)}` : ""}</p>

      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr>${actions}</tr></table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${rows}</table>

      <p style="margin:0 0 8px;font-family:${FONT};font-size:13px;line-height:18px;color:${C.muted}">What they sell and what's stuck</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="background:${C.ground};border-left:3px solid ${C.accent};border-radius:4px;padding:16px 18px;font-family:${FONT};font-size:15px;line-height:23px;color:${C.ink};white-space:pre-wrap">${esc(lead.description)}</td>
      </tr></table>

    </td></tr>

    <tr><td style="padding:20px 4px 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.muted}">
      Sent from the contact form on <a href="${SITE}${esc(lead.page || "/contact")}" style="color:${C.accentText};text-decoration:none">siliconscale.dev${esc(lead.page || "/contact")}</a>.
      ${lead.email ? "Replying to this email answers them directly." : "They left no email; reach them by phone or WhatsApp."}
      A copy is saved as lead #${lead.id}.
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`

  const text = [
    `New enquiry from ${lead.name}, ${lead.company}`,
    ist(lead.receivedAt),
    "",
    ...details.map(([k, v]) => `${k}: ${v}`),
    "",
    "What they sell and what's stuck:",
    lead.description,
    "",
    digits ? `WhatsApp: https://wa.me/${digits}` : "",
    `Sent from siliconscale.dev${lead.page || "/contact"}. Lead #${lead.id}`,
  ]
    .filter((l) => l !== null)
    .join("\n")

  return { subject, html, text }
}
