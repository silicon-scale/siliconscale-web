import { createPublicKey, verify, type JsonWebKey } from "node:crypto"
import type { VercelRequest, VercelResponse } from "@vercel/node"
import { isAdminRequest } from "./auth.js"

/**
 * Lets SiliconScale's own console publish articles without a stored password.
 *
 * The console runs on Google Cloud. Google signs a short-lived token saying which
 * service account a server runs as, and for which website the token was made. We
 * accept only tokens signed by Google, made for siliconscale.dev, by the console's
 * account. That account may add a post, upload a cover, send Pavan a note and
 * answer people who wrote to hello@siliconscale.dev.
 * It can't change or delete posts, and can't open the admin pages.
 */
const CONSOLE = "agent-console@project-5614cce8-92a1-4829-9de.iam.gserviceaccount.com"
const AUDIENCE = "https://siliconscale.dev"
const ISSUERS = ["https://accounts.google.com", "accounts.google.com"]
const KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs"

type GoogleKey = JsonWebKey & { kid: string }
type Fetch = (url: string) => Promise<{ ok: boolean; json(): Promise<unknown> }>

let saved: { keys: GoogleKey[]; at: number } | null = null

async function googleKey(kid: string, get: Fetch): Promise<GoogleKey | undefined> {
  const find = () => saved?.keys.find((k) => k.kid === kid)
  if (saved && Date.now() - saved.at < 3_600_000 && find()) return find()
  // Google changes its keys every few days. An unknown key means ours are old, but don't ask more than once a minute.
  if (saved && Date.now() - saved.at < 60_000) return undefined
  const res = await get(KEYS_URL)
  if (!res.ok) throw new Error("Google's signing keys could not be read")
  saved = { keys: ((await res.json()) as { keys: GoogleKey[] }).keys, at: Date.now() }
  return find()
}

const part = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Record<string, unknown>

export async function isConsoleToken(token: string, get: Fetch = fetch, now = Date.now()): Promise<boolean> {
  try {
    const [head, body, signature, extra] = token.split(".")
    if (!head || !body || !signature || extra !== undefined) return false
    const { alg, kid } = part(head)
    if (alg !== "RS256" || typeof kid !== "string") return false
    const claims = part(body)
    const seconds = Math.floor(now / 1000)
    const right =
      ISSUERS.includes(String(claims.iss)) &&
      claims.aud === AUDIENCE &&
      claims.email === CONSOLE &&
      claims.email_verified === true &&
      typeof claims.exp === "number" &&
      claims.exp > seconds &&
      typeof claims.iat === "number" &&
      claims.iat <= seconds + 60
    if (!right) return false
    const key = await googleKey(kid, get)
    if (!key) return false
    return verify("RSA-SHA256", Buffer.from(`${head}.${body}`), createPublicKey({ key, format: "jwk" }), Buffer.from(signature, "base64url"))
  } catch {
    return false
  }
}

export async function isConsoleRequest(req: VercelRequest): Promise<boolean> {
  const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "")
  return token.length > 100 && token.length < 4096 ? isConsoleToken(token) : false
}

export async function requireAdminOrConsole(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  if (isAdminRequest(req) || (await isConsoleRequest(req))) return true
  res.status(401).json({ error: "Unauthorized" })
  return false
}
