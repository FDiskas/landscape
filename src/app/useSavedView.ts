import { useState } from "react";
import { loadSavedView, storeSavedView, type SavedView } from "./savedView";
import { renderGalleryThumbnail } from "./useThumbnails";
import type { ViewState } from "./urlState";
import type { ViewportController } from "./viewport";

export interface SavedViewSlot {
  readonly saved: SavedView | null;
  readonly saving: boolean;
  /** Keeps the current view, replacing the one saved before. */
  readonly saveCurrent: () => Promise<void>;
}

/** The visitor's own gallery entry, kept in this browser's local storage. */
export function useSavedView(controller: ViewportController | null, current: ViewState): SavedViewSlot {
  const [saved, setSaved] = useState<SavedView | null>(loadSavedView);
  const [saving, setSaving] = useState(false);

  async function saveCurrent(): Promise<void> {
    if (!controller || saving) return;
    setSaving(true);
    try {
      const next = { view: current, thumbnail: await renderGalleryThumbnail(controller, current) };
      if (!storeSavedView(next)) console.warn("The browser refused to store the view; it stays until the page closes.");
      setSaved(next);
    } finally {
      setSaving(false);
    }
  }

  return { saved, saving, saveCurrent };
}
