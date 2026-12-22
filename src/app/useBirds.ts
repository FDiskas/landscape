import { useEffect, useMemo, type RefObject } from "react";
import { BirdFlock, type BirdView } from "./birds";
import type { ViewportController } from "./viewport";

const MAX_DEVICE_PIXEL_RATIO = 2;

/** The renderer owns the only animation clock, including the overlay. */
export function useBirds(controller: ViewportController | null, overlayRef: RefObject<HTMLCanvasElement | null>) {
  const flock = useMemo(() => new BirdFlock(), []);
  useEffect(() => {
    const overlay = overlayRef.current;
    const context = overlay?.getContext("2d");
    if (!controller || !overlay || !context) return;
    const redraw = () => {
      const view = controller.birdView(overlay.width, overlay.height);
      if (!view) return;
      context.clearRect(0, 0, overlay.width, overlay.height);
      flock.draw(context, view);
    };
    const observer = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, MAX_DEVICE_PIXEL_RATIO);
      overlay.width = Math.max(1, Math.round(overlay.clientWidth * ratio));
      overlay.height = Math.max(1, Math.round(overlay.clientHeight * ratio));
      redraw();
    });
    observer.observe(overlay);
    const unsubscribe = controller.subscribeView(redraw);
    return () => {
      unsubscribe();
      observer.disconnect();
    };
  }, [controller, overlayRef, flock]);
  return useMemo(
    () => (context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, view: BirdView) => flock.draw(context, view),
    [flock],
  );
}
