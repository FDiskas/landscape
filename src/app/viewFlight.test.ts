import { beforeEach, describe, expect, test } from "bun:test";
import type { CameraState } from "../engine/camera";
import { DEFAULT_EARTH_LOCATION, resolveScene, type ResolvedScene } from "../engine/settings";
import { GALLERY } from "./gallery";
import type { ViewState } from "./urlState";
import { isWorthFlying, ViewFlight, type FlightMoment } from "./viewFlight";

const STEP_S = 1 / 30;
const BAKE_STEPS = 20;
const GROUND_KM = 1;
/** Below this altitude the baked land shows. */
const PATCH_ALTITUDE_KM = 28;

const viewOf = (id: string): ViewState => GALLERY.find((item) => item.id === id)!.view;
const FJORD = viewOf("storm-fjord");
const DOLOMITES = viewOf("dolomites-sunset");

class FakeRenderer {
  installed = "";
  private steps = 0;
  isStuck = false;

  hasTerrain = (scene: ResolvedScene) => scene.terrainKey === this.installed;

  prepare = (scene: ResolvedScene): boolean => {
    this.steps += 1;
    if (this.isStuck || this.steps < BAKE_STEPS) return false;
    this.installed = scene.terrainKey;
    return true;
  };

  surfaceLevelForFrame = () => GROUND_KM;
}

/** Largest difference (km, radians or degrees) between two cameras, whichever way round their headings are counted. */
function largestDifference(a: CameraState, b: CameraState): number {
  const turn = Math.atan2(Math.sin(a.yaw - b.yaw), Math.cos(a.yaw - b.yaw));
  const keys = ["x", "z", "altitude", "pitch", "fov", "lat", "lon"] as const;
  return Math.max(Math.abs(turn), ...keys.map((key) => Math.abs(a[key]! - b[key]!)));
}

const sceneOf = ({ settings, camera }: ViewState): ResolvedScene =>
  resolveScene(settings, { ...DEFAULT_EARTH_LOCATION, latDeg: camera.lat!, lonDeg: camera.lon! });

describe("flight to another view", () => {
  let renderer: FakeRenderer;

  beforeEach(() => {
    renderer = new FakeRenderer();
    renderer.installed = sceneOf(FJORD).terrainKey;
  });

  function takeOff(from = FJORD, to = DOLOMITES): ViewFlight {
    return new ViewFlight({ renderer, resolveScene: sceneOf, hasRoom: () => true }, { ...from, scene: sceneOf(from), time: from.settings.time }, to);
  }

  function flyAll(flight: ViewFlight): (FlightMoment & { readonly hasLand: boolean })[] {
    const moments = [];
    for (let moment = flight.advance(0); ; moment = flight.advance(STEP_S)) {
      moments.push({ ...moment, hasLand: renderer.hasTerrain(moment.scene) });
      if (moment.isOver) return moments;
    }
  }

  test("starts exactly at the first view", () => {
    expect(largestDifference(takeOff().advance(0).camera, FJORD.camera)).toBeLessThan(1e-5);
  });

  test("ends exactly at the last view", () => {
    expect(largestDifference(flyAll(takeOff()).at(-1)!.camera, DOLOMITES.camera)).toBeLessThan(1e-5);
  });

  test("ends with the land of the last view", () => {
    expect(flyAll(takeOff()).at(-1)!.scene.terrainKey).toBe(sceneOf(DOLOMITES).terrainKey);
  });

  test("ends at the clock time of the last view", () => {
    expect(flyAll(takeOff()).at(-1)!.time).toBeCloseTo(DOLOMITES.settings.time);
  });

  test("takes less than a minute between any two scenes", () => {
    const longest = Math.max(...GALLERY.flatMap((from) => GALLERY.filter((to) => to !== from).map((to) => {
      const flight = takeOff(from.view, to.view);
      let seconds = 0;
      while (!flight.advance(1).isOver) seconds += 1;
      return seconds;
    })));
    expect(longest).toBeLessThan(59);
  });

  test("shows baked land only where it is there", () => {
    const low = flyAll(takeOff()).filter(({ camera, patchShare }) => camera.altitude < PATCH_ALTITUDE_KM && patchShare > 0);
    expect(low.every(({ hasLand }) => hasLand)).toBe(true);
  });

  test("changes the land once", () => {
    const moments = flyAll(takeOff());
    expect(moments.slice(1).filter(({ cut }, index) => cut !== moments[index]!.cut)).toHaveLength(1);
  });

  test("is over within a minute even if the land never comes", () => {
    renderer.isStuck = true;
    expect(flyAll(takeOff()).length * STEP_S).toBeLessThan(60);
  });

  test("never shows the last view's land before it is baked", () => {
    renderer.isStuck = true;
    const low = flyAll(takeOff()).filter(({ camera, cut }) => cut === 1 && camera.altitude < PATCH_ALTITUDE_KM);
    expect(low).toHaveLength(0);
  });

  test("follows settings that change on the way", () => {
    const flight = takeOff();
    flight.advance(1);
    flight.changeSettings({ ...DOLOMITES.settings, relief: 0.5 });
    expect(flight.destination.settings.relief).toBe(0.5);
  });
});

test("a view of the same place is not worth a flight", () => {
  expect(isWorthFlying({ latDeg: 47, lonDeg: 8 }, { latDeg: 47.001, lonDeg: 8 })).toBe(false);
});
