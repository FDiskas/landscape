import { clampAltitude, clampPitch, defaultCamera, type CameraState } from "../engine/camera";
import { CROWN_MODELS, LANDSCAPES, LIGHTING, type CrownModel, type LandscapeId, type LightingId } from "../engine/catalog";
import { isCloudTypeSelection } from "../engine/cloudGenera";
import { clampSeed, defaultSettings, type SceneSettings } from "../engine/settings";

export interface ViewState {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
}

const CAMERA_KEYS = ["x", "z", "altitude", "yaw", "pitch", "fov"] as const;
const PRECISION = 4;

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

/** Restores a shared view from the location hash, falling back to defaults. */
export function readViewState(hash: string): ViewState {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const landscape = params.get("landscape");
  const lighting = params.get("lighting");
  const base = defaultSettings(isLandscape(landscape) ? landscape : undefined, isLighting(lighting) ? lighting : undefined);
  const crowns = params.get("crowns");
  const cloudType = params.get("cloudType");
  const settings = {
    ...readNumbers(params, base, ""),
    crowns: isCrownModel(crowns) ? crowns : base.crowns,
    cloudType: isCloudTypeSelection(cloudType) ? cloudType : base.cloudType,
  };
  const camera = readNumbers(params, defaultCamera(settings.landscape, settings.seed), "c.");
  const lat = readOptionalNumber(params, "c.lat");
  const lon = readOptionalNumber(params, "c.lon");
  return {
    settings: { ...settings, seed: clampSeed(settings.seed) },
    camera: {
      ...camera,
      pitch: clampPitch(camera.pitch),
      altitude: clampAltitude(camera.altitude),
      ...(lat !== undefined && lon !== undefined ? { lat, lon } : {}),
    },
  };
}

export function writeViewState({ settings, camera }: ViewState): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(settings)) {
    params.set(key, typeof value === "number" ? String(Number(value.toFixed(PRECISION))) : String(value));
  }
  for (const key of CAMERA_KEYS) params.set(`c.${key}`, String(Number(camera[key].toFixed(PRECISION))));
  if (camera.lat !== undefined && camera.lon !== undefined) {
    params.set("c.lat", String(Number(camera.lat.toFixed(PRECISION))));
    params.set("c.lon", String(Number(camera.lon.toFixed(PRECISION))));
  }
  return `#${params.toString()}`;
}
