import { describe, expect, test } from "bun:test";
import type { Frame } from "./frame";
import { WaveSchedule } from "./wavePatch";

const SCENE = {} as Frame["scene"];
const COARSE_DETAIL = 0.5;
const FULL_DETAIL = 1;

const frameAt = (x: number): Frame => ({ scene: SCENE, time: 0, camera: { x, z: 0, altitude: 0.05, yaw: 0, pitch: 0, fov: 50 } });

describe("WaveSchedule", () => {
  test("follows every step of the camera on a desktop", () => {
    const schedule = new WaveSchedule("desktop");
    schedule.next(frameAt(0), COARSE_DETAIL);
    expect(schedule.next(frameAt(0.012), COARSE_DETAIL).layers).toBe(3);
  });

  test("keeps the drawn cascades and their centre for a short way on a phone", () => {
    const schedule = new WaveSchedule("mobile");
    const drawn = schedule.next(frameAt(0), COARSE_DETAIL);
    expect(schedule.next(frameAt(0.012), COARSE_DETAIL)).toEqual({ centre: drawn.centre, visible: true, layers: 0 });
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
});
