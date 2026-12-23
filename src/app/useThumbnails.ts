import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CameraState } from "../engine/camera";
import { isHeadsetBrowser } from "../engine/capabilities";
import { LANDSCAPE_IDS, LIGHTING_IDS, type LandscapeId, type LightingId } from "../engine/catalog";
import type { SceneSettings } from "../engine/settings";
import { GALLERY } from "./gallery";
import {
  CUSTOM_LIGHTING_THUMB_SIZE,
  GALLERY_THUMB_SIZE,
  PRESET_THUMB_SIZE,
  PREVIEW_RENDERER_VERSION,
  customLightingView,
  isAtFixedLandscapePreset,
  presetMatrixView,
  previewHashForView,
  previewImageUrl,
} from "./previewKey";
import type { ViewState } from "./urlState";
import type { ViewportController } from "./viewport";

export interface Thumbnails {
  readonly landscapes: Partial<Record<LandscapeId, string>>;
  readonly lightings: Partial<Record<LightingId, string>>;
  /** Gallery items by id, server-cached with idle local fallback. */
  readonly gallery: Partial<Record<string, string>>;
  /** Notify when a server-cached image 404s or fails to load so idle local fallback renders it. */
  readonly onImageError: (category: Exclude<ThumbnailCategory, null>, id: string) => void;
  /** Report which option ids are currently visible in the open menu so visible items render first. */
  readonly onVisibleIdsChange: (category: Exclude<ThumbnailCategory, null>, ids: readonly string[]) => void;
}

export type ThumbnailCategory = "gallery" | "landscape" | "lighting" | null;

export interface ThumbnailRequest {
  readonly mainRefined: boolean;
  readonly category: ThumbnailCategory;
  readonly settings: SceneSettings;
  readonly camera: CameraState;
  readonly latDeg: number | null;
}

const LOCAL_CACHE_KEY = `landscape-lab-previews-${PREVIEW_RENDERER_VERSION}`;
const MAX_LOCAL_CACHE_ENTRIES = 64;
const JPEG_QUALITY = 0.84;

interface LocalPreviewCache {
  readonly order: string[];
  readonly data: Record<string, string>;
}

function loadLocalCache(): LocalPreviewCache {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return { order: [], data: {} };
    const parsed = JSON.parse(raw) as Partial<LocalPreviewCache>;
    if (!parsed.data || typeof parsed.data !== "object") return { order: [], data: {} };
    const order = Array.isArray(parsed.order) ? parsed.order.filter((k) => typeof k === "string" && k in parsed.data!) : Object.keys(parsed.data);
    return { order, data: parsed.data };
  } catch {
    return { order: [], data: {} };
  }
}

function saveLocalCache(cache: LocalPreviewCache): void {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage quota exceeded or unavailable; keep in-memory cache only.
  }
}

function putLocalCacheEntry(previous: LocalPreviewCache, hash: string, dataUrl: string): LocalPreviewCache {
  const order = [...previous.order.filter((k) => k !== hash), hash];
  const data = { ...previous.data, [hash]: dataUrl };
  while (order.length > MAX_LOCAL_CACHE_ENTRIES) {
    const evicted = order.shift();
    if (evicted) delete data[evicted];
  }
  const next = { order, data };
  saveLocalCache(next);
  return next;
}

