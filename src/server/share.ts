import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { LANDSCAPES, LIGHTING } from "../engine/catalog";

/** Directory that holds shared scenes; mount a persistent volume here. */
const DATA_DIR = process.env.DATA_DIR ?? "./data/shares";
const MAX_IMAGE_BYTES = 1_000_000;
const MAX_STATE_CHARS = 2_000;
const ID_LENGTH = 10;
const ID_PATTERN = new RegExp(`^[A-Za-z0-9_-]{${ID_LENGTH}}$`);
const RATE_LIMIT = { windowMs: 60 * 60 * 1000, max: 30 };
/** Multipart overhead on top of the image and the scene state. */
export const MAX_SHARE_REQUEST_BYTES = MAX_IMAGE_BYTES + MAX_STATE_CHARS + 16_384;

interface ShareRecord {
  readonly state: string;
  readonly createdAt: string;
}

const hits = new Map<string, number[]>();

const imagePath = (id: string) => join(DATA_DIR, `${id}.jpg`);
const recordPath = (id: string) => join(DATA_DIR, `${id}.json`);

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) for (const [other, times] of hits) if (times.every((time) => now - time >= RATE_LIMIT.windowMs)) hits.delete(other);
  return recent.length > RATE_LIMIT.max;
}

/** The public origin, behind a reverse proxy too; `PUBLIC_URL` overrides it. */
function origin(request: Request): string {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, "");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? new URL(request.url).protocol.replace(":", "");
  return host ? `${protocol}://${host}` : new URL(request.url).origin;
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] as string);

/** A stable id for a scene state, so sharing the same scene twice reuses one record. */
function idFor(state: string): string {
  return createHash("sha256").update(state).digest("base64url").slice(0, ID_LENGTH);
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function describe(state: string): { title: string; description: string } {
  const params = new URLSearchParams(state);
  const landscape = params.get("landscape");
  const lighting = params.get("lighting");
  const place = landscape && Object.hasOwn(LANDSCAPES, landscape) ? LANDSCAPES[landscape as keyof typeof LANDSCAPES].name : null;
  const light = lighting && Object.hasOwn(LIGHTING, lighting) ? LIGHTING[lighting as keyof typeof LIGHTING].name : null;
  const details = [place, light].filter(Boolean).join(" · ");
  return {
    title: details ? `${details} · Landscape Lab` : "Landscape Lab",
    description: "A procedurally generated landscape. Open it to look around and save it as a wallpaper.",
  };
}

/** POST /api/share: stores the preview image and the scene, returns a short link. */
export async function createShare(request: Request): Promise<Response> {
  if (rateLimited(clientKey(request))) return json({ error: "Too many shares, try again later." }, 429);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Expected a multipart form." }, 400);
  }
  const state = form.get("state");
  const image = form.get("image");
  if (typeof state !== "string" || state.length === 0 || state.length > MAX_STATE_CHARS) return json({ error: "Invalid scene state." }, 400);
  if (!(image instanceof Blob) || image.size === 0 || image.size > MAX_IMAGE_BYTES) return json({ error: "Invalid preview image." }, 400);
  const bytes = new Uint8Array(await image.arrayBuffer());
  if (!isJpeg(bytes)) return json({ error: "The preview must be a JPEG." }, 400);

  const normalized = state.replace(/^#/, "");
  const id = idFor(normalized);
  if (!(await Bun.file(recordPath(id)).exists())) {
    await mkdir(DATA_DIR, { recursive: true });
    await Bun.write(imagePath(id), bytes);
    const record: ShareRecord = { state: normalized, createdAt: new Date().toISOString() };
    // The record is written last: a link only exists once its image does.
    await Bun.write(recordPath(id), JSON.stringify(record));
  }
  return json({ id, url: `${origin(request)}/s/${id}` });
}

async function readRecord(id: string): Promise<ShareRecord | null> {
  if (!ID_PATTERN.test(id)) return null;
  const file = Bun.file(recordPath(id));
  return (await file.exists()) ? ((await file.json()) as ShareRecord) : null;
}

/** GET /s/:id: a page with Open Graph tags for crawlers, then a redirect into the scene. */
export async function openShare(request: Request & { params: { id: string } }): Promise<Response> {
  const record = await readRecord(request.params.id);
  if (!record) return Response.redirect(`${origin(request)}/`, 302);
  const base = origin(request);
  const target = `/#${record.state}`;
  const { title, description } = describe(record.state);
  const image = `${base}/s/${request.params.id}/preview.jpg`;
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Landscape Lab" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(`${base}/s/${request.params.id}`)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    <meta http-equiv="refresh" content="0;url=${escapeHtml(target)}" />
    <script>location.replace(${JSON.stringify(target).replace(/</g, "\\u003c")});</script>
  </head>
  <body></body>
</html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
}

/** GET /s/:id/preview.jpg */
export async function shareImage(request: Request & { params: { id: string } }): Promise<Response> {
  const { id } = request.params;
  if (!ID_PATTERN.test(id)) return new Response("Not found", { status: 404 });
  const file = Bun.file(imagePath(id));
  if (!(await file.exists())) return new Response("Not found", { status: 404 });
  return new Response(file, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
}
