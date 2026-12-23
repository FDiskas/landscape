import { describe, expect, test } from "bun:test";
import { GALLERY } from "../app/gallery";
import { describeViewState, readViewState, writeViewState } from "../app/urlState";
import { defaultCamera, landscapeCamera } from "./camera";
import { LANDSCAPES, LANDSCAPE_IDS, LIGHTING, LIGHTING_IDS } from "./catalog";
import { singleGenusLayers } from "./cloudLayers";
import {
  areSettingsEqual,
  DEFAULT_EARTH_LOCATION,
  DEFAULT_SEED,
  defaultSettings,
  isGradeOnlyChange,
  resolveScene,
  withLandscape,
  withLighting,
  type SceneSettings,
} from "./settings";

const HEAVILY_CUSTOMIZED: SceneSettings = {
  ...defaultSettings(),
  landscape: "alpine",
  lighting: "sunset",
  seed: 98765,
  crowns: "volume",
  cloudMode: "manual",
  cloudStorminess: 0.72,
  cloudLayers: singleGenusLayers("cumulonimbus"),
  relief: 1.75,
  erosion: 2.3,
  water: 1.25,
  ripples: 0.95,
  greenery: 1.9,
  forest: 1.85,
  flowers: 1.8,
  snow: 1.7,
  bearing: -145,
  elevation: 62,
  clouds: 0.92,
  cloudHeight: 3400,
  haze: 6.4,
  fog: 2.6,
  fogHeight: 0.45,
  exposure: -0.8,
  contrast: 0.85,
  saturation: 0.25,
  warmth: 1.2,
  bloom: 2.7,
  grain: 1.3,
  vignette: 1.1,
};

describe("withLandscape", () => {
  test("restores terrain, nature, crowns, and seed defaults", () => {
    const next = withLandscape(HEAVILY_CUSTOMIZED, "dolomites");
    const expected = defaultSettings("dolomites", "golden");
    expect(next.landscape).toBe("dolomites");
    expect(next.seed).toBe(DEFAULT_SEED);
    expect(next.relief).toBe(expected.relief);
    expect(next.erosion).toBe(expected.erosion);
    expect(next.water).toBe(expected.water);
    expect(next.ripples).toBe(HEAVILY_CUSTOMIZED.ripples);
    expect(next.greenery).toBe(expected.greenery);
    expect(next.forest).toBe(expected.forest);
    expect(next.flowers).toBe(expected.flowers);
    expect(next.snow).toBe(expected.snow);
    expect(next.crowns).toBe("solid");
  });

  test("preserves all sky, cloud, and film settings", () => {
    const next = withLandscape(HEAVILY_CUSTOMIZED, "fjord");
    expect(next.lighting).toBe(HEAVILY_CUSTOMIZED.lighting);
    expect(next.bearing).toBe(HEAVILY_CUSTOMIZED.bearing);
    expect(next.elevation).toBe(HEAVILY_CUSTOMIZED.elevation);
    expect(next.cloudMode).toBe(HEAVILY_CUSTOMIZED.cloudMode);
    expect(next.cloudStorminess).toBe(HEAVILY_CUSTOMIZED.cloudStorminess);
    expect(next.cloudLayers).toEqual(HEAVILY_CUSTOMIZED.cloudLayers);
    expect(next.clouds).toBe(HEAVILY_CUSTOMIZED.clouds);
    expect(next.cloudHeight).toBe(HEAVILY_CUSTOMIZED.cloudHeight);
    expect(next.haze).toBe(HEAVILY_CUSTOMIZED.haze);
    expect(next.fog).toBe(HEAVILY_CUSTOMIZED.fog);
    expect(next.fogHeight).toBe(HEAVILY_CUSTOMIZED.fogHeight);
    expect(next.exposure).toBe(HEAVILY_CUSTOMIZED.exposure);
    expect(next.contrast).toBe(HEAVILY_CUSTOMIZED.contrast);
    expect(next.saturation).toBe(HEAVILY_CUSTOMIZED.saturation);
    expect(next.warmth).toBe(HEAVILY_CUSTOMIZED.warmth);
    expect(next.bloom).toBe(HEAVILY_CUSTOMIZED.bloom);
    expect(next.grain).toBe(HEAVILY_CUSTOMIZED.grain);
    expect(next.vignette).toBe(HEAVILY_CUSTOMIZED.vignette);
  });
});

