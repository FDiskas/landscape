import { decodeWater, SEASONS, type Season } from "../engine/waterModel";
import { clampAltitude, clampPitch, defaultCamera, type CameraState } from "../engine/camera";
import { CROWN_MODELS, LANDSCAPES, LIGHTING, type CrownModel, type LandscapeId, type LightingId } from "../engine/catalog";
import {
  decodeCloudLayers,
  defaultCloudLayers,
  encodeCloudLayers,
  isCloudGenusId,
  isCloudMode,
  normalizeCloudHeightMeters,
  singleGenusLayers,
} from "../engine/cloudLayers";
import { MOST_PLACES_LEFT, type WeatherPlace } from "../engine/weatherPlaces";
import { clampSeed, defaultSettings, type SceneSettings } from "../engine/settings";

export interface ViewState {
  readonly settings: SceneSettings;
  readonly camera: CameraState;
}

const PLACE_SEPARATOR = "!";
const FIELD_SEPARATOR = "~";

function encodeWeatherPlaces(places: readonly WeatherPlace[]): string {
  return places
    .map(({ latDeg, lonDeg, weather }) => {
      const { clouds, cloudStorminess, cloudHeight, cloudMode, cloudLayers } = weather;
      const layers = cloudMode === "manual" ? encodeCloudLayers(cloudLayers) : "";
      const numbers = [latDeg, lonDeg, clouds, cloudStorminess, cloudHeight].map((value) => rounded(value, SETTING_DECIMALS));
      return [...numbers, cloudMode, layers].join(FIELD_SEPARATOR).replace(/~+$/, "");
    })
    .join(PLACE_SEPARATOR);
}

function decodeWeatherPlaces(encoded: string | null): readonly WeatherPlace[] {
  if (!encoded) return [];
  return encoded.split(PLACE_SEPARATOR).slice(0, MOST_PLACES_LEFT).flatMap((place) => {
    const [lat, lon, clouds, storminess, height, mode = null, layers = null] = place.split(FIELD_SEPARATOR);
    const [latDeg = NaN, lonDeg = NaN, cover = NaN, cloudStorminess = NaN, cloudHeight = NaN] = [lat, lon, clouds, storminess, height].map(Number);
    if (![latDeg, lonDeg, cover, cloudStorminess, cloudHeight].every(Number.isFinite) || !isCloudMode(mode)) return [];
    const cloudLayers = decodeCloudLayers(layers) ?? defaultCloudLayers();
    return [{ latDeg, lonDeg, weather: { clouds: cover, cloudStorminess, cloudHeight, cloudMode: mode, cloudLayers } }];
  });
}

/**
 * Short names of the settings in a link. A link holds only what differs from the defaults, and the view in one field.
 * Never give an old name to another setting: links that people have saved would change.
 */
const SHORT_NAMES = {
  landscape: "l", lighting: "i", seed: "s", time: "t", season: "se", crowns: "cr",
  relief: "re", erosion: "er", water: "wa", ripples: "ri", greenery: "gr", forest: "fo", flowers: "fl", snow: "sn", waterModel: "wm",
  bearing: "b", elevation: "e", haze: "h", fog: "f", fogHeight: "ft",
  clouds: "c", cloudStorminess: "cs", cloudHeight: "ch", cloudMode: "cm", cloudLayers: "cl", weatherPlaces: "wp",
  exposure: "ex", contrast: "co", saturation: "sa", warmth: "wt", bloom: "bl", grain: "gn", vignette: "vi",
} as const satisfies Record<keyof SceneSettings, string>;
/** The field that holds the view. Only short links have it. */
const VIEW_FIELD = "v";
/** What the view field lists, and the decimals that keep each within a pixel of where it was. */
const VIEW_PARTS = [
  ["lat", 5], ["lon", 5], ["x", 4], ["z", 4], ["altitude", 5], ["yaw", 4], ["pitch", 4], ["fov", 2],
  ["offsetX", 2], ["offsetZ", 2], ["weatherLat", 4], ["weatherLon", 4],
] as const satisfies readonly (readonly [keyof CameraState, number])[];
const VIEW_SEPARATOR = ",";
const SETTING_DECIMALS = 4;

