import { decodeWater, SEASONS, type Season } from "../engine/waterModel";
import { clampAltitude, clampPitch, defaultCamera, type CameraState } from "../engine/camera";
import { CROWN_MODELS, LANDSCAPES, LIGHTING, type CrownModel, type LandscapeId, type LightingId } from "../engine/catalog";
import {
  decodeCloudLayers,
  encodeCloudLayers,
  isCloudGenusId,
  isCloudMode,
  normalizeCloudHeightMeters,
  singleGenusLayers,
} from "../engine/cloudLayers";
import { clampSeed, defaultSettings, type SceneSettings } from "../engine/settings";

export interface ViewState {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
}

const CAMERA_KEYS = ["x", "z", "altitude", "yaw", "pitch", "fov"] as const;
const PRECISION = 10;

function isLandscape(value: string | null): value is LandscapeId {
  return value !== null && Object.hasOwn(LANDSCAPES, value);
}

function isLighting(value: string | null): value is LightingId {
  return value !== null && Object.hasOwn(LIGHTING, value);
}

function isCrownModel(value: string | null): value is CrownModel {
  return value !== null && Object.hasOwn(CROWN_MODELS, value);
}

function readNumbers<T extends object>(params: URLSearchParams, base: T, prefix: string): T {
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(base)) {
    const raw = params.get(prefix + key);
    if (typeof value !== "number" || raw === null) continue;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) result[key] = parsed;
  }
  return result as T;
}

function readOptionalNumber(params: URLSearchParams, key: string): number | undefined {
  const raw = params.get(key);
  if (raw === null) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Restores a shared view from the location hash, falling back to defaults.
 * Supports both the editable 10-layer cloud model (`cloudMode`, `cloudLayers`) and legacy prod/dev links
 * (`cloudType`, km-offset `cloudHeight`, missing coordinates).
 */
export function readViewState(hash: string): ViewState {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const landscape = params.get("landscape");
  const lighting = params.get("lighting");
  const resolvedLandscape = isLandscape(landscape) ? landscape : undefined;
  const resolvedLighting = isLighting(lighting) ? lighting : undefined;
  const base = defaultSettings(resolvedLandscape, resolvedLighting);
  const crowns = params.get("crowns");
  const numeric = readNumbers(params, base, "");

  // Normalize cloudHeight: legacy prod links encode km offsets (-1..4); current links encode metres ASL (600..6000).
  const rawCloudHeight = readOptionalNumber(params, "cloudHeight");
  const cloudHeight = rawCloudHeight !== undefined ? normalizeCloudHeightMeters(rawCloudHeight) : base.cloudHeight;

  // Resolve cloudMode + cloudLayers with legacy `cloudType=<genus>` compatibility.
  const rawMode = params.get("cloudMode");
  const rawLayers = decodeCloudLayers(params.get("cloudLayers"));
  const legacyCloudType = params.get("cloudType");
  let cloudMode = isCloudMode(rawMode) ? rawMode : base.cloudMode;
  let cloudLayers = rawLayers ?? base.cloudLayers;
  if (!rawMode && !rawLayers && isCloudGenusId(legacyCloudType)) {
    cloudMode = "manual";
    cloudLayers = singleGenusLayers(legacyCloudType);
  }

  // Legacy prod share links omit c.lat / c.lon: anchor them to the landscape preset's representative Earth location
  // so old prod share links open a recognisable version of the same scene.
  const lat = readOptionalNumber(params, "c.lat");
  const lon = readOptionalNumber(params, "c.lon");
  const presetPreview = LANDSCAPES[numeric.landscape].previewCoords;
  const hasExplicitCoords = lat !== undefined && lon !== undefined;
  const isLegacyShareLink = !hasExplicitCoords && !params.has("c.origin") && hash.length > 1;

  // Legacy prod share links stored absolute exposure (including preset.exposure); convert cleanly to relative trim.
  const isLegacyHash = !params.has("cloudMode") && rawCloudHeight !== undefined && rawCloudHeight <= 20;
  const rawExposure = readOptionalNumber(params, "exposure");
  const exposure =
    isLegacyHash && rawExposure !== undefined
      ? Number((rawExposure - LIGHTING[numeric.lighting].exposure).toFixed(2))
      : numeric.exposure;

  const settings: SceneSettings = {
    ...numeric,
    time: Math.max(0, numeric.time),
    season: Object.hasOwn(SEASONS, params.get("season") ?? "") ? params.get("season") as Season : base.season,
    waterModel: decodeWater(params.get("waterModel")),
    seed: clampSeed(numeric.seed),
    crowns: isCrownModel(crowns) ? crowns : base.crowns,
    cloudMode,
    cloudLayers,
    cloudHeight,
    exposure,
  };
  const offsetX = readOptionalNumber(params, "c.offsetX");
  const offsetZ = readOptionalNumber(params, "c.offsetZ");
  const camera = readNumbers(params, defaultCamera(settings.landscape, settings.seed), "c.");
  return {
    settings,
    camera: {
      ...camera,
      ...(offsetX !== undefined && offsetZ !== undefined ? { offsetX, offsetZ } : {}),
      pitch: clampPitch(camera.pitch),
      altitude: clampAltitude(camera.altitude),
      ...(hasExplicitCoords
        ? { lat, lon }
        : isLegacyShareLink
          ? { lat: presetPreview.lat, lon: presetPreview.lon }
          : {}),
    },
  };
}

export function writeViewState({ settings, camera }: ViewState): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(settings)) {
    if (key === "waterModel") {
      if (value) params.set(key, JSON.stringify(value));
      continue;
    }
    if (key === "cloudLayers") {
      if (settings.cloudMode === "manual") {
        const encoded = encodeCloudLayers(settings.cloudLayers);
        if (encoded) params.set("cloudLayers", encoded);
      }
      continue;
    }
    params.set(key, typeof value === "number" ? String(Number(value.toFixed(PRECISION))) : String(value));
  }
  for (const key of CAMERA_KEYS) params.set(`c.${key}`, String(Number(camera[key].toFixed(PRECISION))));
  if (camera.offsetX !== undefined && camera.offsetZ !== undefined) {
    params.set("c.offsetX", String(camera.offsetX));
    params.set("c.offsetZ", String(camera.offsetZ));
  }
  if (camera.lat !== undefined && camera.lon !== undefined) {
    params.set("c.lat", String(Number(camera.lat.toFixed(PRECISION))));
    params.set("c.lon", String(Number(camera.lon.toFixed(PRECISION))));
  } else {
    params.set("c.origin", "seed");
  }
  return `#${params.toString()}`;
}
