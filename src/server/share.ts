import { createHash } from "node:crypto";
import { mkdir, rename } from "node:fs/promises";
import { join } from "node:path";
import { sharedVrPageUrl } from "../app/sharedVr";
import { isHeadsetUserAgent } from "../engine/capabilities";
import { LANDSCAPES, LIGHTING } from "../engine/catalog";
import { unpackBaked } from "../engine/vr/bakedFile";
import { HourlyLimit } from "./rateLimit";

/** Directory that holds shared scenes; mount a persistent volume here. */
const DATA_DIR = process.env.DATA_DIR ?? "./data/shares";
const MAX_IMAGE_BYTES = 1_000_000;
const MAX_STATE_CHARS = 6_000;
const ID_LENGTH = 10;
const ID_PATTERN = new RegExp(`^[A-Za-z0-9_-]{${ID_LENGTH}}$`);
const MOST_SHARES_PER_HOUR = 30;
const MOST_VR_UPLOADS_PER_HOUR = 20;
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
/** Several times what a detailed scene takes. */
export const MAX_VR_PICTURE_BYTES = 12_000_000;
/** Multipart overhead on top of the image and the scene state. */
export const MAX_SHARE_REQUEST_BYTES = MAX_IMAGE_BYTES + MAX_STATE_CHARS + 16_384;

interface ShareRecord {
  readonly state: string;
  readonly createdAt: string;
}

const shares = new HourlyLimit(MOST_SHARES_PER_HOUR);
const vrUploads = new HourlyLimit(MOST_VR_UPLOADS_PER_HOUR);

const imagePath = (id: string) => join(DATA_DIR, `${id}.jpg`);
const recordPath = (id: string) => join(DATA_DIR, `${id}.json`);
const vrPath = (id: string) => join(DATA_DIR, `${id}.vrp`);

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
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
  if (shares.isExceededBy(request)) return json({ error: "Too many shares, try again later." }, 429);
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
  return json({ id, url: `${origin(request)}/s/${id}`, hasVrPicture: await Bun.file(vrPath(id)).exists() });
}

async function readRecord(id: string): Promise<ShareRecord | null> {
  if (!ID_PATTERN.test(id)) return null;
  const file = Bun.file(recordPath(id));
  return (await file.exists()) ? ((await file.json()) as ShareRecord) : null;
}

type ShareRequest = Request & { readonly params: { readonly id: string } };

/** GET /s/:id: a page with Open Graph tags for crawlers, then a redirect into the scene. */
export function openShare(request: ShareRequest): Promise<Response> {
  // Rendering the scene in the browser of a headset makes all of its interface stutter.
  const opensVr = isHeadsetUserAgent(request.headers.get("user-agent") ?? "");
  return sharePage(request, (id, state) => (opensVr ? sharedVrPageUrl(id, state) : `/#${state}`));
}

/** GET /s/:id/vr: the same scene, but the page offers to enter VR instead of rendering it. */
export function openShareInVr(request: ShareRequest): Promise<Response> {
  return sharePage(request, sharedVrPageUrl);
}

async function sharePage(request: ShareRequest, targetOf: (id: string, state: string) => string): Promise<Response> {
  const record = await readRecord(request.params.id);
  if (!record) return Response.redirect(`${origin(request)}/`, 302);
  const base = origin(request);
  const target = targetOf(request.params.id, record.state);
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
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300", vary: "user-agent" } });
}

/** GET /s/:id/preview.jpg */
export async function shareImage(request: ShareRequest): Promise<Response> {
  const { id } = request.params;
  if (!ID_PATTERN.test(id)) return new Response("Not found", { status: 404 });
  const file = Bun.file(imagePath(id));
  if (!(await file.exists())) return new Response("Not found", { status: 404 });
  return new Response(file, { headers: { "content-type": "image/jpeg", "cache-control": IMMUTABLE_CACHE } });
}

/** GET /s/:id/picture.vrp */
export async function getShareVrPicture(request: ShareRequest): Promise<Response> {
  const { id } = request.params;
  const file = Bun.file(vrPath(id));
  if (!ID_PATTERN.test(id) || !(await file.exists())) return new Response("Not found", { status: 404 });
  return new Response(file, { headers: { "content-type": "application/octet-stream", "cache-control": IMMUTABLE_CACHE } });
}

const startsWith = (bytes: Uint8Array, text: string, offset = 0) => [...text].every((char, index) => bytes[offset + index] === char.charCodeAt(0));

async function isVrPicture(bytes: ArrayBuffer): Promise<boolean> {
  try {
    const { faces } = unpackBaked(bytes);
    const headers = await Promise.all(faces.map((face) => face.slice(0, 12).bytes()));
    return headers.every((header) => startsWith(header, "RIFF") && startsWith(header, "WEBP", 8));
  } catch {
    return false;
  }
}

/** PUT /s/:id/picture.vrp: adds a VR picture to a shared scene. Like the preview image, the first one stays. */
export async function putShareVrPicture(request: ShareRequest): Promise<Response> {
  if (vrUploads.isExceededBy(request)) return json({ error: "Too many VR pictures, try again later." }, 429);
  const { id } = request.params;
  if (!(await readRecord(id))) return json({ error: "This share does not exist." }, 404);
  if (Number(request.headers.get("content-length")) > MAX_VR_PICTURE_BYTES) return json({ error: "The VR picture is too large." }, 413);
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_VR_PICTURE_BYTES || !(await isVrPicture(bytes))) return json({ error: "Invalid VR picture." }, 400);
  if (!(await Bun.file(vrPath(id)).exists())) {
    // Half a file must never look finished.
    const part = `${vrPath(id)}.${crypto.randomUUID()}.part`;
    await Bun.write(part, bytes);
    await rename(part, vrPath(id));
  }
  return new Response(null, { status: 204 });
}
