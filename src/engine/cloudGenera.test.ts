import { describe, expect, test } from "bun:test";
import {
  CLOUD_GENERA,
  CLOUD_GENUS_IDS,
  ambientReduction,
  directLight,
  isCloudTypeSelection,
  limitCoverage,
  opticalDepth,
  resolveCloudSky,
  resolveManualCloudShell,
  shadowSharpness,
  type CloudSkyInput,
} from "./cloudGenera";

const FAIR_WEATHER: CloudSkyInput = { cover: 0.5, iceCloud: 0.2, layer: 0, tower: 0.15, dark: 0.3 };
const STORM: CloudSkyInput = { cover: 0.85, iceCloud: 0, layer: 0, tower: 0.95, dark: 1 };
const SATURATED_SHEET: CloudSkyInput = { cover: 0.5, iceCloud: 0, layer: 1, tower: 0, dark: 0.3 };
const RAIN_DECK: CloudSkyInput = { cover: 1, iceCloud: 0, layer: 1, tower: 0, dark: 0.6 };
const OVERCAST_MID: CloudSkyInput = { cover: 0.95, iceCloud: 0.2, layer: 0, tower: 0.1, dark: 0.3 };
const HIGH_VEIL: CloudSkyInput = { cover: 0.7, iceCloud: 0, layer: 0, tower: 0.1, dark: 0.3 };

describe("altitude of each genus", () => {
  test("high genera have their base between 6 and 12 km", () => {
    for (const id of ["cirrus", "cirrocumulus", "cirrostratus"] as const) {
      expect(CLOUD_GENERA[id].baseKm).toEqual([6, 12]);
    }
  });

  test("mid genera have their base between 2 and 6 km", () => {
    for (const id of ["altocumulus", "altostratus"] as const) {
      expect(CLOUD_GENERA[id].baseKm).toEqual([2, 6]);
    }
  });

  test("low genera have their base between the surface and 2 km", () => {
    for (const id of ["stratocumulus", "stratus", "nimbostratus"] as const) {
      expect(CLOUD_GENERA[id].baseKm).toEqual([0, 2]);
    }
  });

  test("cumulus tops reach 5 km and cumulonimbus tops 12 to 16 km", () => {
    expect(CLOUD_GENERA.cumulus.topKm).toEqual([1, 5]);
    expect(CLOUD_GENERA.cumulonimbus.topKm).toEqual([12, 16]);
  });
});

describe("cover limits", () => {
  test("cirrus, cirrocumulus and cumulus never close the sky", () => {
    for (const id of ["cirrus", "cirrocumulus", "cumulus"] as const) {
      expect(limitCoverage(CLOUD_GENERA[id], 1)).toBeLessThan(1);
    }
  });

  test("cirrostratus may close the sky", () => {
    expect(limitCoverage(CLOUD_GENERA.cirrostratus, 1)).toBe(1);
  });

  test("altostratus covers at least three quarters of the sky once it is there", () => {
    expect(limitCoverage(CLOUD_GENERA.altostratus, 0.3)).toBe(0.75);
  });

  test("stratus and nimbostratus leave no gap", () => {
    expect(limitCoverage(CLOUD_GENERA.stratus, 0.3)).toBe(1);
    expect(limitCoverage(CLOUD_GENERA.nimbostratus, 0.3)).toBe(1);
  });

  test("altocumulus keeps a gap even at full request", () => {
    expect(limitCoverage(CLOUD_GENERA.altocumulus, 1)).toBeLessThan(1);
  });

  test("no request makes no cloud", () => {
    expect(limitCoverage(CLOUD_GENERA.stratus, 0)).toBe(0);
  });
});

