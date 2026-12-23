import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { adaptSolarForLocation, resolveEarthBiome, solarAnglesForLocation } from "./earthBiome";
import { decodeEarthDemBinary, sampleEarthLocation } from "./earthDem";
import { defaultSettings, resolveScene, withLandscape } from "./settings";

const dem = decodeEarthDemBinary(new Uint8Array(gunzipSync(readFileSync("src/assets/earth-dem.bin.gz"))));

function biomeAt(latDeg: number, lonDeg: number) {
  return resolveEarthBiome(sampleEarthLocation(dem, latDeg, lonDeg));
}

describe("resolveEarthBiome", () => {
  test("classifies Sossusvlei as hyper-arid red sand dunes with no snow or forest", () => {
    const biome = biomeAt(-24.739, 15.471);
    expect(biome.aridity).toBeGreaterThan(0.85);
    expect(biome.duneStrength).toBeGreaterThan(0.75);
    expect(biome.snowLineKm).toBeGreaterThan(5);
    expect(biome.forestScale).toBeLessThan(0.05);
    expect(biome.desertSand[0]).toBeGreaterThan(biome.desertSand[2] * 3);
  });

  test("classifies Wadi Rum as red sandstone desert whose rock is not buried in dunes", () => {
    const biome = biomeAt(29.57, 35.42);
    expect(biome.aridity).toBeGreaterThan(0.85);
    expect(biome.duneStrength).toBeLessThan(0.1);
    expect(biome.desertSand[0]).toBeGreaterThan(biome.desertSand[2] * 3);
  });

  test("lets trees grow around the high lakes of the Canadian Rockies", () => {
    const biome = biomeAt(51.32, -116.19);
    expect(biome.treeLineKm).toBeGreaterThan(2);
    expect(biome.snowLineKm).toBeGreaterThan(biome.treeLineKm);
  });

  test("classifies Grand Canyon as arid stratified red rock with no snow or pine forest", () => {
    const biome = biomeAt(36.106, -112.112);
    expect(biome.aridity).toBeGreaterThan(0.85);
    expect(biome.strataStrength).toBeGreaterThan(0.8);
    expect(biome.snowLineKm).toBeGreaterThan(4.5);
    expect(biome.forestScale).toBeLessThan(0.05);
  });

  test("classifies Geirangerfjord as maritime coastal mountains with summer snowline above valley walls", () => {
    const location = sampleEarthLocation(dem, 62.104, 7.205);
    const biome = resolveEarthBiome(location);
    expect(location.oceanProximity).toBeGreaterThan(0.4);
    expect(biome.aridity).toBeLessThan(0.05);
    expect(biome.snowLineKm).toBeGreaterThan(1.4);
  });

  test("classifies Matterhorn as temperate alpine with snowline above valleys and below peak", () => {
    const biome = biomeAt(45.976, 7.658);
    expect(biome.aridity).toBeLessThan(0.05);
    expect(biome.snowLineKm).toBeGreaterThan(2.6);
    expect(biome.snowLineKm).toBeLessThan(3.6);
  });

  test("classifies Vilnius as green temperate lowland with no snow and moderate forest", () => {
    const biome = biomeAt(54.687, 25.28);
    expect(biome.aridity).toBeLessThan(0.05);
    expect(biome.snowLineKm).toBeGreaterThan(1.8);
    expect(biome.greeneryScale).toBeGreaterThan(0.9);
    expect(biome.forestScale).toBeLessThan(0.7);
  });

  test("preserves riparian/wetland moisture along the Nile instead of collapsing into sterile desert", () => {
    const nile = biomeAt(30.04, 31.23);
    const saharaInterior = biomeAt(25.0, 12.0);
    expect(nile.wetland).toBeGreaterThan(0.2);
    expect(nile.greeneryScale).toBeGreaterThan(saharaInterior.greeneryScale * 3);
  });

  test("shifts snowline oppositely between northern and southern hemispheres by season", () => {
    const patagoniaLoc = sampleEarthLocation(dem, -50.94, -73.0);
    const juneWinter = resolveEarthBiome({ ...patagoniaLoc, declinationDeg: 20 });
    const decSummer = resolveEarthBiome({ ...patagoniaLoc, declinationDeg: -20 });
    expect(juneWinter.snowLineKm).toBeLessThan(decSummer.snowLineKm - 0.5);
  });
});

