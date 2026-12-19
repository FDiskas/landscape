import { useEffect, useRef, useState } from "react";
import { defaultCamera, type CameraState } from "../engine/camera";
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

const THUMB_WIDTH = 192;
const THUMB_HEIGHT = 108;
const THUMB_SAMPLES = 6;
const GALLERY_WIDTH = 320;
const GALLERY_HEIGHT = 180;
const GALLERY_SAMPLES = 10;
const THUMB_LANDSCAPE: LandscapeId = "alpine";
const THUMB_LIGHTING: LightingId = "golden";
const BACKGROUND_CATEGORIES: readonly Exclude<ThumbnailCategory, null>[] = ["landscape", "lighting"];

function toDataUrl(image: ImageData): string {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.86);
}

function landscapeThumbnailCamera(id: LandscapeId, seed: number): CameraState {
  const preview = LANDSCAPES[id].previewCoords;
  return { ...defaultCamera(id, seed), lat: preview.lat, lon: preview.lon };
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
 * Renders Landscape, Lighting, and Gallery thumbnails only after the main 3D view has finished refining.
 * Opens the requested category first, then pre-warms Landscape and Lighting thumbnails while the main view is idle.
 */
export function useThumbnails(controller: ViewportController | null, mainRefined: boolean, requested: ThumbnailCategory): Thumbnails {
  const [thumbnails, setThumbnails] = useState<Thumbnails>({ landscapes: {}, lightings: {}, gallery: {} });
  const doneRef = useRef({
    landscapes: new Set<LandscapeId>(),
    lightings: new Set<LightingId>(),
    gallery: new Set<string>(),
  });

  useEffect(() => {
    if (!controller || !mainRefined) return;
    const abort = new AbortController();
    const categories: Exclude<ThumbnailCategory, null>[] = [];
    if (requested) categories.push(requested);
    for (const category of BACKGROUND_CATEGORIES) {
      if (!categories.includes(category)) categories.push(category);
    }

    (async () => {
      for (const category of categories) {
        if (abort.signal.aborted) return;
        if (category === "gallery") {
          for (const { id, view } of GALLERY) {
            if (doneRef.current.gallery.has(id)) continue;
            const url = await renderGalleryThumbnail(controller, view, abort.signal);
            if (abort.signal.aborted) return;
            doneRef.current.gallery.add(id);
            setThumbnails((previous) => ({ ...previous, gallery: { ...previous.gallery, [id]: url } }));
          }
        } else if (category === "landscape") {
          for (const id of LANDSCAPE_IDS) {
            if (doneRef.current.landscapes.has(id)) continue;
            const settings = defaultSettings(id, THUMB_LIGHTING);
            const camera = landscapeThumbnailCamera(id, settings.seed);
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
        } else if (category === "lighting") {
          for (const id of LIGHTING_IDS) {
            if (doneRef.current.lightings.has(id)) continue;
            const settings = lightingThumbnailSettings(id);
            const camera = landscapeThumbnailCamera(THUMB_LANDSCAPE, settings.seed);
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
        }
      }
    })().catch((error: unknown) => {
      if (!isAbortError(error)) console.warn("Thumbnail rendering stopped:", error);
    });

    return () => {
      abort.abort();
    };
  }, [controller, mainRefined, requested]);

  return thumbnails;
}
