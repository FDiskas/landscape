import { PREVIEW_RENDERER_VERSION } from "../app/previewKey";
import vrRecord from "../assets/vr/pictures.json";
import { VR_SCENES_DIR, picturePathsByHash } from "./storedPictures";

const HASH_FILE_PATTERN = /^([a-f0-9]{16})\.vrp$/;
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";

const vrPictures = picturePathsByHash(VR_SCENES_DIR, vrRecord);

/** GET /api/vr/:version/:file — serves the finished VR picture of a gallery scene. */
export async function getVrScene(
  request: Request & { readonly params: { readonly version: string; readonly file: string } },
): Promise<Response> {
  const { version, file } = request.params;
  const hash = version === PREVIEW_RENDERER_VERSION ? HASH_FILE_PATTERN.exec(file)?.[1] : undefined;
  const path = hash && vrPictures.get(hash);
  if (!path || !(await Bun.file(path).exists())) return new Response("Not found", { status: 404 });
  return new Response(Bun.file(path), { headers: { "Content-Type": "application/octet-stream", "Cache-Control": IMMUTABLE_CACHE } });
}
