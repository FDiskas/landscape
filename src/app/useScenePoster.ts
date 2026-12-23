import { useEffect, useState, useSyncExternalStore } from "react";
import type { RefinementStore } from "./useViewport";

/** The picture that index.html shows while the page's code still loads. */
const OPENING_POSTER_ID = "opening-poster";

function openingPoster(): HTMLImageElement | null {
  return document.getElementById(OPENING_POSTER_ID) as HTMLImageElement | null;
}

export interface ScenePosterRequest {
  /** The finished picture of the current view; null when there is none. */
  readonly url: string | null;
  readonly isRefined: boolean;
  readonly isPlaying: boolean;
  /** Whether the page draws a live view at all. Without one, no picture stays that shows something else. */
  readonly isLive: boolean;
  readonly refinementStore: RefinementStore;
}

export interface ScenePosterState {
  /** Stays after the picture is hidden, so that it can fade out. */
  readonly src: string | null;
  readonly isShown: boolean;
  readonly onLoad: () => void;
}

/**
 * Covers the live view with the finished picture of an unchanged gallery scene until the live view is as good.
 * Once the person moves or changes something, the picture goes as soon as there is a live frame to show instead.
 */
export function useScenePoster({ url, isRefined, isPlaying, isLive, refinementStore }: ScenePosterRequest): ScenePosterState {
  // The opening picture is under way already. Asked for by its other address, it would be loaded twice.
  const [opening] = useState(() => ({ url, address: openingPoster()?.src ?? url }));
  const address = url === opening.url ? opening.address : url;
  const [src, setSrc] = useState(address);
  const [isCovering, setIsCovering] = useState(address !== null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const hasLiveFrame = useSyncExternalStore(refinementStore.subscribe, () => (refinementStore.getSnapshot()?.samples ?? 0) >= 1);

  const isWanted = address !== null && !isRefined && !isPlaying;
  if (isWanted && (src !== address || !isCovering)) {
    setSrc(address);
    setIsCovering(true);
  } else if (!isWanted && isCovering && (isRefined || hasLiveFrame || !isLive)) {
    setIsCovering(false);
  }

  // It lies under the page, so the picture above it can fade in without a dark moment.
  useEffect(() => {
    if (!isCovering) openingPoster()?.remove();
  }, [isCovering]);

  return { src, isShown: isCovering && loadedSrc === src, onLoad: () => setLoadedSrc(src) };
}