describe("optical depth and light", () => {
  test("high ice veils are thin", () => {
    for (const id of ["cirrus", "cirrocumulus", "cirrostratus"] as const) {
      expect(opticalDepth(CLOUD_GENERA[id])).toBeLessThan(0.2);
    }
  });

  test("cirrus and cirrocumulus cast no shadow", () => {
    expect(directLight(CLOUD_GENERA.cirrus)).toBe(1);
    expect(directLight(CLOUD_GENERA.cirrocumulus)).toBe(1);
  });

  test("cirrostratus lets 85 to 95 percent of the beam through", () => {
    const share = directLight(CLOUD_GENERA.cirrostratus);
    expect(share).toBeGreaterThanOrEqual(0.85);
    expect(share).toBeLessThanOrEqual(0.95);
  });

  test("cirrostratus keeps sharp shadows", () => {
    expect(shadowSharpness(CLOUD_GENERA.cirrostratus)).toBe(1);
  });

  test("altostratus loses its sharp shadows", () => {
    expect(shadowSharpness(CLOUD_GENERA.altostratus)).toBe(0);
  });

  test("altostratus lets only a dim part of the beam through", () => {
    expect(directLight(CLOUD_GENERA.altostratus)).toBeLessThan(0.25);
  });

  test("nimbostratus and cumulonimbus let at most 10 percent of the beam through", () => {
    expect(directLight(CLOUD_GENERA.nimbostratus)).toBeLessThanOrEqual(0.1);
    expect(directLight(CLOUD_GENERA.cumulonimbus)).toBeLessThanOrEqual(0.1);
  });

  test("nimbostratus and cumulonimbus take the most ambient light", () => {
    const thickest = Math.max(ambientReduction(CLOUD_GENERA.nimbostratus), ambientReduction(CLOUD_GENERA.cumulonimbus));
    expect(thickest).toBeGreaterThan(ambientReduction(CLOUD_GENERA.altostratus));
    expect(ambientReduction(CLOUD_GENERA.cirrus)).toBe(0);
  });
});

describe("a resolved sky", () => {
  test("clear air holds no cloud", () => {
    const sky = resolveCloudSky({ cover: 0, iceCloud: 0, layer: 0, tower: 0, dark: 0 });
    expect(Object.values(sky.coverage).every((cover) => cover === 0)).toBe(true);
  });

  test("a sky full of ice cloud still leaves clear sky", () => {
    const sky = resolveCloudSky({ ...FAIR_WEATHER, iceCloud: 2 });
    expect(sky.coverage.cirrus).toBeLessThan(1);
    expect(sky.coverage.cirrocumulus).toBeLessThan(1);
  });

  test("fair weather makes cumulus no wider than its limit", () => {
    const sky = resolveCloudSky(FAIR_WEATHER);
    expect(sky.coverage.cumulus).toBeGreaterThan(0);
    expect(sky.coverage.cumulus).toBeLessThanOrEqual(CLOUD_GENERA.cumulus.coverage[1]);
  });

  test("a saturated sheet is a stratus deck with no gap", () => {
    const sky = resolveCloudSky(SATURATED_SHEET);
    expect(sky.low.coverage).toBe(1);
    expect(sky.low.solid).toBe(1);
  });

  test("a rain deck is nimbostratus over the whole sky", () => {
    const sky = resolveCloudSky(RAIN_DECK);
    expect(sky.coverage.nimbostratus).toBe(1);
  });

  test("a rain deck is denser than the tuned extinction", () => {
    expect(resolveCloudSky(RAIN_DECK).low.density).toBeGreaterThan(1);
  });

  test("storm light is cumulonimbus with an anvil", () => {
    const sky = resolveCloudSky(STORM);
    expect(sky.low.cumulonimbus).toBeGreaterThan(0.9);
  });

  test("a storm keeps the form of towers, not of a deck", () => {
    const sky = resolveCloudSky(STORM);
    expect(sky.low.layer).toBeLessThan(0.2);
    expect(sky.low.towerShift).toBeGreaterThanOrEqual(-0.1);
  });

  test("a storm leaves clear sky between its towers", () => {
    expect(resolveCloudSky(STORM).low.coverage).toBeLessThanOrEqual(CLOUD_GENERA.cumulonimbus.coverage[1]);
    expect(CLOUD_GENERA.cumulonimbus.coverage[1]).toBeLessThan(1);
  });

  test("a storm takes ambient light from the sky", () => {
    expect(resolveCloudSky(STORM).ambientCut).toBeGreaterThan(0.2);
  });

  test("a storm hides uniform veils above it while keeping flanking altocumulus", () => {
    const sky = resolveCloudSky({ ...STORM, iceCloud: 0.4 });
    expect(sky.coverage.altostratus).toBe(0);
    expect(sky.coverage.cirrostratus).toBe(0);
    expect(sky.coverage.altocumulus).toBeGreaterThan(0);
    expect(sky.coverage.cirrus).toBeGreaterThan(0);
  });

  test("a heavy sky with no tower grows altostratus and loses its sharp shadows", () => {
    const sky = resolveCloudSky(OVERCAST_MID);
    expect(sky.coverage.altostratus).toBeGreaterThanOrEqual(0.75);
    expect(sky.sunDiffusion).toBeGreaterThan(0.5);
  });

  test("a high veil alone keeps the sun's shadows sharp", () => {
    const sky = resolveCloudSky(HIGH_VEIL);
    expect(sky.coverage.cirrostratus).toBeGreaterThan(0);
    expect(sky.coverage.altostratus).toBe(0);
    expect(sky.sunDiffusion).toBe(0);
  });
});

