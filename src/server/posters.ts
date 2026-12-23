import { existsSync } from "node:fs";
import { POSTERS, posterAddress } from "../app/posters";
import { PREVIEW_RENDERER_VERSION } from "../app/previewKey";
import posterRecord from "../assets/posters/pictures.json";
import { POSTERS_DIR, picturePathsByHash } from "./storedPictures";

const HASH_FILE_PATTERN = /^([a-f0-9]{16})\.webp$/;
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

const posters = picturePathsByHash(POSTERS_DIR, posterRecord);

function storedPath(hash: string | undefined): string | null {
  const path = hash && posters.get(hash);
  return path && existsSync(path) ? path : null;
}

const notFound = () => new Response("Not found", { status: 404 });

/** GET /api/posters/:version/:file — serves the finished screen-size picture of a gallery scene. */
export function getPoster(request: Request & { readonly params: { readonly version: string; readonly file: string } }): Response {
  const { version, file } = request.params;
  const path = version === PREVIEW_RENDERER_VERSION ? storedPath(HASH_FILE_PATTERN.exec(file)?.[1]) : null;
  if (path === null) return notFound();
  return new Response(Bun.file(path), { headers: { "Content-Type": "image/webp", "Cache-Control": IMMUTABLE_CACHE } });
}

/**
 * GET /api/posters/opening — leads to the picture of the scene that the page opens with. index.html asks for it before
 * any code has loaded; the page then finds the same picture in the browser's cache.
 */
export function getOpeningPoster(): Response {
  const hash = POSTERS[0]?.hash;
  if (!hash || storedPath(hash) === null) return notFound();
  return new Response(null, { status: 302, headers: { Location: posterAddress(hash), "Cache-Control": "no-cache" } });
}
