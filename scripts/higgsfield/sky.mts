// Sky media for the Soten hero (dev tool, server-side only).
// Step 1: Seedream 5.0 Pro makes one sky photo ($0.108 at 2k).
// Step 2: Seedance 2.5 animates that photo into a 5-second 720p clip ($0.2647/s = $1.32).
// (MAGI-2 returns model_unavailable for this API account, 4 Dec 2026.)
// Run: pnpm hf:sky        (photo + video, about $0.51)
//      pnpm hf:sky photo  (photo only, $0.108)
// Needs HF_CREDENTIALS="KEY_ID:KEY_SECRET" in .env.local (git-ignored). The key is never printed.
import { config, higgsfield } from "@higgsfield/client/v2";
import { mkdir, writeFile } from "node:fs/promises";

const credentials = process.env.HF_CREDENTIALS;
if (!credentials || !credentials.includes(":") || credentials.startsWith("replace-with")) {
  console.error("HF_CREDENTIALS in .env.local is missing or still the placeholder (format KEY_ID:KEY_SECRET).");
  process.exit(1);
}
config({ credentials, maxPollTime: 25 * 60 * 1000 }); // video can take longer than the 5-minute default

const OUT = "research/media"; // git-ignored
const mode = process.argv[2] ?? "all"; // all | photo | video | fetch <request-id>
const photoOnly = mode === "photo";
import { readFile } from "node:fs/promises";

const SKY_PHOTO =
  "Wide cinematic photograph of the sky seen from just above the cloud layer. " +
  "Lower half: soft grey overcast cloud, dense and textured. Upper half: the cloud breaks open into a clear, deep azure blue sky, " +
  "warm sunlight glowing at the top right. Calm, hopeful, clean. No land, no people, no birds, no text, no aircraft. " +
  "Natural photographic colour, fine detail, plenty of empty sky for text on the left.";

const SKY_MOTION =
  "Slow, smooth upward camera drift through the clouds. The grey cloud thins and parts, revealing clear azure sky and sunlight. " +
  "Gentle, steady, no cuts, no shake, no zoom jumps.";

function check(label: string, status: string) {
  if (status === "completed") return;
  const why =
    status === "nsfw" ? "was flagged by moderation (not charged)" :
    status === "failed" ? "failed (not charged)" :
    status === "canceled" || status === "cancelled" ? "was canceled" :
    `ended with status ${status}`;
  console.error(`${label} ${why}. Stopping.`);
  process.exit(2);
}

async function save(url: string, file: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} for ${file}`);
  await writeFile(`${OUT}/${file}`, Buffer.from(await res.arrayBuffer()));
  console.log(`Saved ${OUT}/${file}`);
}

try {
  await mkdir(OUT, { recursive: true });

  if (mode === "fetch") {
    // Collect a finished request by its ID (from the console's Requests tab) without paying again.
    const id = process.argv[3];
    if (!id) { console.error("Usage: pnpm hf:sky fetch <request-id>"); process.exit(1); }
    const res = await fetch(`https://api.higgsfield.ai/requests/${encodeURIComponent(id)}/status`, {
      headers: { Authorization: `Key ${credentials}` },
    });
    const body = (await res.json()) as { status?: string; video?: { url?: string } };
    check("Request", String(body.status));
    if (!body.video?.url) { console.error("Completed but no video URL."); process.exit(2); }
    await save(body.video.url, "sky-seedance.mp4");
    process.exit(0);
  }

  let photoUrl: string | undefined;
  if (mode === "video") {
    photoUrl = (await readFile(`${OUT}/sky-seedream.url`, "utf8")).trim();
    console.log("Reusing saved photo.");
  } else {
  const photo = await higgsfield.subscribe("bytedance/seedream/v5.0/pro/text-to-image", {
    input: { prompt: SKY_PHOTO, resolution: "2k", aspect_ratio: "16:9" },
    withPolling: true,
  });
  check("Seedream photo", String(photo.status));
  photoUrl = (photo as { images?: { url: string }[] }).images?.[0]?.url;
  if (!photoUrl) { console.error("Seedream completed but returned no image URL."); process.exit(2); }
  console.log("Photo URL:", photoUrl);
  await save(photoUrl, "sky-seedream.png");
  await writeFile(`${OUT}/sky-seedream.url`, photoUrl);
  }

  if (!photoOnly) {
    // Submit without waiting, save the request ID straight away, then poll it ourselves.
    const sent = await higgsfield.subscribe("bytedance/seedance-2.5/image-to-video", {
      input: { image_url: photoUrl!, prompt: SKY_MOTION, duration: 5, resolution: "720p", generate_audio: false },
      withPolling: false,
    });
    const id = sent.request_id;
    if (!id) { console.error("Higgsfield accepted nothing (no request ID)."); process.exit(2); }
    await writeFile(`${OUT}/sky-seedance.request-id`, id);
    console.log("Request ID saved:", id, "(collect later with: pnpm hf:sky fetch <id>)");
    let body: { status?: string; video?: { url?: string } } = {};
    const until = Date.now() + 25 * 60 * 1000;
    while (Date.now() < until) {
      await new Promise((r) => setTimeout(r, 10_000));
      const res = await fetch(`https://api.higgsfield.ai/requests/${encodeURIComponent(id)}/status`, {
        headers: { Authorization: `Key ${credentials}` },
      });
      body = (await res.json()) as typeof body;
      if (body.status !== "queued" && body.status !== "in_progress") break;
    }
    check("Seedance video", String(body.status));
    const videoUrl = body.video?.url;
    if (!videoUrl) { console.error("Seedance completed but returned no video URL."); process.exit(2); }
    await save(videoUrl, "sky-seedance.mp4");
  }
} catch (err) {
  console.error("Request error:", err instanceof Error ? err.message : String(err));
  process.exit(3);
}
