import { GALLERY } from "./gallery";
import { PREVIEW_RENDERER_VERSION, previewHashForView } from "./previewKey";
import type { ViewState } from "./urlState";

export interface VrScene {
  readonly id: string;
  readonly name: string;
  readonly view: ViewState;
  /** Finds the stored picture; any change of the view or the renderer gives another hash. */
  readonly hash: string;
}

/** The scenes whose VR pictures are made in advance by `bun run vr-scenes`. */
export const VR_SCENES: readonly VrScene[] = GALLERY.map(({ id, name, view }) => ({ id, name, view, hash: previewHashForView(view) }));

const scenesByHash = new Map(VR_SCENES.map((scene) => [scene.hash, scene]));

export const vrPictureUrl = ({ hash }: VrScene): string => `/api/vr/${PREVIEW_RENDERER_VERSION}/${hash}.vrp`;

/** The gallery scene that this view shows; null when anything about it was changed. */
export function vrSceneOf(view: ViewState): VrScene | null {
  return scenesByHash.get(previewHashForView(view)) ?? null;
}

/** Address of the finished VR picture of this view; null when the view is not exactly a gallery scene. */
export function vrSceneUrl(view: ViewState): string | null {
  const scene = vrSceneOf(view);
  return scene && vrPictureUrl(scene);
}