describe("landscapeCamera", () => {
  test("restores preview coordinates and full default camera framing for every landscape", () => {
    for (const id of LANDSCAPE_IDS) {
      const camera = landscapeCamera(id, DEFAULT_SEED);
      const framing = defaultCamera(id, DEFAULT_SEED);
      expect(camera.lat).toBe(LANDSCAPES[id].previewCoords.lat);
      expect(camera.lon).toBe(LANDSCAPES[id].previewCoords.lon);
      expect(camera.x).toBe(framing.x);
      expect(camera.z).toBe(framing.z);
      expect(camera.altitude).toBe(framing.altitude);
      expect(camera.yaw).toBe(framing.yaw);
      expect(camera.pitch).toBe(framing.pitch);
      expect(camera.fov).toBe(framing.fov);
    }
  });
});

describe("withLighting", () => {
  test("changes light mood and sun position only without overwriting user cloud, fog, or film values", () => {
    for (const id of LIGHTING_IDS) {
      const next = withLighting(HEAVILY_CUSTOMIZED, id);
      expect(next.lighting).toBe(id);
      expect(next.bearing).toBe(LIGHTING[id].bearing);
      expect(next.elevation).toBe(LIGHTING[id].elevation);
      expect(next.cloudMode).toBe(HEAVILY_CUSTOMIZED.cloudMode);
      expect(next.cloudStorminess).toBe(HEAVILY_CUSTOMIZED.cloudStorminess);
      expect(next.cloudLayers).toEqual(HEAVILY_CUSTOMIZED.cloudLayers);
      expect(next.clouds).toBe(HEAVILY_CUSTOMIZED.clouds);
      expect(next.cloudHeight).toBe(HEAVILY_CUSTOMIZED.cloudHeight);
      expect(next.haze).toBe(HEAVILY_CUSTOMIZED.haze);
      expect(next.fog).toBe(HEAVILY_CUSTOMIZED.fog);
      expect(next.fogHeight).toBe(HEAVILY_CUSTOMIZED.fogHeight);
      expect(next.exposure).toBe(HEAVILY_CUSTOMIZED.exposure);
      expect(next.contrast).toBe(HEAVILY_CUSTOMIZED.contrast);
      expect(next.saturation).toBe(HEAVILY_CUSTOMIZED.saturation);
      expect(next.warmth).toBe(HEAVILY_CUSTOMIZED.warmth);
      expect(next.bloom).toBe(HEAVILY_CUSTOMIZED.bloom);
      expect(next.grain).toBe(HEAVILY_CUSTOMIZED.grain);
      expect(next.vignette).toBe(HEAVILY_CUSTOMIZED.vignette);
    }
  });

  test("preserves landscape, seed, terrain, and nature settings", () => {
    const next = withLighting(HEAVILY_CUSTOMIZED, "morning");
    expect(next.landscape).toBe(HEAVILY_CUSTOMIZED.landscape);
    expect(next.seed).toBe(HEAVILY_CUSTOMIZED.seed);
    expect(next.crowns).toBe(HEAVILY_CUSTOMIZED.crowns);
    expect(next.relief).toBe(HEAVILY_CUSTOMIZED.relief);
    expect(next.erosion).toBe(HEAVILY_CUSTOMIZED.erosion);
    expect(next.water).toBe(HEAVILY_CUSTOMIZED.water);
    expect(next.ripples).toBe(HEAVILY_CUSTOMIZED.ripples);
    expect(next.greenery).toBe(HEAVILY_CUSTOMIZED.greenery);
    expect(next.forest).toBe(HEAVILY_CUSTOMIZED.forest);
    expect(next.flowers).toBe(HEAVILY_CUSTOMIZED.flowers);
    expect(next.snow).toBe(HEAVILY_CUSTOMIZED.snow);
  });
});

describe("gallery and urlState round-trip", () => {
  test("every gallery item defines every scene setting and camera coordinate", () => {
    const expectedKeys = Object.keys(defaultSettings()).sort();
    for (const item of GALLERY) {
      expect(Object.keys(item.view.settings).sort()).toEqual(expectedKeys);
      expect(item.view.camera.lat).toBeDefined();
      expect(item.view.camera.lon).toBeDefined();
      expect(Number.isFinite(item.view.camera.altitude)).toBe(true);
    }
  });

  test("writeViewState and readViewState preserve every setting and camera field", () => {
    const original = {
      settings: HEAVILY_CUSTOMIZED,
      camera: { x: 1.25, z: -3.5, altitude: 0.42, yaw: 0.31, pitch: -0.14, fov: 48, lat: 46.58, lon: 7.96 },
    };
    const restored = readViewState(writeViewState(original));
    expect(restored).toEqual(original);
  });

  test("a link leaves out what is at its default and reads the same again", () => {
    const view = { settings: { ...defaultSettings("fjord", "noon"), clouds: 0.81 }, camera: { ...GALLERY[0]!.view.camera } };
    const link = writeViewState(view);
    expect(link).toStartWith("#l=fjord&i=noon&c=0.81&v=");
    expect(writeViewState(readViewState(link))).toBe(link);
  });

  test("links with full names still open, and become short", () => {
    const { settings, camera } = readViewState(describeViewState(GALLERY[0]!.view));
    expect({ settings, camera }).toEqual(GALLERY[0]!.view);
    expect(writeViewState({ settings, camera }).length).toBeLessThan(describeViewState(GALLERY[0]!.view).length / 2);
  });

  test("legacy prod share links without coordinates open at the landscape preset coordinates with positive cloudHeight", () => {
    const legacyHash =
      "#landscape=fjord&seed=51147&lighting=golden&clouds=0.45&cloudHeight=0&fog=0&exposure=0&c.x=-0.8481&c.z=-8.9194&c.altitude=0.1&c.yaw=0.1&c.pitch=-0.05&c.fov=60";
    const restored = readViewState(legacyHash);
    expect(restored.settings.landscape).toBe("fjord");
    expect(restored.settings.cloudHeight).toBeGreaterThanOrEqual(600);
    expect(restored.camera.lat).toBe(LANDSCAPES.fjord.previewCoords.lat);
    expect(restored.camera.lon).toBe(LANDSCAPES.fjord.previewCoords.lon);
  });
});

