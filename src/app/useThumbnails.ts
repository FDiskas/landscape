import { useEffect, useRef, useState, type RefObject } from "react";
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
  readonly canvas: RefObject<HTMLCanvasElement | null>;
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
const THUMB_CACHE_KEY = "landscape-lab-thumbs-v7";

function loadCachedThumbnails(): Thumbnails {
  try {
    const raw = localStorage.getItem(THUMB_CACHE_KEY);
    if (!raw) return { landscapes: {}, lightings: {}, gallery: {} };
    const parsed = JSON.parse(raw) as Partial<Thumbnails>;
    return {
      landscapes: parsed.landscapes ?? {},
      lightings: parsed.lightings ?? {},
      gallery: parsed.gallery ?? {},
    };
  } catch {
    return { landscapes: {}, lightings: {}, gallery: {} };
  }
}

function persistCachedThumbnails(next: Thumbnails): void {
  try {
    localStorage.setItem(THUMB_CACHE_KEY, JSON.stringify(next));
  } catch {
    // Storage quota exceeded or unavailable; keep in-memory cache only.
  }
}

function toDataUrl(image: ImageData): string {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.84);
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

/** Only an open picker needs new preset bakes. The dock can reuse the finished frame. */
export function useThumbnails(controller: ViewportController | null, request: ThumbnailRequest): Thumbnails {
  const { mainRefined, category, activeLandscape, activeLighting, canvas } = request;
  const [thumbnails, setThumbnails] = useState<Thumbnails>(loadCachedThumbnails);
  const [preview, setPreview] = useState<{ landscape: LandscapeId; lighting: LightingId; url: string }>();
  const doneRef = useRef({
    landscapes: new Set<LandscapeId>(Object.keys(thumbnails.landscapes) as LandscapeId[]),
    lightings: new Set<LightingId>(Object.keys(thumbnails.lightings) as LightingId[]),
    gallery: new Set<string>(Object.keys(thumbnails.gallery)),
  });

  useEffect(() => {
    if (!mainRefined || !canvas.current) return;
    if (doneRef.current.landscapes.has(activeLandscape) && doneRef.current.lightings.has(activeLighting)) return;
    const tile = document.createElement("canvas");
    tile.width = THUMB_WIDTH;
    tile.height = THUMB_HEIGHT;
    tile.getContext("2d")?.drawImage(canvas.current, 0, 0, tile.width, tile.height);
    setPreview({ landscape: activeLandscape, lighting: activeLighting, url: tile.toDataURL("image/jpeg", 0.84) });
  }, [canvas, mainRefined, activeLandscape, activeLighting]);

  useEffect(() => {
    if (!controller || !mainRefined || !category) return;
    const abort = new AbortController();

    function updateThumbnails(updater: (previous: Thumbnails) => Thumbnails): void {
      setThumbnails((previous) => {
        const next = updater(previous);
        persistCachedThumbnails(next);
        return next;
      });
    }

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
      updateThumbnails((previous) => ({ ...previous, landscapes: { ...previous.landscapes, [id]: url } }));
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
      updateThumbnails((previous) => ({ ...previous, lightings: { ...previous.lightings, [id]: url } }));
    }

    (async () => {
      if (category === "gallery") {
        for (const { id, view } of GALLERY) {
          if (abort.signal.aborted) return;
          if (doneRef.current.gallery.has(id)) continue;
          const url = await renderGalleryThumbnail(controller, view, abort.signal);
          if (abort.signal.aborted) return;
          doneRef.current.gallery.add(id);
          updateThumbnails((previous) => ({ ...previous, gallery: { ...previous.gallery, [id]: url } }));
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
    })().catch((error: unknown) => {
      if (!isAbortError(error)) console.warn("Thumbnail rendering stopped:", error);
    });

    return () => {
      abort.abort();
    };
  }, [controller, mainRefined, category]);

  if (!preview || preview.landscape !== activeLandscape || preview.lighting !== activeLighting) return thumbnails;
  return {
    ...thumbnails,
    landscapes: { [activeLandscape]: preview.url, ...thumbnails.landscapes },
    lightings: { [activeLighting]: preview.url, ...thumbnails.lightings },
  };
}
