import { beforeEach, describe, expect, test } from "bun:test";
import { cameraBasis, type CameraState } from "./camera";
import type { Frame } from "./frame";
import { LandFade, type LandShown } from "./landFade";
import type { ResolvedScene } from "./settings";

const CAMERA: CameraState = { x: 0, z: 0, altitude: 1, yaw: 0, pitch: 0, fov: 50, lat: 47, lon: 8 };
const OLD: LandShown = { patch: "old", region: null };
const NEW: LandShown = { patch: "new", region: null };
const FRAME_MS = 16;

describe("fade between two lands", () => {
  let fade: LandFade;
  let now: number;

  beforeEach(() => {
    fade = new LandFade();
    now = 0;
  });

  function draw(land: LandShown, { camera = CAMERA, cut = 0, afterMs = FRAME_MS }: { camera?: CameraState; cut?: number; afterMs?: number } = {}): number | null {
    now += afterMs;
    const frame: Frame = { scene: {} as ResolvedScene, camera, time: 0, cut };
    return fade.next({ frame, basis: cameraBasis(camera, 0), land, at: now });
  }

  test("does not start while the land stays", () => {
    draw(OLD);
    expect(draw(OLD)).toBeNull();
  });

  test("starts gently when a new patch takes the place of the old one", () => {
    draw(OLD);
    expect(draw(NEW)).toBeLessThan(0.01);
  });

  test("starts when the whole scene changes at once", () => {
    draw(OLD);
    expect(draw(OLD, { cut: 1 })).not.toBeNull();
  });

  test("starts when the map of the region is ready", () => {
    draw({ patch: null, region: "none" });
    expect(draw({ patch: null, region: "map" })).not.toBeNull();
  });

  test("does not start when a patch appears where none was", () => {
    draw({ patch: null, region: null });
    expect(draw(NEW)).toBeNull();
  });

  test("leaves almost nothing of the old land at its end", () => {
    draw(OLD);
    let left = 1;
    for (let share = draw(NEW); share !== null; share = draw(NEW)) left *= 1 - share;
    expect(left).toBeLessThan(0.02);
  });

  test("goes on when more land changes meanwhile", () => {
    draw(OLD);
    draw(NEW);
    for (let index = 0; index < 60; index++) draw(NEW);
    expect(draw({ patch: "newest", region: null })).toBeGreaterThan(0);
  });

  test("does not start when the view has jumped", () => {
    draw(OLD);
    expect(draw(NEW, { camera: { ...CAMERA, x: 5 } })).toBeNull();
  });

  test("does not start after a long pause", () => {
    draw(OLD);
    expect(draw(NEW, { afterMs: 2_000 })).toBeNull();
  });

  test("ends when it is reset", () => {
    draw(OLD);
    draw(NEW);
    fade.reset();
    expect(fade.isFading(now)).toBe(false);
  });
});
