import { describe, expect, test } from "bun:test";
import { cameraBasis, type CameraState } from "./camera";
import { coversView, planView, seenRegion, type PlanView } from "./planView";

const WIDE = 16 / 9;
const MAP = { texels: 100, spacingKm: 0.01, marginKm: 0 };
const camera: CameraState = { x: 0, z: 0, altitude: 0.05, yaw: 0.7, pitch: 0, fov: 50 };
const viewOf = (change: Partial<CameraState>) => planView(cameraBasis({ ...camera, ...change }, 0), WIDE);

describe("planView", () => {
  test("opens wider when the camera looks down, and all round from above", () => {
    const level = viewOf({})!;
    expect(viewOf({ pitch: -0.6 })!.opening).toBeGreaterThan(level.opening);
    expect(viewOf({ pitch: -1.4 })).toBeNull();
  });
});

describe("seenRegion", () => {
  test("holds every point of the ground that the view shows", () => {
    for (let azimuth = -3; azimuth < 3; azimuth += 0.37) {
      const view: PlanView = { azimuth, opening: 0.7 };
      const { x, y, width, height } = seenRegion(view, MAP);
      for (const turn of [-0.69, -0.3, 0, 0.4, 0.69]) {
        for (const distance of [5, 25, 49]) {
          const column = 50 + Math.cos(azimuth + turn) * distance;
          const row = 50 + Math.sin(azimuth + turn) * distance;
          expect(column).toBeWithin(x, x + width + 1e-9);
          expect(row).toBeWithin(y, y + height + 1e-9);
        }
      }
    }
  });

  test("leaves out what lies behind the camera", () => {
    expect(seenRegion({ azimuth: 0, opening: 0.7 }, MAP)).toMatchObject({ x: 50, width: 50 });
  });

  test("is the whole map for a view all round", () => {
    expect(seenRegion(null, MAP)).toEqual({ x: 0, y: 0, width: 100, height: 100 });
  });
});

describe("coversView", () => {
  const drawn: PlanView = { azimuth: Math.PI - 0.1, opening: 0.7 };

  test.each<[string, PlanView | null, PlanView | null, boolean]>([
    ["the same view", drawn, drawn, true],
    ["a narrower one across the half turn", drawn, { azimuth: -Math.PI, opening: 0.5 }, true],
    ["one that has turned", drawn, { ...drawn, azimuth: 2 }, false],
    ["a view all round", drawn, null, false],
    ["anything once all is drawn", null, drawn, true],
  ])("%s", (_, before, wanted, expected) => {
    expect(coversView(before, wanted)).toBe(expected);
  });
});
