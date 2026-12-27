import { beforeAll, describe, expect, test } from "bun:test";
import { TILE_KM } from "./bakeLayout";
import type { CameraState } from "./camera";
import type { GpuCapabilities } from "./capabilities";
import { CoastGround, eyeOutOfGround } from "./coastGround";
import type { EarthDem } from "./earthDem";
import type { Frame } from "./frame";
import type { WaterFields } from "./hydrology";
import type { RegionRelief } from "./regionRelief";
import { SceneRenderer } from "./sceneRenderer";
import { defaultSettings, resolveScene, type ResolvedScene } from "./settings";
import type { StarMapLoader } from "./starMap";
import type { TerrainBake } from "./terrainBake";

const SIZE = 256;
const TEXEL_KM = TILE_KM / SIZE;
/** Rise of the made-up land per km. */
const RAMP = 0.02;
const CAMERA: CameraState = { x: 0, z: 0, altitude: 0.004, yaw: 0, pitch: 0, fov: 50, lat: 36.4, lon: -121.9 };

/** Land that rises evenly toward +x from a shore at x = 0. */
function rampFields(seaLevel: number): WaterFields {
  const heights = new Float32Array(SIZE * SIZE * 2);
  for (let index = 0; index < SIZE * SIZE; index++) {
    const texel = index % SIZE;
    const east = (texel < SIZE / 2 ? texel : texel - SIZE) * TEXEL_KM + TEXEL_KM / 2;
    heights[index * 2] = seaLevel + east * RAMP;
    heights[index * 2 + 1] = seaLevel;
  }
  return { heights, flow: new Float32Array((SIZE / 2) ** 2 * 4), coast: new Float32Array(0), minima: new Float32Array(0), peak: 1 };
}

let scene: ResolvedScene;
let fields: WaterFields;
beforeAll(() => {
  scene = resolveScene(defaultSettings("highlands"));
  scene = { ...scene, shading: { ...scene.shading, isOcean: 1 } };
  fields = rampFields(scene.waterLevel);
});

const frameAt = (x: number, z: number, of = scene): Frame => ({ scene: of, camera: { ...CAMERA, x, z }, time: 0 });
const places = Array.from({ length: 60 }, (_, index) => ({ x: 0.1 + (index % 10) * 0.12, z: Math.floor(index / 10) * 0.37 }));

describe("ground of a coast", () => {
  test("stands metres above the heightfield on the cliffs", () => {
    const ground = new CoastGround();
    const rises = places.map(({ x, z }) => ground.heightUnder(frameAt(x, z), scene.waterLevel, fields) - scene.waterLevel - x * RAMP);
    expect(Math.max(...rises)).toBeGreaterThan(0.008);
  });

  test("never lies above an eye that was lifted out of it", () => {
    const ground = new CoastGround();
    for (const { x, z } of places.slice(0, 20)) {
      const eye = scene.waterLevel + x * RAMP + CAMERA.altitude;
      const lifted = eyeOutOfGround(eye, ground.heightUnder(frameAt(x, z), eye, fields));
      expect(lifted).toBeGreaterThan(ground.heightUnder(frameAt(x, z), lifted, fields));
    }
  });

  test("cannot reach an eye high above it", () => {
    expect(new CoastGround().heightUnder(frameAt(0.3, 0), scene.waterLevel + 0.2, fields)).toBeLessThan(-100);
  });

  test("is not looked for on land without a sea", () => {
    const inland = { ...scene, shading: { ...scene.shading, isOcean: 0 } };
    expect(new CoastGround().heightUnder(frameAt(0.3, 0, inland), 0, fields)).toBe(-Infinity);
  });

  test("follows new terrain", () => {
    const ground = new CoastGround();
    const before = ground.heightUnder(frameAt(0.3, 0), 0, fields);
    expect(ground.heightUnder(frameAt(0.3, 0), 0, rampFields(scene.waterLevel + 1))).not.toBe(before);
  });
});

class CoastRenderer extends SceneRenderer<string> {
  readonly capabilities = {} as GpuCapabilities;
  protected readonly terrain = { fields } as TerrainBake;
  protected readonly region = {} as RegionRelief;
  protected readonly starMap = {} as StarMapLoader<string>;
  protected override hasBakedTerrain = true;

  constructor() {
    super({} as EarthDem);
  }

  protected startUpSteps(): readonly (() => boolean)[] {
    return [];
  }

  override surfaceLevelForFrame({ camera }: Frame): number {
    return scene.waterLevel + camera.x * RAMP;
  }
}

describe("camera by a coast", () => {
  const eyeHeight = (frame: Frame) => new CoastRenderer().basis(frame).eye[1];
  const unliftedHeight = ({ camera }: Frame) => scene.waterLevel + camera.x * RAMP + camera.altitude;
  const lifts = (altitude: number) =>
    places.slice(0, 20).map(({ x, z }) => {
      const frame = frameAt(x, z);
      const raised = { ...frame, camera: { ...frame.camera, altitude } };
      return eyeHeight(raised) - unliftedHeight(raised);
    });

  test("rises out of the cliffs", () => {
    expect(Math.max(...lifts(CAMERA.altitude))).toBeGreaterThan(0.001);
  });

  test("stays where it is above them, but for the curve of the Earth", () => {
    expect(Math.max(...lifts(0.1))).toBeLessThanOrEqual(0);
  });
});

describe("eye out of the ground", () => {
  test("does not move in the open", () => {
    expect(eyeOutOfGround(0.0204, 0.02)).toBe(0.0204);
  });

  test("comes up to a walker's height from deep inside", () => {
    expect(eyeOutOfGround(0.01, 0.02)).toBeCloseTo(0.0217, 9);
  });

  test("moves without a jump where the ground starts to touch it", () => {
    const touching = 0.02 + 0.0003;
    expect(eyeOutOfGround(touching - 1e-7, 0.02)).toBeCloseTo(touching, 6);
  });

  test("stays where no ground is near", () => {
    expect(eyeOutOfGround(0.01, -Infinity)).toBe(0.01);
  });
});
