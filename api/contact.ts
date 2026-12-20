import type { VercelRequest, VercelResponse } from "@vercel/node"
import { getSql } from "../lib/server/db.js"
import { json, methodNotAllowed } from "../lib/server/response.js"
import { leadEmail } from "../lib/server/lead-email.js"
import { confirmEmail } from "../lib/server/confirm-email.js"

/**
 * Contact form enquiries.
 *
 * 1. Saves the enquiry in the `leads` table first, so a lead is never lost.
 * 2. Emails it to LEADS_TO (default contact@siliconscale.dev) through Resend,
 *    from the siliconscale.dev domain, with Reply-To set to the visitor.
 *
 * 3. If the visitor gave an email, sends them an automatic "we've got your
 *    message" reply (at most one per address per 24 hours), Reply-To
 *    contact@siliconscale.dev.
 *
 * Needs RESEND_API_KEY in Vercel. Without it, enquiries are still saved and the
 * visitor still sees success; only the email waits.
 */

const LEADS_TO = process.env.LEADS_TO || "contact@siliconscale.dev"
const LEADS_FROM = process.env.LEADS_FROM || "SiliconScale Website <enquiries@mail.siliconscale.dev>"
const CONFIRM_FROM = process.env.CONFIRM_FROM || "SiliconScale Tech <hello@mail.siliconscale.dev>"
const CONFIRM_REPLY_TO = process.env.CONFIRM_REPLY_TO || "contact@siliconscale.dev"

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
  clickId: 200,
  clickIdType: 10,
  utmSource: 200,
  utmMedium: 200,
  utmCampaign: 200,
  landingPage: 200,
}

type Lead = Record<keyof typeof LIMITS, string>

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : ""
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
  // Where the visit came from (Google ad click ID and UTM tags), added Dec 2026.
  await sql`
    ALTER TABLE leads
      ADD COLUMN IF NOT EXISTS click_id TEXT,
      ADD COLUMN IF NOT EXISTS click_id_type TEXT,
      ADD COLUMN IF NOT EXISTS utm_source TEXT,
      ADD COLUMN IF NOT EXISTS utm_medium TEXT,
      ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
      ADD COLUMN IF NOT EXISTS landing_page TEXT,
      ADD COLUMN IF NOT EXISTS confirm_sent BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS confirm_error TEXT`
}

/** A short, human answer to "where did this lead come from?" for the email. */
function sourceLabel(lead: Lead): string {
  if (lead.clickId) return "Google Ads"
  const parts = [lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean)
  return parts.length ? parts.join(" / ") : ""
}

async function sendEmail(lead: Lead, id: number): Promise<string | null> {
  const key = process.env.RESEND_API_KEY
  if (!key) return "RESEND_API_KEY is not set"

  const { subject, html, text } = leadEmail({ ...lead, id, source: sourceLabel(lead), receivedAt: new Date() })
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: LEADS_FROM,
      to: [LEADS_TO],
      reply_to: lead.email || undefined,
      subject,
      text,
      html,
      // Marks the notification as machine-sent so the contact@ inbox's
      // auto-reply (Zoho out of office) doesn't answer it.
      headers: { "Auto-Submitted": "auto-generated", "X-Auto-Response-Suppress": "All" },
    }),
  })
  if (res.ok) return null
  return `Resend ${res.status}: ${(await res.text()).slice(0, 300)}`
}

/** The automatic reply to the visitor. Returns null when sent, else the reason. */
async function sendConfirmation(lead: Lead): Promise<string | null> {
  const key = process.env.RESEND_API_KEY
  if (!key) return "RESEND_API_KEY is not set"
  const { subject, html, text } = confirmEmail(lead)
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONFIRM_FROM,
      to: [lead.email],
      reply_to: CONFIRM_REPLY_TO,
      subject,
      text,
      html,
      headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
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
  if (!["gclid", "gbraid", "wbraid"].includes(lead.clickIdType)) {
    lead.clickIdType = ""
    lead.clickId = ""
  }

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
      INSERT INTO leads (name, company, phone, email, project_type, budget, timeline, description, page, ip,
                         click_id, click_id_type, utm_source, utm_medium, utm_campaign, landing_page)
      VALUES (${lead.name}, ${lead.company}, ${lead.phone}, ${lead.email || null}, ${lead.projectType || null},
              ${lead.budget || null}, ${lead.timeline || null}, ${lead.description}, ${lead.page || null}, ${ip},
              ${lead.clickId || null}, ${lead.clickIdType || null}, ${lead.utmSource || null},
              ${lead.utmMedium || null}, ${lead.utmCampaign || null}, ${lead.landingPage || null})
      RETURNING id`
    const id = Number(inserted[0].id)

    const emailError = await sendEmail(lead, id).catch((e: unknown) => String(e).slice(0, 300))
    await sql`UPDATE leads SET emailed = ${emailError === null}, email_error = ${emailError} WHERE id = ${id}`
    if (emailError) console.error("[contact] email not sent for lead", id, emailError)

    // Automatic reply to the visitor, at most once per address per 24 hours.
    if (lead.email) {
      const earlier = await sql`
        SELECT count(*)::int AS n FROM leads
        WHERE lower(email) = lower(${lead.email}) AND confirm_sent AND id <> ${id}
          AND created_at > now() - interval '24 hours'`
      if ((earlier[0]?.n ?? 0) === 0) {
        const confirmError = await sendConfirmation(lead).catch((e: unknown) => String(e).slice(0, 300))
        await sql`UPDATE leads SET confirm_sent = ${confirmError === null}, confirm_error = ${confirmError} WHERE id = ${id}`
        if (confirmError) console.error("[contact] confirmation not sent for lead", id, confirmError)
      }
    }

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
