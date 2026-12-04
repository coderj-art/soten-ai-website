import { z } from "zod";

const Body = z.object({
  email: z.email().max(254),
  company: z.string().max(200).optional(), // honeypot
});

// Best effort, per server instance. A Vercel Firewall rule is the real limit (BEFORE-LAUNCH.md).
const WINDOW_MS = 600_000, MAX = 5;
const hits = new Map<string, { n: number; until: number }>();
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  const h = hits.get(ip);
  if (!h || h.until < now) { hits.set(ip, { n: 1, until: now + WINDOW_MS }); return false; }
  return ++h.n > MAX;
}

const KIT = "https://api.kit.com/v4";

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  let host = "";
  try {
    host = new URL(origin ?? "").host;
  } catch {}
  if (!host || host !== req.headers.get("host")) return Response.json({ error: "forbidden" }, { status: 403 });
  if (limited(req.headers.get("x-real-ip") ?? "unknown")) return Response.json({ error: "slow_down" }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_email" }, { status: 400 });
  if (parsed.data.company) return Response.json({ ok: true });

  const { KIT_API_KEY: key, KIT_FORM_ID: form } = process.env;
  if (!key || !form) return Response.json({ error: "unavailable" }, { status: 503 });

  const send = (path: string, body: object) =>
    fetch(`${KIT}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Kit-Api-Key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });

  try {
    // Inactive until the form's confirmation email is accepted.
    const email_address = parsed.data.email;
    const created = await send("/subscribers", { email_address, state: "inactive" });
    if (!created.ok) throw new Error(`subscriber ${created.status}`);
    const added = await send(`/forms/${encodeURIComponent(form)}/subscribers`, { email_address });
    if (!added.ok) throw new Error(`form ${added.status}`);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("subscribe failed", e instanceof Error ? e.message : "unknown");
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
