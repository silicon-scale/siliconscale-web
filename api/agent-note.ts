import type { VercelRequest, VercelResponse } from "@vercel/node"
import { isConsoleRequest } from "../lib/server/console-auth.js"
import { badRequest, json, methodNotAllowed, serverError } from "../lib/server/response.js"

/**
 * A note from SiliconScale's agent team to Pavan: a store replied, or the morning brief.
 * Only the console can call it, and it always goes to our own inbox, never to an
 * address in the request.
 */
const TO = process.env.LEADS_TO || "contact@siliconscale.dev"
const FROM = "SiliconScale agents <agents@mail.siliconscale.dev>"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    methodNotAllowed(res, ["POST"])
    return
  }
  try {
    if (!(await isConsoleRequest(req))) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }
    const { subject, text } = (req.body ?? {}) as { subject?: unknown; text?: unknown }
    if (typeof subject !== "string" || typeof text !== "string" || !subject.trim() || !text.trim()) {
      badRequest(res, "subject and text are required")
      return
    }
    const key = process.env.RESEND_API_KEY
    if (!key) throw new Error("RESEND_API_KEY is not set")
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], subject: subject.replace(/[\r\n]+/g, " ").slice(0, 150), text: text.slice(0, 8000) }),
    })
    if (!sent.ok) throw new Error(`Resend ${sent.status}: ${(await sent.text()).slice(0, 300)}`)
    json(res, 200, { ok: true })
  } catch (error) {
    serverError(res, error)
  }
}
