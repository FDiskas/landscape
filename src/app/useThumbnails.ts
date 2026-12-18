import { useEffect, useState } from "react";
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

/** Renders small previews of every landscape and light once the first view has settled. */
export function useThumbnails(controller: ViewportController | null, start: boolean): Thumbnails {
  const [thumbnails, setThumbnails] = useState<Thumbnails>({ landscapes: {}, lightings: {}, gallery: {} });
  useEffect(() => {
    if (!controller || !start) return;
    let cancelled = false;
    (async () => {
      for (const { id, view } of GALLERY) {
        const url = await renderGalleryThumbnail(controller, view);
        if (cancelled) return;
        setThumbnails((previous) => ({ ...previous, gallery: { ...previous.gallery, [id]: url } }));
      }
      for (const id of LANDSCAPE_IDS) {
        const url = await renderThumbnail(controller, defaultSettings(id, THUMB_LIGHTING));
        if (cancelled) return;
        setThumbnails((previous) => ({ ...previous, landscapes: { ...previous.landscapes, [id]: url } }));
      }
      for (const id of LIGHTING_IDS) {
        const url = await renderThumbnail(controller, defaultSettings(THUMB_LANDSCAPE, id));
        if (cancelled) return;
        setThumbnails((previous) => ({ ...previous, lightings: { ...previous.lightings, [id]: url } }));
      }
    })().catch((error: unknown) => console.warn("Thumbnail rendering stopped:", error));
    return () => {
      cancelled = true;
    };
  }, [controller, start]);
  return thumbnails;
}
