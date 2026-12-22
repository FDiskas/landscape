import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { PREVIEW_RENDERER_VERSION } from "../app/previewKey";

const DATA_DIR = process.env.DATA_DIR ?? "./data";
const RUNTIME_CACHE_DIR = join(DATA_DIR, "previews");
const BUNDLED_PREVIEWS_DIR = join("src", "assets", "previews");
const HASH_FILE_PATTERN = /^([a-f0-9]{16})\.jpg$/;
const MAX_PREVIEW_BYTES = 250_000;
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const PUT_RATE_LIMIT = { windowMs: 60 * 60 * 1000, max: 120 };

const uploadHits = new Map<string, number[]>();

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function uploadRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (uploadHits.get(key) ?? []).filter((time) => now - time < PUT_RATE_LIMIT.windowMs);
  recent.push(now);
  uploadHits.set(key, recent);
  if (uploadHits.size > 5_000) {
    for (const [other, times] of uploadHits) {
      if (times.every((time) => now - time >= PUT_RATE_LIMIT.windowMs)) uploadHits.delete(other);
    }
  }
  return recent.length > PUT_RATE_LIMIT.max;
}

function parsePreviewParams(params: { readonly version: string; readonly file: string }): string | null {
  if (params.version !== PREVIEW_RENDERER_VERSION) return null;
  const match = HASH_FILE_PATTERN.exec(params.file);
  return match ? match[1]! : null;
}

/** GET /api/previews/:version/:file — serves pre-rendered or runtime-cached JPEG previews keyed by renderer version and hash. */
export function getPreviewImage(
  request: Request & { readonly params: { readonly version: string; readonly file: string } },
): Response {
  const hash = parsePreviewParams(request.params);
  if (!hash) return new Response("Not found", { status: 404 });
  const filename = `${hash}.jpg`;
  const candidates = [
    join(RUNTIME_CACHE_DIR, PREVIEW_RENDERER_VERSION, filename),
    join(BUNDLED_PREVIEWS_DIR, PREVIEW_RENDERER_VERSION, filename),
  ];
  for (const filePath of candidates) {
    if (!existsSync(filePath)) continue;
    return new Response(Bun.file(filePath), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": IMMUTABLE_CACHE,
      },
    });
  }
  return new Response("Not found", { status: 404 });
}

/** PUT /api/previews/:version/:file — caches a rendered JPEG preview on the server keyed by renderer version and hash. */
export async function putPreviewImage(
  request: Request & { readonly params: { readonly version: string; readonly file: string } },
): Promise<Response> {
  if (uploadRateLimited(clientKey(request))) return new Response("Too many requests", { status: 429 });
  const hash = parsePreviewParams(request.params);
  if (!hash) return new Response("Invalid preview key", { status: 400 });
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_PREVIEW_BYTES) return new Response("Preview too large", { status: 413 });
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_PREVIEW_BYTES || !isJpeg(bytes)) {
    return new Response("Invalid JPEG payload", { status: 400 });
  }
  const dir = join(RUNTIME_CACHE_DIR, PREVIEW_RENDERER_VERSION);
  const filePath = join(dir, `${hash}.jpg`);
  if (!existsSync(filePath)) {
    await mkdir(dir, { recursive: true });
    await Bun.write(filePath, bytes);
  }
  return new Response(null, { status: 204 });
}