function toDataUrl(image: ImageData): string {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

async function dataUrlToJpegBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

function uploadServerPreview(hash: string, dataUrl: string): void {
  void dataUrlToJpegBlob(dataUrl)
    .then((blob) =>
      fetch(previewImageUrl(hash), {
        method: "PUT",
        headers: { "Content-Type": "image/jpeg" },
        body: blob,
      }),
    )
    .catch(() => undefined);
}

async function renderThumbnailDataUrl(
  controller: ViewportController,
  view: ViewState,
  options: { readonly width: number; readonly height: number; readonly samples: number; readonly signal?: AbortSignal },
): Promise<string> {
  return toDataUrl(await controller.renderThumbnail({ settings: view.settings, camera: view.camera, ...options }));
}

/** A gallery-size preview of a whole view, rendered from its own camera (used by "Save current view"). */
export function renderGalleryThumbnail(controller: ViewportController, view: ViewState, signal?: AbortSignal): Promise<string> {
  return renderThumbnailDataUrl(controller, view, { ...GALLERY_THUMB_SIZE, signal });
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

interface PreviewTask {
  readonly hash: string;
  readonly id: string;
  readonly view: ViewState;
  readonly width: number;
  readonly height: number;
  readonly samples: number;
  readonly uploadToServer: boolean;
}

/**
 * Serves pre-rendered server-cached previews for fixed Landscape×Lighting presets and Gallery items.
 * When the user travels to their own place/camera/settings, generates Lighting previews on the fly
 * from the current frame (visible items first, strictly idle, one at a time, placeholder until ready),
 * cached by `(rendererVersion, hash)`. Local rendering for presets/gallery is fallback-only on 404/offline.
 */
export function useThumbnails(controller: ViewportController | null, request: ThumbnailRequest): Thumbnails {
  const { mainRefined, category, settings, camera, latDeg } = request;
  const [localCache, setLocalCache] = useState<LocalPreviewCache>(loadLocalCache);
  const [serverMissing, setServerMissing] = useState<ReadonlySet<string>>(() => new Set());
  const visibleIdsRef = useRef<Record<Exclude<ThumbnailCategory, null>, readonly string[]>>({
    gallery: [],
    landscape: [],
    lighting: [],
  });
  const [visibilityTick, setVisibilityTick] = useState(0);

  const atFixedPreset = useMemo(() => isAtFixedLandscapePreset(settings, camera), [settings, camera]);

  const landscapeEntries = useMemo(() => {
    return LANDSCAPE_IDS.map((id) => {
      const view = presetMatrixView(id, settings.lighting);
      return { id, view, hash: previewHashForView(view) };
    });
  }, [settings.lighting]);

  const galleryEntries = useMemo(() => {
    return GALLERY.map((item) => ({
      id: item.id,
      view: item.view,
      hash: previewHashForView(item.view),
    }));
  }, []);

  const lightingEntries = useMemo(() => {
    return LIGHTING_IDS.map((id) => {
      const view = atFixedPreset
        ? presetMatrixView(settings.landscape, id)
        : customLightingView(settings, camera, id, latDeg);
      return { id, view, hash: previewHashForView(view), fromServer: atFixedPreset };
    });
  }, [atFixedPreset, settings, camera, latDeg]);

  const resolveUrl = useCallback(
    (hash: string, fromServer: boolean): string | undefined => {
      const cached = localCache.data[hash];
      if (cached) return cached;
      if (fromServer && !serverMissing.has(hash)) return previewImageUrl(hash);
      return undefined;
    },
    [localCache.data, serverMissing],
  );

  const landscapes = useMemo(() => {
    const map: Partial<Record<LandscapeId, string>> = {};
    for (const entry of landscapeEntries) {
      const url = resolveUrl(entry.hash, true);
      if (url) map[entry.id] = url;
    }
    return map;
  }, [landscapeEntries, resolveUrl]);

  const gallery = useMemo(() => {
    const map: Partial<Record<string, string>> = {};
    for (const entry of galleryEntries) {
      const url = resolveUrl(entry.hash, true);
      if (url) map[entry.id] = url;
    }
    return map;
  }, [galleryEntries, resolveUrl]);

  const lightings = useMemo(() => {
    const map: Partial<Record<LightingId, string>> = {};
    for (const entry of lightingEntries) {
      const url = resolveUrl(entry.hash, entry.fromServer);
      if (url) map[entry.id] = url;
    }
    return map;
  }, [lightingEntries, resolveUrl]);

  const onImageError = useCallback(
    (cat: Exclude<ThumbnailCategory, null>, id: string) => {
      const list = cat === "landscape" ? landscapeEntries : cat === "gallery" ? galleryEntries : lightingEntries;
      const match = list.find((entry) => entry.id === id);
      if (!match) return;
      setServerMissing((previous) => {
        if (previous.has(match.hash)) return previous;
        const next = new Set(previous);
        next.add(match.hash);
        return next;
      });
    },
    [landscapeEntries, galleryEntries, lightingEntries],
  );

  const onVisibleIdsChange = useCallback((cat: Exclude<ThumbnailCategory, null>, ids: readonly string[]) => {
    const previous = visibleIdsRef.current[cat];
    if (previous.length === ids.length && previous.every((value, idx) => value === ids[idx])) return;
    visibleIdsRef.current[cat] = ids;
    setVisibilityTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    // A headset has no GPU time to spare; without a stored preview the plain placeholder stays.
    if (!controller || !mainRefined || !category || isHeadsetBrowser()) return;
    const abort = new AbortController();

    const tasks: PreviewTask[] = [];
    if (category === "lighting") {
      for (const entry of lightingEntries) {
        if (localCache.data[entry.hash]) continue;
        if (entry.fromServer && !serverMissing.has(entry.hash)) continue;
        const dims = entry.fromServer ? PRESET_THUMB_SIZE : CUSTOM_LIGHTING_THUMB_SIZE;
        tasks.push({
          hash: entry.hash,
          id: entry.id,
          view: entry.view,
          ...dims,
          uploadToServer: entry.fromServer,
        });
      }
    } else if (category === "landscape") {
      for (const entry of landscapeEntries) {
        if (localCache.data[entry.hash] || !serverMissing.has(entry.hash)) continue;
        tasks.push({
          hash: entry.hash,
          id: entry.id,
          view: entry.view,
          ...PRESET_THUMB_SIZE,
          uploadToServer: true,
        });
      }
    } else if (category === "gallery") {
      for (const entry of galleryEntries) {
        if (localCache.data[entry.hash] || !serverMissing.has(entry.hash)) continue;
        tasks.push({
          hash: entry.hash,
          id: entry.id,
          view: entry.view,
          ...GALLERY_THUMB_SIZE,
          uploadToServer: true,
        });
      }
    }

    if (tasks.length === 0) return;

    // Visible items render first so the user sees what is on screen immediately.
    const visibleOrder = visibleIdsRef.current[category];
    if (visibleOrder.length > 0) {
      const rank = new Map(visibleOrder.map((id, index) => [id, index]));
      tasks.sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
    }

    (async () => {
      for (const task of tasks) {
        if (abort.signal.aborted) return;
        const dataUrl = await renderThumbnailDataUrl(controller, task.view, {
          width: task.width,
          height: task.height,
          samples: task.samples,
          signal: abort.signal,
        });
        if (abort.signal.aborted) return;
        setLocalCache((previous) => putLocalCacheEntry(previous, task.hash, dataUrl));
        if (task.uploadToServer) uploadServerPreview(task.hash, dataUrl);
      }
    })().catch((error: unknown) => {
      if (!isAbortError(error)) console.warn("Preview fallback stopped:", error);
    });

    return () => {
      abort.abort();
    };
  }, [controller, mainRefined, category, landscapeEntries, galleryEntries, lightingEntries, localCache.data, serverMissing, visibilityTick]);

  return { landscapes, lightings, gallery, onImageError, onVisibleIdsChange };
}