const rounded = (value: number, decimals: number) => String(Number(value.toFixed(decimals)));

/** The parameters of a link under their long names, whichever kind of link it is. */
function longParams(hash: string): URLSearchParams {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const view = params.get(VIEW_FIELD);
  if (view === null) return params;
  const long = new URLSearchParams();
  for (const [key, short] of Object.entries(SHORT_NAMES)) {
    const value = params.get(short);
    if (value !== null) long.set(key, value);
  }
  view.split(VIEW_SEPARATOR).forEach((value, index) => {
    const part = VIEW_PARTS[index];
    if (part && value !== "") long.set(`c.${part[0]}`, value);
  });
  if (!long.has("c.lat")) long.set("c.origin", "seed");
  return long;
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
  const params = longParams(hash);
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
    weatherPlaces: decodeWeatherPlaces(params.get("weatherPlaces")),
    exposure,
  };
  const weatherLat = readOptionalNumber(params, "c.weatherLat");
  const weatherLon = readOptionalNumber(params, "c.weatherLon");
  const offsetX = readOptionalNumber(params, "c.offsetX");
  const offsetZ = readOptionalNumber(params, "c.offsetZ");
  const camera = readNumbers(params, defaultCamera(settings.landscape, settings.seed), "c.");
  return {
    settings,
    camera: {
      ...camera,
      ...(offsetX !== undefined && offsetZ !== undefined ? { offsetX, offsetZ } : {}),
      ...(weatherLat !== undefined && weatherLon !== undefined ? { weatherLat, weatherLon } : {}),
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

/** A link to a view, as short as it can be: see SHORT_NAMES. */
export function writeViewState({ settings, camera }: ViewState): string {
  const defaults = defaultSettings(settings.landscape, settings.lighting);
  const fields: string[] = [];
  const full = new URLSearchParams(describeViewState({ settings, camera }).slice(1));
  for (const key of Object.keys(SHORT_NAMES) as (keyof SceneSettings)[]) {
    const value = settings[key];
    const text = full.get(key);
    const isNamed = key === "landscape" || key === "lighting";
    if (text === null || (!isNamed && value === defaults[key])) continue;
    fields.push(`${SHORT_NAMES[key]}=${typeof value === "number" ? rounded(value, SETTING_DECIMALS) : encodeURI(text)}`);
  }
  const view = VIEW_PARTS.map(([key, decimals]) => (camera[key] === undefined ? "" : rounded(camera[key], decimals))).join(VIEW_SEPARATOR);
  return `#${fields.join("&")}&${VIEW_FIELD}=${view.replace(/,+$/, "")}`;
}

/** Every setting of a view by its full name, defaults too: what a stored picture of the view is found by. */
export function describeViewState({ settings, camera }: ViewState): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(settings)) {
    if (key === "waterModel") {
      if (value) params.set(key, JSON.stringify(value));
      continue;
    }
    if (key === "weatherPlaces") {
      if (settings.weatherPlaces.length > 0) params.set(key, encodeWeatherPlaces(settings.weatherPlaces));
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
  if (camera.weatherLat !== undefined && camera.weatherLon !== undefined) {
    params.set("c.weatherLat", String(Number(camera.weatherLat.toFixed(PRECISION))));
    params.set("c.weatherLon", String(Number(camera.weatherLon.toFixed(PRECISION))));
  }
  if (camera.lat !== undefined && camera.lon !== undefined) {
    params.set("c.lat", String(Number(camera.lat.toFixed(PRECISION))));
    params.set("c.lon", String(Number(camera.lon.toFixed(PRECISION))));
  } else {
    params.set("c.origin", "seed");
  }
  return `#${params.toString()}`;
}
