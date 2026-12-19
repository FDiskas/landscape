import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { resolveEarthBiome } from "./earthBiome";
import { decodeEarthDemBinary, sampleEarthLocation } from "./earthDem";
import { defaultSettings, resolveScene } from "./settings";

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

  test("classifies Grand Canyon as arid terraced red rock with no snow or pine forest", () => {
    const biome = biomeAt(36.106, -112.112);
    expect(biome.aridity).toBeGreaterThan(0.85);
    expect(biome.canyonTerrace).toBeGreaterThan(0.8);
    expect(biome.snowLineKm).toBeGreaterThan(4.5);
    expect(biome.forestScale).toBeLessThan(0.05);
  });

  test("classifies Geirangerfjord as maritime coastal fjord with summer snowline above valley walls", () => {
    const biome = biomeAt(62.104, 7.205);
    expect(biome.aridity).toBeLessThan(0.05);
    expect(biome.fjordPotential).toBeGreaterThan(0.5);
    expect(biome.snowLineKm).toBeGreaterThan(1.4);
  });

  test("classifies Matterhorn as temperate alpine with snowline above valleys and below peak", () => {
    const biome = biomeAt(45.976, 7.658);
    expect(biome.aridity).toBeLessThan(0.05);
    expect(biome.snowLineKm).toBeGreaterThan(2.8);
    expect(biome.snowLineKm).toBeLessThan(3.6);
  });

  test("classifies Vilnius as green temperate lowland with no snow and moderate forest", () => {
    const biome = biomeAt(54.687, 25.28);
    expect(biome.aridity).toBeLessThan(0.05);
    expect(biome.snowLineKm).toBeGreaterThan(1.8);
    expect(biome.greeneryScale).toBeGreaterThan(0.9);
    expect(biome.forestScale).toBeLessThan(0.7);
  });

  test("sets Utah Lake waterLevel to real lake elevation and shifts it with the water slider", () => {
    const utah = sampleEarthLocation(dem, 40.1655, -111.9046);
    expect(utah.lakeElevationKm).not.toBeNull();
    expect(utah.lakeElevationKm!).toBeGreaterThan(1.2);
    const base = resolveScene({ ...defaultSettings("alpine", "golden"), water: 0 }, utah);
    const raised = resolveScene({ ...defaultSettings("alpine", "golden"), water: 0.5 }, utah);
    expect(base.waterLevel).toBeCloseTo(utah.lakeElevationKm!, 4);
    expect(raised.waterLevel).toBeGreaterThan(base.waterLevel);
    expect(base.shading.seaLevel).toBe(0);
  });
});
