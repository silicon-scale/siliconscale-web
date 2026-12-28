import type { VercelRequest, VercelResponse } from "@vercel/node"
import { isConsoleRequest } from "../lib/server/console-auth.js"
import { badRequest, json, methodNotAllowed, serverError } from "../lib/server/response.js"

/**
 * An answer to someone who wrote to hello@siliconscale.dev. Only the console can call it, for one
 * person at a time. The sender and the reply address are fixed here, and an automatic answer
 * must say that it is one, so nothing the console sends can pretend otherwise.
 */
const FROM = "hello@mail.siliconscale.dev"
const REPLY_TO = "hello@siliconscale.dev"
const NAMES = { automatic: "SiliconScale Tech", person: "Pavan Sohith, SiliconScale" }
const ADDRESS = /^[^\s@<>(),;:"[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i
const MESSAGE_ID = /^<[^<>\s]{1,300}>$/

interface Reply {
  to: string
  subject: string
  text: string
  thread: string[]
  byPerson: boolean
  key: string
}

/** The request, if everything in it is as it should be, or what is wrong with it. */
export function readReply(body: unknown): Reply | string {
  const b = (body ?? {}) as Record<string, unknown>
  if (typeof b.to !== "string" || b.to.length > 254 || !ADDRESS.test(b.to)) return "to must be one email address"
  if (typeof b.subject !== "string" || !b.subject.trim()) return "subject is required"
  if (typeof b.text !== "string" || !b.text.trim() || b.text.length > 8000) return "text is required, up to 8,000 characters"
  if (typeof b.byPerson !== "boolean") return "byPerson is required"
  if (typeof b.key !== "string" || !b.key || b.key.length > 600) return "key is required"
  if (!b.byPerson && !/sent automatically/i.test(b.text)) return "an automatic answer must say that it is one"
  const thread = Array.isArray(b.thread) ? b.thread.filter((x): x is string => typeof x === "string" && MESSAGE_ID.test(x)).slice(-10) : []
  return { to: b.to, subject: b.subject.replace(/[\r\n]+/g, " ").slice(0, 200), text: b.text, thread, byPerson: b.byPerson, key: b.key }
}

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
    const r = readReply(req.body)
    if (typeof r === "string") {
      badRequest(res, r)
      return
    }
    const key = process.env.RESEND_API_KEY
    if (!key) throw new Error("RESEND_API_KEY is not set")
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Asked twice for the same answer, Resend sends it once.
        "Idempotency-Key": (await digest(r.key)).slice(0, 64),
      },
      body: JSON.stringify({
        from: `${r.byPerson ? NAMES.person : NAMES.automatic} <${FROM}>`,
        to: [r.to],
        reply_to: REPLY_TO,
        subject: r.subject,
        text: r.text,
        headers: {
          ...(r.thread.length ? { "In-Reply-To": r.thread[r.thread.length - 1], References: r.thread.join(" ") } : {}),
          // Tells other machines not to answer this one.
          ...(r.byPerson ? {} : { "Auto-Submitted": "auto-replied" }),
        },
      }),
    })
    const said = sent.ok ? "" : (await sent.text()).slice(0, 300)
    // The same key with other words means that the first answer has already gone out.
    const repeated = sent.status === 409 && said.includes("invalid_idempotent_request")
    if (!sent.ok && !repeated) throw new Error(`Resend ${sent.status}: ${said}`)
    json(res, 200, { ok: true, repeated })
  } catch (error) {
    serverError(res, error)
  }
}

async function digest(text: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}