describe("manual cloud type selection", () => {
  test("accepts auto and every WMO genus id, rejects unknown values", () => {
    expect(isCloudTypeSelection("auto")).toBe(true);
    for (const id of CLOUD_GENUS_IDS) expect(isCloudTypeSelection(id)).toBe(true);
    expect(isCloudTypeSelection("unknown")).toBe(false);
    expect(isCloudTypeSelection(null)).toBe(false);
  });

  test("selecting cirrus clears the low volume shell and clamps to cirrus range", () => {
    const sky = resolveCloudSky({ ...STORM, selected: "cirrus", cover: 0.9 });
    expect(sky.low.coverage).toBe(0);
    expect(sky.coverage.cirrus).toBe(CLOUD_GENERA.cirrus.coverage[1]);
    expect(sky.coverage.cumulonimbus).toBe(0);
  });

  test("selecting altostratus diffuses shadows and disables the low shell", () => {
    const sky = resolveCloudSky({ ...FAIR_WEATHER, selected: "altostratus", cover: 0.5 });
    expect(sky.low.coverage).toBe(0);
    expect(sky.coverage.altostratus).toBe(CLOUD_GENERA.altostratus.coverage[0]);
    expect(sky.sunDiffusion).toBeGreaterThan(0.7);
  });

  test("selecting cumulonimbus builds an anvil shell and clears dome veils", () => {
    const sky = resolveCloudSky({ ...FAIR_WEATHER, selected: "cumulonimbus", cover: 0.65 });
    expect(sky.low.cumulonimbus).toBe(1);
    expect(sky.low.layer).toBe(0);
    expect(sky.ice).toEqual([0, 0, 0]);
    expect(sky.mid).toEqual([0, 0]);
  });

  test("selecting stratus forces full solid cover with no sky gap", () => {
    const sky = resolveCloudSky({ ...FAIR_WEATHER, selected: "stratus", cover: 0.25 });
    expect(sky.low.coverage).toBe(1);
    expect(sky.low.solid).toBe(1);
  });

  test("zero cover leaves the sky clear even when a genus is selected", () => {
    const sky = resolveCloudSky({ ...FAIR_WEATHER, selected: "nimbostratus", cover: 0 });
    expect(sky.low.coverage).toBe(0);
    expect(sky.coverage.nimbostratus).toBe(0);
  });

  test("manual shell geometry returns altitude profile only for volume genera", () => {
    expect(resolveManualCloudShell("auto")).toBeNull();
    expect(resolveManualCloudShell("cirrus")).toBeNull();
    expect(resolveManualCloudShell("altocumulus")).toBeNull();
    const cb = resolveManualCloudShell("cumulonimbus");
    const st = resolveManualCloudShell("stratus");
    expect(cb?.thicknessKm).toBeGreaterThan(st?.thicknessKm ?? 0);
  });
});
