import { beforeEach, describe, expect, test } from "bun:test";
import type { CameraState } from "../engine/camera";
import { showsPatch, type Frame } from "../engine/frame";
import { defaultSettings, resolveScene, type ResolvedScene } from "../engine/settings";
import { TerrainPatches, type PatchHost, type PatchView } from "./terrainPatches";

const BASE = resolveScene(defaultSettings());
const FRAME_S = 1 / 60;

/** Bakes a patch in a number of steps, on ground whose height depends on the patch. */
class FakeRenderer {
  installed = "";
  steps = 0;
  private baking = "";
  private left = 0;

  constructor(private readonly stepsPerPatch: number) {}

  hasTerrain(scene: ResolvedScene): boolean {
    return scene.terrainKey === this.installed;
  }

  prepare(scene: ResolvedScene): boolean {
    if (this.hasTerrain(scene)) return true;
    if (this.baking !== scene.terrainKey) {
      this.baking = scene.terrainKey;
      this.left = this.stepsPerPatch;
    }
    this.steps += 1;
    this.left -= 1;
    if (this.left > 0) return false;
    this.installed = scene.terrainKey;
    return true;
  }

  surfaceLevelForFrame(frame: Frame): number {
    return showsPatch(frame) ? 1 + 0.5 * (frame.patchShare ?? 1) * (this.installed.length % 3) : 1;
  }
}

function sceneAt({ lat, lon }: CameraState): ResolvedScene {
  const place = `${lat?.toFixed(5)},${lon?.toFixed(5)}`;
  return { ...BASE, terrainKey: place, reliefKey: place, earth: { ...BASE.earth, latDeg: lat ?? 0, lonDeg: lon ?? 0 } };
}

let renderer: FakeRenderer;
let hasRoom: boolean;
let patches: TerrainPatches;
let view: PatchView;

function start(altitude: number, stepsPerPatch = 30): void {
  renderer = new FakeRenderer(stepsPerPatch);
  hasRoom = true;
  const host: PatchHost = { renderer, resolveScene: sceneAt, hasRoom: () => hasRoom };
  patches = new TerrainPatches(host);
  const camera: CameraState = { x: 0, z: 0, altitude, yaw: 0, pitch: -0.3, fov: 50, lat: 46.5, lon: 8 };
  view = { scene: sceneAt(camera), camera };
}

/** Flies north and returns the lowest share of the baked patch seen on the way. */
function fly(kmPerS: number, seconds: number, climbKmPerS = 0): number {
  let lowest = 1;
  for (let t = 0; t < seconds; t += FRAME_S) {
    const { camera } = view;
    const next = { ...camera, z: camera.z + kmPerS * FRAME_S, altitude: camera.altitude + climbKmPerS * FRAME_S };
    view = patches.advance(patches.move(view, next, FRAME_S), FRAME_S);
    lowest = Math.min(lowest, patches.share);
  }
  return lowest;
}

beforeEach(() => start(8));

describe("TerrainPatches", () => {
  test("flies from patch to patch and always shows one", () => {
    renderer.installed = view.scene.terrainKey;
    expect(fly(12, 6)).toBe(1);
    expect(renderer.hasTerrain(view.scene)).toBe(true);
    expect(Math.hypot(view.camera.x, view.camera.z)).toBeLessThan(38);
  });

  test("keeps the height above the sea when it changes patches", () => {
    renderer.installed = view.scene.terrainKey;
    const height = () => renderer.surfaceLevelForFrame({ ...view, time: 0, patchShare: patches.share }) + view.camera.altitude;
    const before = height();
    const first = view.scene.terrainKey;
    fly(12, 3);
    expect(view.scene.terrainKey).not.toBe(first);
    expect(height()).toBeCloseTo(before, 1);
  });

  test("falls back to the map of the region when it outruns the patches, and recovers at rest", () => {
    renderer.installed = view.scene.terrainKey;
    expect(fly(90, 3)).toBe(0);
    expect(patches.isSettling(view)).toBe(true);
    for (let frame = 0; frame < 120; frame++) view = patches.advance(view, FRAME_S);
    expect(patches.share).toBe(1);
    expect(renderer.hasTerrain(view.scene)).toBe(true);
    expect(patches.isSettling(view)).toBe(false);
  });

  test("has the patch ready before a descent can show it", () => {
    start(70);
    expect(fly(2, 4, -13)).toBe(1);
    expect(view.camera.altitude).toBeLessThan(28);
    expect(renderer.hasTerrain(view.scene)).toBe(true);
  });

  test("does no work while the GPU is full", () => {
    renderer.installed = view.scene.terrainKey;
    hasRoom = false;
    fly(12, 2);
    expect(renderer.steps).toBe(0);
  });

  test("a jump waits for its own patch", () => {
    fly(5, 0.1);
    expect(patches.share).toBe(0);
    patches.reset();
    expect(patches.share).toBe(1);
    expect(patches.isSettling(view)).toBe(false);
  });
});
