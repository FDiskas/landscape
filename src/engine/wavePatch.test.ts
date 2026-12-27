import { describe, expect, test } from "bun:test";
import type { Frame } from "./frame";
import { WaveSchedule } from "./wavePatch";

const SCENE = {} as Frame["scene"];
const COARSE_DETAIL = 0.5;
const FULL_DETAIL = 1;

const frameAt = (x: number, time = 0): Frame => ({ scene: SCENE, time, camera: { x, z: 0, altitude: 0.05, yaw: 0, pitch: 0, fov: 50 } });

describe("WaveSchedule", () => {
  test("follows every step of the camera on a desktop", () => {
    const schedule = new WaveSchedule("desktop");
    schedule.next(frameAt(0), COARSE_DETAIL);
    expect(schedule.next(frameAt(0.012), COARSE_DETAIL).layers).toBe(3);
  });

  test("keeps the drawn cascades and their centre for a short way on a phone", () => {
    const schedule = new WaveSchedule("mobile");
    const drawn = schedule.next(frameAt(0), COARSE_DETAIL);
    expect(schedule.next(frameAt(0.012), COARSE_DETAIL)).toEqual({ centre: drawn.centre, visible: true, layers: 0, shoreLayers: 0, view: null });
  });

  test("draws them again on a phone once the camera is too far away", () => {
    const schedule = new WaveSchedule("mobile");
    schedule.next(frameAt(0), COARSE_DETAIL);
    expect(schedule.next(frameAt(0.06), COARSE_DETAIL).layers).toBe(3);
  });

  test("never lets the finest cascade stay behind", () => {
    const schedule = new WaveSchedule("mobile");
    schedule.next(frameAt(0), FULL_DETAIL);
    expect(schedule.next(frameAt(0.012), FULL_DETAIL).layers).toBe(4);
  });

  test("draws only the seen part while the waves move, and all of it at the first turn after that", () => {
    const schedule = new WaveSchedule("desktop");
    const ahead = { azimuth: 0, opening: 0.7 };
    const turned = { azimuth: 1, opening: 0.7 };
    expect(schedule.next(frameAt(0, 0), FULL_DETAIL, ahead).view).toBeNull();
    expect(schedule.next(frameAt(0, 1), FULL_DETAIL, ahead)).toMatchObject({ layers: 4, view: ahead });
    expect(schedule.next(frameAt(0, 1), FULL_DETAIL, ahead).layers).toBe(0);
    expect(schedule.next(frameAt(0, 1), FULL_DETAIL, turned)).toMatchObject({ layers: 4, view: null });
    expect(schedule.next(frameAt(0, 1), FULL_DETAIL, ahead).layers).toBe(0);
  });

  test("keeps the map of the shore while only the waves move", () => {
    const schedule = new WaveSchedule("desktop");
    expect(schedule.next(frameAt(0, 0), FULL_DETAIL).shoreLayers).toBe(4);
    expect(schedule.next(frameAt(0, 1), FULL_DETAIL)).toMatchObject({ layers: 4, shoreLayers: 0 });
    expect(schedule.next(frameAt(0.012, 1), FULL_DETAIL).shoreLayers).toBe(4);
  });

  test("keeps moving waves on the shore that is drawn for a camera close by", () => {
    const schedule = new WaveSchedule("mobile");
    const drawn = schedule.next(frameAt(0, 0), COARSE_DETAIL);
    expect(schedule.next(frameAt(0.012, 1), COARSE_DETAIL)).toMatchObject({ centre: drawn.centre, layers: 3, shoreLayers: 0 });
  });
});
