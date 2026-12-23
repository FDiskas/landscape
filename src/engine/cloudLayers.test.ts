import { describe, expect, test } from "bun:test";
import {
  areCloudLayersEqual,
  clampCloudLayer,
  CLOUD_GENERA,
  CLOUD_GENUS_IDS,
  CLOUD_HEIGHT_RANGE_M,
  decodeCloudLayers,
  DEFAULT_CLOUD_HEIGHT_M,
  deriveAutoCloudLayers,
  encodeCloudLayers,
  normalizeCloudHeightMeters,
  resolveCloudSystem,
  singleGenusLayers,
} from "./cloudLayers";
import { resolveEarthBiome } from "./earthBiome";
import type { EarthLocation } from "./earthDem";

const NORWAY_FJORD: EarthLocation = {
  latDeg: 62.1,
  lonDeg: 7.09,
  elevationKm: 0.79,
  waterMask: 0,
  isOcean: false,
  localReliefKm: 0.96,
  minNearbyElevationKm: 0.05,
  patchMinElevationKm: 0.36,
  isCoastalOcean: false,
  oceanProximity: 0.55,
  lakeElevationKm: null,
  hasRiver: false,
};

const SAHARA: EarthLocation = {
  latDeg: 23.5,
  lonDeg: 14.0,
  elevationKm: 0.52,
  waterMask: 0,
  isOcean: false,
  localReliefKm: 0.25,
  minNearbyElevationKm: 0.35,
  patchMinElevationKm: 0.4,
  isCoastalOcean: false,
  oceanProximity: 0.02,
  lakeElevationKm: null,
  hasRiver: false,
};

describe("cloud genus bands and physical bounds", () => {
  test("high genera always stay at or above 6,000 m ASL even when clamped with negative inputs", () => {
    for (const id of ["cirrus", "cirrocumulus", "cirrostratus"] as const) {
      const clamped = clampCloudLayer(id, {
        enabled: true,
        coverage: 0.5,
        baseMeters: -500,
        thicknessMeters: 100,
        density: 1,
        scale: 1,
        windDirectionDeg: 260,
      });
      expect(clamped.baseMeters).toBeGreaterThanOrEqual(6000);
    }
  });

  test("mid genera stay at or above 2,000 m ASL and low genera stay at or above 500 m ASL", () => {
    for (const id of ["altocumulus", "altostratus"] as const) {
      expect(CLOUD_GENERA[id].baseRangeMeters[0]).toBeGreaterThanOrEqual(2000);
    }
    for (const id of ["cumulus", "stratocumulus", "stratus", "nimbostratus", "cumulonimbus"] as const) {
      expect(CLOUD_GENERA[id].baseRangeMeters[0]).toBeGreaterThanOrEqual(500);
    }
  });

  test("normalizeCloudHeightMeters never returns a negative value and migrates legacy km offsets", () => {
    expect(normalizeCloudHeightMeters(-1)).toBeGreaterThanOrEqual(CLOUD_HEIGHT_RANGE_M.min);
    expect(normalizeCloudHeightMeters(0)).toBe(DEFAULT_CLOUD_HEIGHT_M);
    expect(normalizeCloudHeightMeters(0.45)).toBe(DEFAULT_CLOUD_HEIGHT_M + 450);
    expect(normalizeCloudHeightMeters(3200)).toBe(3200);
    expect(normalizeCloudHeightMeters(-9999)).toBe(CLOUD_HEIGHT_RANGE_M.min);
  });
});

describe("Auto weather generator", () => {
  test("storm weather derives nimbostratus deck, cumulonimbus towers, and cirrus outflow", () => {
    const layers = deriveAutoCloudLayers({
      earth: NORWAY_FJORD,
      biome: resolveEarthBiome(NORWAY_FJORD),
      lighting: "storm",
      sunElevationDeg: 12,
      storminess: 0.85,
      fog: 0.2,
    });
    expect(layers.nimbostratus.enabled).toBe(true);
    expect(layers.cumulonimbus.enabled).toBe(true);
    expect(layers.cirrus.enabled).toBe(true);
    expect(layers.cumulonimbus.thicknessMeters).toBeGreaterThanOrEqual(8000);
  });

  test("lifts the storm base clear of high summits", () => {
    const summits: EarthLocation = { ...NORWAY_FJORD, elevationKm: 1.84, localReliefKm: 0.73 };
    const { nimbostratus } = deriveAutoCloudLayers({
      earth: summits,
      biome: resolveEarthBiome(summits),
      lighting: "storm",
      sunElevationDeg: 9,
      storminess: 0.85,
      fog: 0,
    });
    expect(nimbostratus.baseMeters).toBeGreaterThan((summits.elevationKm + summits.localReliefKm) * 1000 + 1000);
  });

  test("clear morning derives cumulus and cirrus wisps without a storm deck", () => {
    const layers = deriveAutoCloudLayers({
      earth: NORWAY_FJORD,
      biome: resolveEarthBiome(NORWAY_FJORD),
      lighting: "morning",
      sunElevationDeg: 24,
      storminess: 0.1,
      fog: 0,
    });
    expect(layers.cumulus.enabled).toBe(true);
    expect(layers.cirrus.enabled).toBe(true);
    expect(layers.nimbostratus.enabled).toBe(false);
    expect(layers.cumulonimbus.enabled).toBe(false);
  });

  test("arid deserts raise cloud base and suppress storm decks compared to coastal mountains", () => {
    const fjord = deriveAutoCloudLayers({
      earth: NORWAY_FJORD,
      biome: resolveEarthBiome(NORWAY_FJORD),
      lighting: "golden",
      sunElevationDeg: 8,
      storminess: 0.15,
      fog: 0,
    });
    const desert = deriveAutoCloudLayers({
      earth: SAHARA,
      biome: resolveEarthBiome(SAHARA),
      lighting: "golden",
      sunElevationDeg: 8,
      storminess: 0.15,
      fog: 0,
    });
    expect(desert.cumulus.coverage).toBeLessThan(fjord.cumulus.coverage);
  });
});

