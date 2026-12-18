import { useEffect, useMemo, useRef, type RefObject } from "react";
import { BirdFlock, type BirdView } from "./birds";
import type { ViewportController } from "./viewport";

const MAX_DEVICE_PIXEL_RATIO = 2;
const MAX_STEP_SECONDS = 0.1;

/**
 * Flies a flock over the view while the animation plays and draws it into an
 * overlay canvas every frame; paused, the birds hold still where they are.
 * Returns a drawing for still images, so a saved picture shows them too.
 */
export function useBirds(controller: ViewportController | null, overlayRef: RefObject<HTMLCanvasElement | null>, playing: boolean) {
  const flock = useMemo(() => new BirdFlock(), []);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const overlay = overlayRef.current;
    const context = overlay?.getContext("2d");
    if (!controller || !overlay || !context) return;
    let last = 0;
    let animation = requestAnimationFrame(function frame(now: number) {
      animation = requestAnimationFrame(frame);
      const dt = last ? Math.min(MAX_STEP_SECONDS, (now - last) / 1000) : 0;
      last = now;
      const ratio = Math.min(devicePixelRatio, MAX_DEVICE_PIXEL_RATIO);
      const width = Math.max(1, Math.round(overlay.clientWidth * ratio));
      const height = Math.max(1, Math.round(overlay.clientHeight * ratio));
      if (overlay.width !== width || overlay.height !== height) {
        overlay.width = width;
        overlay.height = height;
      }
      context.clearRect(0, 0, width, height);
      if (controller.camera.altitude >= 10) return;
      const view = controller.birdView(width, height);
      if (playingRef.current) flock.step(dt, view);
      flock.draw(context, view);
    });
    return () => cancelAnimationFrame(animation);
  }, [controller, overlayRef, flock]);

  return useMemo(() => (context: OffscreenCanvasRenderingContext2D, view: BirdView) => flock.draw(context, view), [flock]);
}
