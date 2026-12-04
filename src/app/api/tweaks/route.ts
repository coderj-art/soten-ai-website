// DEV-ONLY tool: saves James's tweak-panel changes to tweaks/overrides.json on this machine.
// Returns 404 anywhere except `next dev`, so it never works on a deployed site.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const FILE = path.join(process.cwd(), "tweaks", "overrides.json");
const dev = process.env.NODE_ENV === "development";
const notFound = () => new Response("Not found", { status: 404 });

export async function GET() {
  if (!dev) return notFound();
  try {
    return new Response(await readFile(FILE, "utf8"), { headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ vars: {}, els: {} });
  }
}

export async function POST(req: Request) {
  if (!dev) return notFound();
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || typeof body.vars !== "object" || typeof body.els !== "object") {
    return Response.json({ ok: false, error: "Expected { vars, els }" }, { status: 400 });
  }
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify({ savedAt: new Date().toISOString(), vars: body.vars, els: body.els }, null, 2));
  return Response.json({ ok: true, file: "tweaks/overrides.json" });
}
