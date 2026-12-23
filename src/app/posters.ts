import { GALLERY } from "./gallery";
import { PREVIEW_RENDERER_VERSION, previewHashForView } from "./previewKey";
import type { ViewState } from "./urlState";

/**
 * The field of view is vertical, so a view of any narrower shape is the middle of this wide one, pixel for pixel:
 * one picture fits every screen up to 21:9.
 */
export const POSTER_SIZE = { width: 3440, height: 1440, samples: 32 } as const;

export interface Poster {
  readonly id: string;
  /** Relative to the folder of the posters. */
  readonly file: string;
  readonly view: ViewState;
  /** Finds the stored picture; any change of the view or the renderer gives another hash. */
  readonly hash: string;
}

/** The scenes whose finished picture covers the page until the live view is as good. `bun run previews` makes them. */
export const POSTERS: readonly Poster[] = GALLERY.map(({ id, view }) => ({ id, file: `${id}.webp`, view, hash: previewHashForView(view) }));

const storedHashes = new Set(POSTERS.map(({ hash }) => hash));

export function posterAddress(hash: string): string {
  return `/api/posters/${PREVIEW_RENDERER_VERSION}/${hash}.webp`;
}

/** Address of the finished picture of this view; null when the view is not exactly a gallery scene. */
export function posterUrl(view: ViewState): string | null {
  const hash = previewHashForView(view);
  return storedHashes.has(hash) ? posterAddress(hash) : null;
}

/** Fetches a picture that will probably be needed next, so that it shows at once. */
export function preloadPoster(url: string | null): void {
  if (url !== null) new Image().src = url;
}
