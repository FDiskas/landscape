import { GALLERY } from "./gallery";
import { PREVIEW_RENDERER_VERSION, previewHashForView } from "./previewKey";
import type { ViewState } from "./urlState";

export interface VrScene {
  readonly id: string;
  readonly view: ViewState;
  /** Finds the stored picture; any change of the view or the renderer gives another hash. */
  readonly hash: string;
}

/** The scenes whose VR pictures are made in advance by `bun run vr-scenes`. */
export const VR_SCENES: readonly VrScene[] = GALLERY.map(({ id, view }) => ({ id, view, hash: previewHashForView(view) }));

const storedHashes = new Set(VR_SCENES.map(({ hash }) => hash));

/** Address of the finished VR picture of this view; null when the view is not exactly a gallery scene. */
export function vrSceneUrl(view: ViewState): string | null {
  const hash = previewHashForView(view);
  return storedHashes.has(hash) ? `/api/vr/${PREVIEW_RENDERER_VERSION}/${hash}.vrp` : null;
}
