import type { VercelRequest, VercelResponse } from "@vercel/node"
import { getSql } from "../lib/server/db.js"
import { json, methodNotAllowed } from "../lib/server/response.js"

/**
 * Contact form enquiries.
 *
 * 1. Saves the enquiry in the `leads` table first, so a lead is never lost.
 * 2. Emails it to LEADS_TO (default contact@siliconscale.dev) through Resend,
 *    from the siliconscale.dev domain, with Reply-To set to the visitor.
 *
 * Needs RESEND_API_KEY in Vercel. Without it, enquiries are still saved and the
 * visitor still sees success; only the email waits.
 */

const LEADS_TO = process.env.LEADS_TO || "contact@siliconscale.dev"
const LEADS_FROM = process.env.LEADS_FROM || "SiliconScale Website <enquiries@mail.siliconscale.dev>"

const LIMITS = {
  name: 120,
  company: 160,
  phone: 40,
  email: 200,
  projectType: 80,
  budget: 40,
  timeline: 40,
  description: 4000,
  page: 300,
}

type Lead = Record<keyof typeof LIMITS, string>

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : ""
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

async function ensureTable(): Promise<void> {
  const sql = getSql()
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      project_type TEXT,
      budget TEXT,
      timeline TEXT,
      description TEXT NOT NULL,
      page TEXT,
      ip TEXT,
      emailed BOOLEAN NOT NULL DEFAULT false,
      email_error TEXT
    )`
}

async function sendEmail(lead: Lead, id: number): Promise<string | null> {
  const key = process.env.RESEND_API_KEY
  if (!key) return "RESEND_API_KEY is not set"

  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Business", lead.company],
    ["Phone / WhatsApp", lead.phone],
    ["Email", lead.email || "Not given"],
    ["Looking for", lead.projectType || "Not given"],
    ["Budget", lead.budget || "Not given"],
    ["Timeline", lead.timeline || "Not given"],
    ["Sent from", lead.page || "siliconscale.dev"],
  ]
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nWhat they sell and what's stuck:\n${lead.description}\n\nLead #${id}`
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0B1220;line-height:1.5">
<h2 style="font-size:18px;margin:0 0 12px">New enquiry from ${escapeHtml(lead.name)}, ${escapeHtml(lead.company)}</h2>
<table style="border-collapse:collapse">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#4B5563;vertical-align:top">${k}</td><td style="padding:4px 0"><b>${escapeHtml(v)}</b></td></tr>`,
    )
    .join("")}</table>
<p style="margin:16px 0 4px;color:#4B5563">What they sell and what's stuck</p>
<p style="margin:0;white-space:pre-wrap">${escapeHtml(lead.description)}</p>
<p style="margin:16px 0 0;color:#4B5563;font-size:12px">Lead #${id}. ${lead.email ? "Reply to this email to answer them directly." : "No email given; contact them by phone or WhatsApp."}</p>
</div>`

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: LEADS_FROM,
      to: [LEADS_TO],
      reply_to: lead.email || undefined,
      subject: `New enquiry: ${lead.name}, ${lead.company}${lead.projectType ? ` (${lead.projectType})` : ""}`,
      text,
      html,
    }),
  })
  if (res.ok) return null
  return `Resend ${res.status}: ${(await res.text()).slice(0, 300)}`
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    methodNotAllowed(res, ["POST"])
    return
  }

  const body = (typeof req.body === "string" ? safeParse(req.body) : req.body) ?? {}

  // Hidden field that people never fill in; bots often do. Pretend success.
  if (clean(body.website, 200)) {
    json(res, 200, { ok: true })
    return
  }

  const lead = Object.fromEntries(
    Object.entries(LIMITS).map(([k, max]) => [k, clean(body[k], max)]),
  ) as Lead

  if (lead.name.length < 2 || lead.company.length < 2 || lead.description.length < 10) {
    json(res, 400, { error: "Please fill in your name, business and a short description." })
    return
  }
  if (!/\d{6,}/.test(lead.phone.replace(/\D/g, ""))) {
    json(res, 400, { error: "Please enter a phone or WhatsApp number we can reach." })
    return
  }
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    json(res, 400, { error: "That email address doesn't look right." })
    return
  }

  const ip = String(req.headers["x-forwarded-for"] ?? "").split(",")[0]?.trim() || null

  try {
    await ensureTable()
    const sql = getSql()

    if (ip) {
      const recent = await sql`SELECT count(*)::int AS n FROM leads WHERE ip = ${ip} AND created_at > now() - interval '10 minutes'`
      if ((recent[0]?.n ?? 0) >= 5) {
        json(res, 429, { error: "Too many messages in a short time. Please try again in a few minutes." })
        return
      }
    }

    const inserted = await sql`
      INSERT INTO leads (name, company, phone, email, project_type, budget, timeline, description, page, ip)
      VALUES (${lead.name}, ${lead.company}, ${lead.phone}, ${lead.email || null}, ${lead.projectType || null},
              ${lead.budget || null}, ${lead.timeline || null}, ${lead.description}, ${lead.page || null}, ${ip})
      RETURNING id`
    const id = Number(inserted[0].id)

    const emailError = await sendEmail(lead, id).catch((e: unknown) => String(e).slice(0, 300))
    await sql`UPDATE leads SET emailed = ${emailError === null}, email_error = ${emailError} WHERE id = ${id}`
    if (emailError) console.error("[contact] email not sent for lead", id, emailError)

    json(res, 200, { ok: true })
  } catch (error) {
    console.error("[contact]", error)
    json(res, 500, { error: "Failed to send message. Please try again, or email contact@siliconscale.dev." })
  }
}

function safeParse(s: string): Record<string, unknown> | null {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}
