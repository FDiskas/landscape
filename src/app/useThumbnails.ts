import { useEffect, useRef, useState } from "react";
import { landscapeCamera, type CameraState } from "../engine/camera";
import { LANDSCAPES, LANDSCAPE_IDS, LIGHTING, LIGHTING_IDS, type LandscapeId, type LightingId } from "../engine/catalog";
import { solarAnglesForLocation } from "../engine/earthBiome";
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

export interface ThumbnailRequest {
  readonly mainRefined: boolean;
  readonly category: ThumbnailCategory;
  readonly activeLandscape: LandscapeId;
  readonly activeLighting: LightingId;
}

const THUMB_WIDTH = 192;
const THUMB_HEIGHT = 108;
const THUMB_SAMPLES = 4;
const GALLERY_WIDTH = 320;
const GALLERY_HEIGHT = 180;
const GALLERY_SAMPLES = 6;
const THUMB_LANDSCAPE: LandscapeId = "alpine";
const THUMB_LIGHTING: LightingId = "golden";

function toDataUrl(image: ImageData): string {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.86);
}

function lightingThumbnailSettings(id: LightingId): SceneSettings {
  const base = defaultSettings(THUMB_LANDSCAPE, id);
  const rig = LIGHTING[id];
  if (rig.stars >= 1) return base;
  const preview = LANDSCAPES[THUMB_LANDSCAPE].previewCoords;
  return { ...base, ...solarAnglesForLocation(preview.lat, rig) };
}

async function renderThumbnail(
  controller: ViewportController,
  settings: SceneSettings,
  camera: CameraState,
  options: { readonly width: number; readonly height: number; readonly samples: number; readonly signal?: AbortSignal },
): Promise<string> {
  return toDataUrl(await controller.renderThumbnail({ settings, camera, ...options }));
}

/** A gallery-size preview of a whole view, rendered from its own camera. */
export function renderGalleryThumbnail(controller: ViewportController, { settings, camera }: ViewState, signal?: AbortSignal): Promise<string> {
  return renderThumbnail(controller, settings, camera, {
    width: GALLERY_WIDTH,
    height: GALLERY_HEIGHT,
    samples: GALLERY_SAMPLES,
    signal,
  });
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

/**
 * Renders only the thumbnails currently needed on screen after the main view refines:
 * the two active dock previews when idle, and a picker's full list only when opened.
 */
export function useThumbnails(controller: ViewportController | null, request: ThumbnailRequest): Thumbnails {
  const { mainRefined, category, activeLandscape, activeLighting } = request;
  const [thumbnails, setThumbnails] = useState<Thumbnails>({ landscapes: {}, lightings: {}, gallery: {} });
  const doneRef = useRef({
    landscapes: new Set<LandscapeId>(),
    lightings: new Set<LightingId>(),
    gallery: new Set<string>(),
  });

  useEffect(() => {
    if (!controller || !mainRefined) return;
    const abort = new AbortController();

    async function renderLandscapeThumb(id: LandscapeId): Promise<void> {
      if (!controller || doneRef.current.landscapes.has(id)) return;
      const settings = defaultSettings(id, THUMB_LIGHTING);
      const camera = landscapeCamera(id, settings.seed);
      const url = await renderThumbnail(controller, settings, camera, {
        width: THUMB_WIDTH,
        height: THUMB_HEIGHT,
        samples: THUMB_SAMPLES,
        signal: abort.signal,
      });
      if (abort.signal.aborted) return;
      doneRef.current.landscapes.add(id);
      setThumbnails((previous) => ({ ...previous, landscapes: { ...previous.landscapes, [id]: url } }));
    }

    async function renderLightingThumb(id: LightingId): Promise<void> {
      if (!controller || doneRef.current.lightings.has(id)) return;
      const settings = lightingThumbnailSettings(id);
      const camera = landscapeCamera(THUMB_LANDSCAPE, settings.seed);
      const url = await renderThumbnail(controller, settings, camera, {
        width: THUMB_WIDTH,
        height: THUMB_HEIGHT,
        samples: THUMB_SAMPLES,
        signal: abort.signal,
      });
      if (abort.signal.aborted) return;
      doneRef.current.lightings.add(id);
      setThumbnails((previous) => ({ ...previous, lightings: { ...previous.lightings, [id]: url } }));
    }

    (async () => {
      if (category === "gallery") {
        for (const { id, view } of GALLERY) {
          if (abort.signal.aborted) return;
          if (doneRef.current.gallery.has(id)) continue;
          const url = await renderGalleryThumbnail(controller, view, abort.signal);
          if (abort.signal.aborted) return;
          doneRef.current.gallery.add(id);
          setThumbnails((previous) => ({ ...previous, gallery: { ...previous.gallery, [id]: url } }));
        }
      } else if (category === "landscape") {
        for (const id of LANDSCAPE_IDS) {
          if (abort.signal.aborted) return;
          await renderLandscapeThumb(id);
        }
      } else if (category === "lighting") {
        for (const id of LIGHTING_IDS) {
          if (abort.signal.aborted) return;
          await renderLightingThumb(id);
        }
      }

      if (abort.signal.aborted) return;
      await renderLandscapeThumb(activeLandscape);
      if (abort.signal.aborted) return;
      await renderLightingThumb(activeLighting);
    })().catch((error: unknown) => {
      if (!isAbortError(error)) console.warn("Thumbnail rendering stopped:", error);
    });

    return () => {
      abort.abort();
    };
  }, [controller, mainRefined, category, activeLandscape, activeLighting]);

  return thumbnails;
}
