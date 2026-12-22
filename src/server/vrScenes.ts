import { join } from "node:path";
import { PREVIEW_RENDERER_VERSION } from "../app/previewKey";
import { VR_SCENES } from "../app/vrScenes";

export const VR_SCENES_DIR = join("src", "assets", "vr", PREVIEW_RENDERER_VERSION);
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

/** GET /api/vr/:version/:file — serves the finished VR picture of a gallery scene. */
export async function getVrScene(
  request: Request & { readonly params: { readonly version: string; readonly file: string } },
): Promise<Response> {
  const { version, file } = request.params;
  const isKnown = version === PREVIEW_RENDERER_VERSION && VR_SCENES.some((scene) => scene.file === file);
  const stored = Bun.file(join(VR_SCENES_DIR, file));
  if (!isKnown || !(await stored.exists())) return new Response("Not found", { status: 404 });
  return new Response(stored, { headers: { "Content-Type": "application/octet-stream", "Cache-Control": IMMUTABLE_CACHE } });
}
