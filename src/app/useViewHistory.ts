import { useEffect, useRef } from "react";
import { readViewState, writeViewState, type ViewState } from "./urlState";

/** A gesture, such as a drag or a slider move, counts as one change when its updates come closer together than this. */
const SETTLE_DELAY_MS = 400;

/**
 * Keeps the location hash and the view in step, in both directions, so Back and Forward work as undo and redo.
 * View to hash: every settled change adds a history entry. The first write replaces the entry the page opened with.
 * Hash to view: Back, Forward and a hand-edited hash call `onNavigate` with the view the hash describes.
 */
export function useViewHistory({ settings, camera }: ViewState, onNavigate: (view: ViewState) => void): void {
  const lastHashRef = useRef<string | null>(null);
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;

  useEffect(() => {
    const timer = setTimeout(() => {
      const hash = writeViewState({ settings, camera });
      if (hash === lastHashRef.current) return;
      const write = lastHashRef.current === null ? history.replaceState : history.pushState;
      write.call(history, null, "", hash);
      lastHashRef.current = hash;
    }, SETTLE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [settings, camera]);

  useEffect(() => {
    const onHashChange = () => {
      const view = readViewState(location.hash);
      lastHashRef.current = writeViewState(view);
      onNavigateRef.current(view);
    };
    addEventListener("hashchange", onHashChange);
    return () => removeEventListener("hashchange", onHashChange);
  }, []);
}