describe("Real Earth water, clouds, sliders, and solar orientation", () => {
  test("sets Utah Lake waterLevel to real lake elevation and shifts it with the water slider", () => {
    const utah = sampleEarthLocation(dem, 40.1655, -111.9046);
    expect(utah.lakeElevationKm).not.toBeNull();
    expect(utah.lakeElevationKm!).toBeGreaterThan(1.2);
    expect(utah.isCoastalOcean).toBe(false);
    const base = resolveScene({ ...defaultSettings("alpine", "golden"), water: 0 }, utah);
    const raised = resolveScene({ ...defaultSettings("alpine", "golden"), water: 0.5 }, utah);
    expect(base.waterLevel).toBeCloseTo(utah.lakeElevationKm!, 4);
    expect(raised.waterLevel).toBeGreaterThan(base.waterLevel);
    expect(base.shading.seaLevel).toBe(0);
    expect(base.shading.isOcean).toBe(0);
  });

  test("keeps below-sea-level Dead Sea at its real depressed elevation instead of flooding to sea level", () => {
    const deadSea = sampleEarthLocation(dem, 31.5, 35.5);
    expect(deadSea.isCoastalOcean).toBe(false);
    expect(deadSea.lakeElevationKm).not.toBeNull();
    expect(deadSea.lakeElevationKm!).toBeLessThan(-0.1);
    const scene = resolveScene(defaultSettings("alpine", "morning"), deadSea);
    expect(scene.waterLevel).toBeLessThan(-0.1);
  });

  test("places clouds above high-altitude lakes such as Lake Titicaca", () => {
    const titicaca = sampleEarthLocation(dem, -15.8, -69.4);
    const scene = resolveScene(defaultSettings("alpine", "morning"), titicaca);
    expect(scene.cloudSystem.lowShellBaseKm).toBeGreaterThan(scene.waterLevel + 0.5);
  });

  test("every nature and fog slider responds across its full range even in hyper-arid deserts", () => {
    const sossus = sampleEarthLocation(dem, -24.739, 15.471);
    const low = resolveScene({ ...defaultSettings("alpine", "golden"), snow: 0, greenery: 0, forest: 0, fog: 0 }, sossus);
    const high = resolveScene({ ...defaultSettings("alpine", "golden"), snow: 2, greenery: 2, forest: 2, fog: 3 }, sossus);
    expect(Number(high.shading.snow)).toBeGreaterThan(0.5);
    expect(Number(low.shading.snow)).toBe(0);
    expect(Number(high.shading.forest)).toBeGreaterThan(0.2);
    expect(Number(high.shading.greenery)).toBeGreaterThan(0.5);
    expect(Number(high.shading.fog)).toBe(3);
  });

  test("flips noon sun into the northern sky in the southern hemisphere and clamps polar elevation", () => {
    const sydneyNoon = solarAnglesForLocation(-33.86, { bearing: 165, elevation: 55 }, 20);
    expect(Math.abs(sydneyNoon.bearing)).toBeLessThan(30);
    const northPoleJune = solarAnglesForLocation(89.5, { bearing: 165, elevation: 55 }, 20);
    expect(northPoleJune.elevation).toBeLessThanOrEqual(21);
    const southPoleJune = solarAnglesForLocation(-89.5, { bearing: 165, elevation: 55 }, 20);
    expect(southPoleJune.elevation).toBeLessThan(0);
  });

  test("gives Geirangerfjord and Milford Sound sea-level fjord water while keeping Grand Canyon and Sossusvlei dry", () => {
    const geiranger = resolveScene(defaultSettings("alpine", "golden"), sampleEarthLocation(dem, 62.1, 7.09));
    const milford = resolveScene(defaultSettings("alpine", "golden"), sampleEarthLocation(dem, -44.64, 167.9));
    const canyon = resolveScene(defaultSettings("alpine", "noon"), sampleEarthLocation(dem, 36.055, -112.14));
    const sossus = resolveScene(defaultSettings("alpine", "golden"), sampleEarthLocation(dem, -24.739, 15.471));
    expect(geiranger.waterLevel).toBe(0);
    expect(Number(geiranger.terrain.fjordStrength)).toBeGreaterThan(0.5);
    expect(milford.waterLevel).toBe(0);
    expect(Number(milford.terrain.fjordStrength)).toBeGreaterThan(0.5);
    expect(Number(canyon.terrain.canyonStrength)).toBeGreaterThan(0.5);
    expect(canyon.waterLevel).toBeLessThan(canyon.earth.patchMinElevationKm - 1);
    expect(sossus.waterLevel).toBeLessThan(sossus.earth.patchMinElevationKm - 0.1);
  });

  test("withLandscape resets seed, terrain, and nature adjustments without changing lighting", () => {
    const customized = {
      ...defaultSettings("alpine", "sunset"),
      seed: 4242,
      crowns: "volume" as const,
      water: 1.2,
      snow: 1.8,
      greenery: 0.3,
      forest: 1.9,
      flowers: 1.8,
      relief: 1.7,
      erosion: 2.2,
      ripples: 0.9,
    };
    const switched = withLandscape(customized, "highlands");
    expect(switched.landscape).toBe("highlands");
    expect(switched.seed).toBe(7);
    expect(switched.crowns).toBe("solid");
    expect(switched.water).toBe(0);
    expect(switched.snow).toBe(1);
    expect(switched.greenery).toBe(1);
    expect(switched.forest).toBe(1);
    expect(switched.flowers).toBe(1);
    expect(switched.relief).toBe(1);
    expect(switched.erosion).toBe(1);
    expect(switched.ripples).toBe(customized.ripples);
    expect(switched.lighting).toBe("sunset");
  });

  test("applies distinct snow line and rock tint per landscape preset", () => {
    const alps = sampleEarthLocation(dem, 46.58, 7.96);
    const alpine = resolveScene(defaultSettings("alpine", "golden"), alps);
    const highlands = resolveScene(defaultSettings("highlands", "golden"), alps);
    const dolomites = resolveScene(defaultSettings("dolomites", "golden"), alps);
    expect(Number(highlands.shading.snowLine)).toBeGreaterThan(Number(alpine.shading.snowLine) + 1.5);
    const doloRock = dolomites.shading.rockTint as readonly [number, number, number];
    const highRock = highlands.shading.rockTint as readonly [number, number, number];
    expect(doloRock[0]).toBeGreaterThan(highRock[0] + 0.3);
  });

  test("keeps cloud base safely above terrain elevation at default Cloud height", () => {
    const milford = sampleEarthLocation(dem, -44.64, 167.9);
    const scene = resolveScene(defaultSettings("fjord", "storm"), milford);
    expect(scene.cloudSystem.lowShellBaseKm).toBeGreaterThan(milford.elevationKm + 0.3);
  });

  test("keeps low, mid, and high cloud layers separated and non-negative across Cloud height bounds", () => {
    const scotland = sampleEarthLocation(dem, 56.68, -5);
    const lowScene = resolveScene({ ...defaultSettings("highlands", "storm"), cloudHeight: 600 }, scotland);
    const highScene = resolveScene({ ...defaultSettings("highlands", "storm"), cloudHeight: 5500 }, scotland);
    const lowSys = lowScene.cloudSystem;
    const highSys = highScene.cloudSystem;
    expect(lowSys.lowShellBaseKm).toBeGreaterThanOrEqual(0.5);
    expect(lowSys.layers.altostratus.effectiveBaseKm).toBeGreaterThan(lowSys.lowShellBaseKm + 1.4);
    expect(lowSys.layers.cirrus.effectiveBaseKm).toBeGreaterThan(lowSys.layers.altostratus.effectiveBaseKm + 2.0);
    expect(highSys.lowShellTopKm).toBeLessThanOrEqual(14.2);
    expect(highSys.layers.cirrus.effectiveBaseKm).toBeGreaterThan(highSys.layers.altostratus.effectiveBaseKm + 2.0);
    expect(lowSys.layers.cumulonimbus.effectiveCoverage).toBeGreaterThan(0.5);
    expect(lowSys.layers.nimbostratus.effectiveCoverage).toBeGreaterThan(0.5);
  });

  test("adaptSolarForLocation preserves angles in the same hemisphere and flips when crossing the equator", () => {
    const custom = { bearing: 42, elevation: 18 };
    expect(adaptSolarForLocation(custom, 46.5, 62.1)).toEqual(custom);
    const southern = adaptSolarForLocation(custom, 46.5, -44.6);
    expect(southern.bearing).toBe(138);
    expect(southern.elevation).toBe(18);
  });
});
