import { readViewState, writeViewState, type ViewState } from "./urlState";

/** The one view a visitor keeps in the gallery, with the preview picture taken when it was saved. */
export interface SavedView {
  readonly view: ViewState;
  readonly thumbnail: string;
}

const STORAGE_KEY = "landscape-lab.saved-view";

export function loadSavedView(): SavedView | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (typeof stored !== "object" || stored === null) return null;
    const { hash, thumbnail } = stored as Record<string, unknown>;
    if (typeof hash !== "string" || typeof thumbnail !== "string") return null;
    return { view: readViewState(hash), thumbnail };
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses the write, for example in private mode or when storage is full. */
export function storeSavedView({ view, thumbnail }: SavedView): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ hash: writeViewState(view), thumbnail }));
    return true;
  } catch {
    return false;
  }
}
