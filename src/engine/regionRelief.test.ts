import { beforeEach, describe, expect, test } from "bun:test";
import type { Frame } from "./frame";
import { REGION_PREPARE_ALTITUDE_KM, regionMapSize, RegionRelief, type RegionTextures } from "./regionRelief";
import { defaultSettings, resolveScene, type SceneSettings } from "./settings";

const SETTINGS = defaultSettings();
const SIZE = regionMapSize("desktop");

class CountedTextures implements RegionTextures {
  rows = 0;
  published = 0;
  cancelled = 0;
  drawRows(_uniforms: unknown, rows: { readonly count: number }): void {
    this.rows += rows.count;
  }
  publish(): void {
    this.published += 1;
  }
  cancel(): void {
    this.cancelled += 1;
  }
}

function frameAt({ lat = 46.5, altitude = 30, settings = SETTINGS }: { lat?: number; altitude?: number; settings?: SceneSettings } = {}): Frame {
  return { scene: resolveScene(settings), camera: { x: 0, z: 0, altitude, yaw: 0, pitch: 0, fov: 50, lat, lon: 8 }, time: 0 };
}

let textures: CountedTextures;
let region: RegionRelief;
beforeEach(() => {
  textures = new CountedTextures();
  region = new RegionRelief(textures, "desktop");
});

describe("RegionRelief", () => {
  test("a still picture gets the whole map at once", () => {
    expect(region.complete(frameAt()).regionReady).toBe(1);
    expect(textures).toMatchObject({ rows: SIZE, published: 1 });
  });

  test("a moving view gets the map in small pieces", () => {
    expect(region.advance(frameAt()).regionReady).toBe(0);
    expect(textures.rows).toBeLessThan(SIZE / 8);
    for (let frame = 0; frame < SIZE && textures.published === 0; frame++) region.advance(frameAt());
    expect(textures).toMatchObject({ rows: SIZE, published: 1 });
  });

  test("a finished map serves the land around it", () => {
    region.complete(frameAt());
    region.complete(frameAt({ lat: 46.9 }));
    expect(textures.published).toBe(1);
  });

  test("another planet hides the old map at once", () => {
    region.complete(frameAt());
    expect(region.advance(frameAt({ settings: { ...SETTINGS, seed: SETTINGS.seed + 1 } })).regionReady).toBe(0);
  });

  test("no map is made from far above", () => {
    region.complete(frameAt({ altitude: REGION_PREPARE_ALTITUDE_KM + 1 }));
    expect(textures.rows).toBe(0);
  });
});
