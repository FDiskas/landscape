import { useEffect, useRef, useState } from "react";
import { defaultCamera, type CameraState } from "../engine/camera";
import { LANDSCAPE_IDS, LIGHTING_IDS, type LandscapeId, type LightingId } from "../engine/catalog";
import { defaultSettings, type SceneSettings } from "../engine/settings";
import { GALLERY } from "./gallery";
import type { ViewState } from "./urlState";
import type { ViewportController } from "./viewport";

export interface Thumbnails {
  readonly landscapes: Partial<Record<LandscapeId, string>>;
  readonly lightings: Partial<Record<LightingId, string>>;
  /** Gallery items by id, rendered from their own camera. */
  readonly gallery: Partial<Record<string, string>>;
}

export type ThumbnailCategory = "gallery" | "landscape" | "lighting" | null;

const THUMB_WIDTH = 192;
const THUMB_HEIGHT = 108;
const THUMB_SAMPLES = 6;
const GALLERY_WIDTH = 320;
const GALLERY_HEIGHT = 180;
const GALLERY_SAMPLES = 10;
const THUMB_LANDSCAPE: LandscapeId = "alpine";
const THUMB_LIGHTING: LightingId = "golden";

function toDataUrl(image: ImageData): string {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.86);
}

async function renderThumbnail(
  controller: ViewportController,
  settings: SceneSettings,
  camera: CameraState = defaultCamera(settings.landscape, settings.seed),
  size = { width: THUMB_WIDTH, height: THUMB_HEIGHT, samples: THUMB_SAMPLES },
): Promise<string> {
  return toDataUrl(await controller.renderStill({ settings, camera, ...size }));
}

/** A gallery-size preview of a whole view, rendered from its own camera. */
export function renderGalleryThumbnail(controller: ViewportController, { settings, camera }: ViewState): Promise<string> {
  return renderThumbnail(controller, settings, camera, { width: GALLERY_WIDTH, height: GALLERY_HEIGHT, samples: GALLERY_SAMPLES });
}

/**
 * Renders picker and gallery thumbnails lazily when a panel opens so startup stays fast
 * and weak GPUs / phones never stall behind 15 background terrain bakes.
 */
export function useThumbnails(controller: ViewportController | null, start: boolean, requested: ThumbnailCategory): Thumbnails {
  const [thumbnails, setThumbnails] = useState<Thumbnails>({ landscapes: {}, lightings: {}, gallery: {} });
  const loadedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!controller || !start || !requested || loadedRef.current.has(requested)) return;
    let cancelled = false;
    loadedRef.current.add(requested);
    (async () => {
      if (requested === "gallery") {
        for (const { id, view } of GALLERY) {
          const url = await renderGalleryThumbnail(controller, view);
          if (cancelled) return;
          setThumbnails((previous) => ({ ...previous, gallery: { ...previous.gallery, [id]: url } }));
        }
      } else if (requested === "landscape") {
        for (const id of LANDSCAPE_IDS) {
          const url = await renderThumbnail(controller, defaultSettings(id, THUMB_LIGHTING));
          if (cancelled) return;
          setThumbnails((previous) => ({ ...previous, landscapes: { ...previous.landscapes, [id]: url } }));
        }
      } else if (requested === "lighting") {
        for (const id of LIGHTING_IDS) {
          const url = await renderThumbnail(controller, defaultSettings(THUMB_LANDSCAPE, id));
          if (cancelled) return;
          setThumbnails((previous) => ({ ...previous, lightings: { ...previous.lightings, [id]: url } }));
        }
      }
    })().catch((error: unknown) => {
      loadedRef.current.delete(requested);
      console.warn("Thumbnail rendering stopped:", error);
    });
    return () => {
      cancelled = true;
    };
  }, [controller, start, requested]);

  return thumbnails;
}
