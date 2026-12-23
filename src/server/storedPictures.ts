import { join } from "node:path";

/** Each committed picture: its file, relative to its folder, and the hash of the view that it shows. */
export type PictureRecord = Readonly<Record<string, string>>;

export const PICTURE_RECORD_FILE = "pictures.json";
export const PREVIEWS_DIR = join("src", "assets", "previews");
export const POSTERS_DIR = join("src", "assets", "posters");
export const VR_SCENES_DIR = join("src", "assets", "vr");

/**
 * Finds committed pictures by view hash. The file names stay the same when the renderer changes, but the
 * hashes do not, so an outdated picture is not found and never reaches a browser, which would keep it for a year.
 */
export function picturePathsByHash(dir: string, record: PictureRecord): ReadonlyMap<string, string> {
  return new Map(Object.entries(record).map(([file, hash]) => [hash, join(dir, file)]));
}
