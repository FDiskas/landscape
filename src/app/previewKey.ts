import { landscapeCamera, type CameraState } from "../engine/camera";
import { LANDSCAPES, LANDSCAPE_IDS, LIGHTING, LIGHTING_IDS, type LandscapeId, type LightingId } from "../engine/catalog";
import { solarAnglesForLocation } from "../engine/earthBiome";
import { DEFAULT_SEED, defaultSettings, withLighting, type SceneSettings } from "../engine/settings";
import { seasonDeclination } from "../engine/waterModel";
import { GALLERY } from "./gallery";
import { describeViewState, readViewState, writeViewState, type ViewState } from "./urlState";

/** Bump whenever shaders, palette, or lighting change so older cached previews are never served. */
export const PREVIEW_RENDERER_VERSION = "r20261223v1";

export const PRESET_THUMB_SIZE = { width: 192, height: 108, samples: 6 } as const;
export const GALLERY_THUMB_SIZE = { width: 320, height: 180, samples: 8 } as const;
export const CUSTOM_LIGHTING_THUMB_SIZE = { width: 192, height: 108, samples: 3 } as const;

const FNV_OFFSET_A = 0x811c9dc5;
const FNV_OFFSET_B = 0x9e3779b9;
const FNV_PRIME = 0x01000193;
const CAMERA_EPSILON = 1e-4;

/** Deterministic synchronous 64-bit hex hash usable in both browser and server without crypto.subtle. */
export function hashPreviewState(canonicalState: string): string {
  const input = `${PREVIEW_RENDERER_VERSION}|${canonicalState}`;
  let h1 = FNV_OFFSET_A;
  let h2 = FNV_OFFSET_B;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, FNV_PRIME) >>> 0;
    h2 ^= code + ((i * 31) & 0xff);
    h2 = Math.imul(h2, FNV_PRIME) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

