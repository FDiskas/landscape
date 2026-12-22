import { GALLERY } from "./gallery";
import { PREVIEW_RENDERER_VERSION, previewHashForView } from "./previewKey";
import type { ViewState } from "./urlState";

export interface VrScene {
  readonly id: string;
  readonly view: ViewState;
  /** Names the stored picture; any change of the view gives another name. */
  readonly file: string;
}

const fileFor = (view: ViewState) => `${previewHashForView(view)}.vrp`;

/** The scenes whose VR pictures are made in advance by `bun run vr-scenes`. */
export const VR_SCENES: readonly VrScene[] = GALLERY.map(({ id, view }) => ({ id, view, file: fileFor(view) }));

const storedFiles = new Set(VR_SCENES.map(({ file }) => file));

/** Address of the finished VR picture of this view; null when the view is not exactly a gallery scene. */
export function vrSceneUrl(view: ViewState): string | null {
  const file = fileFor(view);
  return storedFiles.has(file) ? `/api/vr/${PREVIEW_RENDERER_VERSION}/${file}` : null;
}
