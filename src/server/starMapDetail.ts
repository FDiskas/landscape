import { join } from "node:path";

const FACES_DIR = join("src", "assets", "stars-16k");
const ALLOWED_FACES = new Set(["px.jpg", "nx.jpg", "py.jpg", "ny.jpg", "pz.jpg", "nz.jpg"]);
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

/** Serves the 16K star cube faces from disk: imported into the page, they would stay in the server's memory. */
export async function starMapDetail(request: Request & { readonly params: { readonly face: string } }): Promise<Response> {
  const { face } = request.params;
  if (!ALLOWED_FACES.has(face)) return new Response("Not found", { status: 404 });
  const file = Bun.file(join(FACES_DIR, face));
  if (!(await file.exists())) return new Response("Not found", { status: 404 });
  return new Response(file, { headers: { "Content-Type": "image/jpeg", "Cache-Control": IMMUTABLE_CACHE } });
}
