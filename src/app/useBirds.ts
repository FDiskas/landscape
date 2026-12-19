import { useEffect, useMemo, type RefObject } from "react";
import { BirdFlock, type BirdView } from "./birds";
import type { ViewportController } from "./viewport";

const MAX_DEVICE_PIXEL_RATIO = 2;
const MAX_STEP_SECONDS = 0.1;
const BIRD_CEILING_KM = 10;

/**
 * Flies a flock over the view while the animation plays and draws it into an
 * overlay canvas; paused, the loop stops so idle UI pays zero canvas or
 * compositor cost, redrawing only if the camera moves over existing birds.
 */
export function useBirds(controller: ViewportController | null, overlayRef: RefObject<HTMLCanvasElement | null>, playing: boolean) {
  const flock = useMemo(() => new BirdFlock(), []);

  useEffect(() => {
    const overlay = overlayRef.current;
    const context = overlay?.getContext("2d");
    if (!controller || !overlay || !context) return;

    let width = 0;
    let height = 0;
    let hasPainted = false;
    let animation = 0;
    let pendingRedraw = 0;
    let last = 0;

    const syncSize = () => {
      const ratio = Math.min(devicePixelRatio, MAX_DEVICE_PIXEL_RATIO);
      const nextWidth = Math.max(1, Math.round(overlay.clientWidth * ratio));
      const nextHeight = Math.max(1, Math.round(overlay.clientHeight * ratio));
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth;
        height = nextHeight;
        overlay.width = width;
        overlay.height = height;
        hasPainted = false;
      }
    };

    const clearOverlay = () => {
      if (!hasPainted) return;
      context.clearRect(0, 0, width, height);
      hasPainted = false;
    };

    const drawStatic = () => {
      if (!flock.hasBirds) {
        clearOverlay();
        return;
      }
      if (controller.camera.altitude >= BIRD_CEILING_KM) {
        clearOverlay();
        return;
      }
      if (width === 0 || height === 0) syncSize();
      context.clearRect(0, 0, width, height);
      flock.draw(context, controller.birdView(width, height));
      hasPainted = true;
    };

    const scheduleStaticRedraw = () => {
      if (playing || !flock.hasBirds || pendingRedraw !== 0) return;
      pendingRedraw = requestAnimationFrame(() => {
        pendingRedraw = 0;
        drawStatic();
      });
    };

    syncSize();
    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (!playing) scheduleStaticRedraw();
    });
    resizeObserver.observe(overlay);

    if (!playing) {
      drawStatic();
      const unsubscribe = controller.subscribeView(scheduleStaticRedraw);
      return () => {
        unsubscribe();
        resizeObserver.disconnect();
        if (pendingRedraw !== 0) cancelAnimationFrame(pendingRedraw);
      };
    }

    const stepFrame = (now: number) => {
      animation = requestAnimationFrame(stepFrame);
      const dt = last ? Math.min(MAX_STEP_SECONDS, (now - last) / 1000) : 0;
      last = now;
      if (controller.camera.altitude >= BIRD_CEILING_KM) {
        clearOverlay();
        return;
      }
      context.clearRect(0, 0, width, height);
      const view = controller.birdView(width, height);
      flock.step(dt, view);
      flock.draw(context, view);
      hasPainted = true;
    };
    animation = requestAnimationFrame(stepFrame);

    return () => {
      cancelAnimationFrame(animation);
      resizeObserver.disconnect();
      if (pendingRedraw !== 0) cancelAnimationFrame(pendingRedraw);
    };
  }, [controller, overlayRef, flock, playing]);

  return useMemo(() => (context: OffscreenCanvasRenderingContext2D, view: BirdView) => flock.draw(context, view), [flock]);
}