describe("settings change classification", () => {
  test("areSettingsEqual distinguishes equal and modified copies", () => {
    const base = defaultSettings();
    expect(areSettingsEqual(base, { ...base })).toBe(true);
    expect(areSettingsEqual(base, { ...base, bloom: base.bloom + 0.1 })).toBe(false);
  });

  test("isGradeOnlyChange returns true only when solely film settings change", () => {
    const base = defaultSettings();
    for (const key of ["exposure", "contrast", "saturation", "warmth", "bloom", "grain", "vignette"] as const) {
      expect(isGradeOnlyChange(base, { ...base, [key]: base[key] + 0.2 })).toBe(true);
    }
    expect(isGradeOnlyChange(base, { ...base })).toBe(false);
    expect(isGradeOnlyChange(base, { ...base, haze: base.haze + 0.2 })).toBe(false);
    expect(isGradeOnlyChange(base, { ...base, exposure: base.exposure + 0.2, fog: 1 })).toBe(false);
  });
});

describe("valley forest cover", () => {
  test("mountain lake presets favour woods on the lower slopes", () => {
    const alps = resolveScene(defaultSettings("alpine"));
    expect(alps.shading.valleyForest).toBeGreaterThan(0);
  });

  test("the same location stays open in the meadow preset", () => {
    const meadow = resolveScene(defaultSettings("meadows"));
    expect(meadow.shading.valleyForest).toBe(0);
  });

  test("a flat patch cannot acquire valley woods from the preset alone", () => {
    const plain = { ...DEFAULT_EARTH_LOCATION, localReliefKm: 0 };
    expect(resolveScene(defaultSettings("alpine"), plain).shading.valleyForest).toBe(0);
  });
});

describe("fog values from a shared link", () => {
  test("a Fog top or Fog outside the sliders' range is held inside it, so the shader never sees a zero-depth layer", () => {
    const base = defaultSettings("fjord", "dawn");
    const flat = resolveScene({ ...base, fogHeight: 0, fog: -1 }).shading;
    const huge = resolveScene({ ...base, fogHeight: 40, fog: 99 }).shading;
    expect(flat.fogHeight).toBe(0.03);
    expect(flat.fog).toBe(0);
    expect(huge.fogHeight).toBe(0.5);
    expect(huge.fog).toBe(3);
  });
});

test("the shape key belongs to the planet, not to the place or the light", () => {
  const settings = defaultSettings();
  const { shapeKey, terrainKey } = resolveScene(settings);
  const elsewhere = resolveScene(settings, { ...resolveScene(settings).earth, latDeg: 10, lonDeg: 10 });
  expect(elsewhere.shapeKey).toBe(shapeKey);
  expect(elsewhere.terrainKey).not.toBe(terrainKey);
  expect(resolveScene({ ...settings, elevation: settings.elevation + 5 }).shapeKey).toBe(shapeKey);
  expect(resolveScene({ ...settings, seed: settings.seed + 1 }).shapeKey).not.toBe(shapeKey);
});

test("a flight leaves the axes and the wind of the clouds where they are", () => {
  const settings = defaultSettings("alpine", "noon");
  const start = DEFAULT_EARTH_LOCATION;
  const pattern = (view: typeof start) => {
    const { cloudEast, cloudUp, cloudNorth, cloudCiWind, cloudAcWind } = resolveScene(settings, view, { active: start, left: [] }).shading;
    return { cloudEast, cloudUp, cloudNorth, cloudCiWind, cloudAcWind };
  };
  expect(pattern({ ...start, latDeg: start.latDeg + 3, lonDeg: start.lonDeg + 5 })).toEqual(pattern(start));
});
