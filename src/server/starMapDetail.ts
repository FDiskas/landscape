import { existsSync } from "node:fs";
import { join } from "node:path";

const ALLOWED_FACES = new Set(["px.jpg", "nx.jpg", "py.jpg", "ny.jpg", "pz.jpg", "nz.jpg"]);
const SEARCH_DIRS = ["dist/assets/stars-16k", ".cache/star-map/16k"] as const;
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

/** Serves optional build-generated 16K star cube faces when available, else 404 so clients stay on 8K. */
export function starMapDetail(request: Request & { readonly params: { readonly face: string } }): Response {
  const face = request.params.face;
  if (!ALLOWED_FACES.has(face)) return new Response("Not found", { status: 404 });
  for (const dir of SEARCH_DIRS) {
    const filePath = join(dir, face);
    if (!existsSync(filePath)) continue;
    const file = Bun.file(filePath);
    return new Response(file, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": IMMUTABLE_CACHE,
      },
    });
  }
  return new Response("Not found", { status: 404 });
}