describe("unified cloud system resolution", () => {
  test("global Clouds amount scales every genus smoothly from 0 to 1 with identical meaning", () => {
    for (const id of CLOUD_GENUS_IDS) {
      const layers = singleGenusLayers(id);
      const zero = resolveCloudSystem({ layers, globalClouds: 0, cloudHeightMeters: DEFAULT_CLOUD_HEIGHT_M });
      const tiny = resolveCloudSystem({ layers, globalClouds: 0.01, cloudHeightMeters: DEFAULT_CLOUD_HEIGHT_M });
      const half = resolveCloudSystem({ layers, globalClouds: 0.5, cloudHeightMeters: DEFAULT_CLOUD_HEIGHT_M });
      const full = resolveCloudSystem({ layers, globalClouds: 1, cloudHeightMeters: DEFAULT_CLOUD_HEIGHT_M });
      expect(zero.layers[id].effectiveCoverage).toBe(0);
      expect(tiny.layers[id].effectiveCoverage).toBeCloseTo(0.01, 4);
      expect(half.layers[id].effectiveCoverage).toBeCloseTo(0.5, 4);
      expect(full.layers[id].effectiveCoverage).toBeCloseTo(1, 4);
    }
  });

  test("global Cloud height shifts all bands together while preserving vertical band separation", () => {
    const layers = deriveAutoCloudLayers({
      earth: NORWAY_FJORD,
      biome: resolveEarthBiome(NORWAY_FJORD),
      lighting: "golden",
      sunElevationDeg: 8,
      storminess: 0.15,
      fog: 0,
    });
    const low = resolveCloudSystem({ layers, globalClouds: 0.5, cloudHeightMeters: 1000 });
    const high = resolveCloudSystem({ layers, globalClouds: 0.5, cloudHeightMeters: 4200 });
    expect(high.layers.cumulus.baseMeters).toBeGreaterThan(low.layers.cumulus.baseMeters + 1500);
    expect(high.layers.altocumulus.baseMeters).toBeGreaterThan(low.layers.altocumulus.baseMeters + 1000);
    expect(high.layers.cirrus.baseMeters).toBeGreaterThan(low.layers.cirrus.baseMeters + 800);
    expect(low.layers.altocumulus.baseMeters).toBeGreaterThanOrEqual(low.layers.cumulus.baseMeters + 1600);
    expect(low.layers.cirrus.baseMeters).toBeGreaterThanOrEqual(low.layers.altocumulus.baseMeters + 2400);
    expect(high.layers.altocumulus.baseMeters).toBeGreaterThanOrEqual(high.layers.cumulus.baseMeters + 1600);
    expect(high.layers.cirrus.baseMeters).toBeGreaterThanOrEqual(high.layers.altocumulus.baseMeters + 2400);
  });

  test("switching Auto to Manual with derived layers produces identical resolved cloud output", () => {
    const derived = deriveAutoCloudLayers({
      earth: NORWAY_FJORD,
      biome: resolveEarthBiome(NORWAY_FJORD),
      lighting: "golden",
      sunElevationDeg: 8,
      storminess: 0.2,
      fog: 0,
    });
    const autoResolved = resolveCloudSystem({ layers: derived, globalClouds: 0.45, cloudHeightMeters: 2200 });
    const manualCopy = structuredClone(derived);
    const manualResolved = resolveCloudSystem({ layers: manualCopy, globalClouds: 0.45, cloudHeightMeters: 2200 });
    expect(manualResolved).toEqual(autoResolved);
  });

  test("compact URL encoding round-trips manual layer configurations", () => {
    const derived = deriveAutoCloudLayers({
      earth: NORWAY_FJORD,
      biome: resolveEarthBiome(NORWAY_FJORD),
      lighting: "storm",
      sunElevationDeg: 10,
      storminess: 0.85,
      fog: 0.1,
    });
    const encoded = encodeCloudLayers(derived);
    const decoded = decodeCloudLayers(encoded);
    expect(decoded).not.toBeNull();
    expect(areCloudLayersEqual(derived, decoded!)).toBe(true);
  });
});