/** Goes through the link, so that a view opened from its own link is found under the same key. */
export function previewHashForView(view: ViewState): string {
  return hashPreviewState(describeViewState(readViewState(writeViewState(view))).replace(/^#/, ""));
}

export function previewImageUrl(hash: string): string {
  return `/api/previews/${PREVIEW_RENDERER_VERSION}/${hash}.jpg`;
}

/** Canonical preset view for one `(landscape, lighting)` cell of the finite 6×8 matrix. */
export function presetMatrixView(landscape: LandscapeId, lighting: LightingId): ViewState {
  const base = defaultSettings(landscape, lighting);
  const rig = LIGHTING[lighting];
  const preview = LANDSCAPES[landscape].previewCoords;
  const solar = rig.stars < 1 ? solarAnglesForLocation(preview.lat, rig, seasonDeclination(base.season, preview.lat)) : null;
  const settings: SceneSettings = solar ? { ...base, ...solar } : base;
  const camera = landscapeCamera(landscape, DEFAULT_SEED);
  return { settings, camera };
}

/** Lighting preview view derived from the user's current camera, place, weather, and settings. */
export function customLightingView(
  settings: SceneSettings,
  camera: CameraState,
  lighting: LightingId,
  latDeg: number | null,
): ViewState {
  const next = withLighting(settings, lighting);
  const rig = LIGHTING[lighting];
  const solar =
    latDeg !== null && rig.stars < 1
      ? solarAnglesForLocation(latDeg, rig, seasonDeclination(next.season, latDeg))
      : null;
  return {
    settings: solar ? { ...next, ...solar } : next,
    camera,
  };
}

function close(a: number | undefined, b: number | undefined): boolean {
  if (a === undefined && b === undefined) return true;
  if (a === undefined || b === undefined) return false;
  return Math.abs(a - b) <= CAMERA_EPSILON;
}

/**
 * True when the user's current place, camera, and non-lighting settings match the fixed
 * Landscape preset (so Lighting previews can be served directly from the finite server matrix).
 */
export function isAtFixedLandscapePreset(settings: SceneSettings, camera: CameraState): boolean {
  const canonical = presetMatrixView(settings.landscape, settings.lighting);
  const refCam = canonical.camera;
  const cameraMatches =
    close(camera.x, refCam.x) &&
    close(camera.z, refCam.z) &&
    close(camera.altitude, refCam.altitude) &&
    close(camera.yaw, refCam.yaw) &&
    close(camera.pitch, refCam.pitch) &&
    close(camera.fov, refCam.fov) &&
    close(camera.lat, refCam.lat) &&
    close(camera.lon, refCam.lon) &&
    close(camera.offsetX ?? 0, refCam.offsetX ?? 0) &&
    close(camera.offsetZ ?? 0, refCam.offsetZ ?? 0);
  if (!cameraMatches) return false;
  const ref = canonical.settings;
  return (
    settings.seed === ref.seed &&
    settings.time === ref.time &&
    settings.season === ref.season &&
    settings.crowns === ref.crowns &&
    settings.waterModel === null &&
    settings.cloudMode === "auto" &&
    close(settings.relief, ref.relief) &&
    close(settings.erosion, ref.erosion) &&
    close(settings.water, ref.water) &&
    close(settings.ripples, ref.ripples) &&
    close(settings.snow, ref.snow) &&
    close(settings.greenery, ref.greenery) &&
    close(settings.forest, ref.forest) &&
    close(settings.flowers, ref.flowers) &&
    close(settings.clouds, ref.clouds) &&
    close(settings.cloudStorminess, ref.cloudStorminess) &&
    close(settings.cloudHeight, ref.cloudHeight) &&
    close(settings.haze, ref.haze) &&
    close(settings.fog, ref.fog) &&
    close(settings.fogHeight, ref.fogHeight) &&
    close(settings.exposure, ref.exposure) &&
    close(settings.contrast, ref.contrast) &&
    close(settings.saturation, ref.saturation) &&
    close(settings.warmth, ref.warmth) &&
    close(settings.bloom, ref.bloom) &&
    close(settings.grain, ref.grain) &&
    close(settings.vignette, ref.vignette)
  );
}

export interface PreRenderedPreviewEntry {
  readonly id: string;
  /** Presets and gallery scenes share some ids, so each kind has a folder. */
  readonly file: string;
  readonly hash: string;
  readonly width: number;
  readonly height: number;
  readonly samples: number;
  readonly view: ViewState;
}

/** Complete finite set of pre-rendered server previews: 6×8 Landscape×Lighting plus all Gallery items. */
export function allPreRenderedPreviews(): readonly PreRenderedPreviewEntry[] {
  const entries: PreRenderedPreviewEntry[] = [];
  for (const landscape of LANDSCAPE_IDS) {
    for (const lighting of LIGHTING_IDS) {
      const view = presetMatrixView(landscape, lighting);
      entries.push({
        id: `${landscape}:${lighting}`,
        file: `preset/${landscape}-${lighting}.jpg`,
        hash: previewHashForView(view),
        ...PRESET_THUMB_SIZE,
        view,
      });
    }
  }
  for (const item of GALLERY) {
    entries.push({
      id: item.id,
      file: `gallery/${item.id}.jpg`,
      hash: previewHashForView(item.view),
      ...GALLERY_THUMB_SIZE,
      view: item.view,
    });
  }
  return entries;
}

/** Best matching server-cached still poster URL for the current scene (used when WebGL 2 is unavailable). */
export function fallbackPosterUrl(settings: SceneSettings, camera: CameraState): string {
  const directHash = previewHashForView({ settings, camera });
  for (const item of GALLERY) {
    if (previewHashForView(item.view) === directHash) return previewImageUrl(directHash);
  }
  const presetHash = previewHashForView(presetMatrixView(settings.landscape, settings.lighting));
  return previewImageUrl(presetHash);
}
