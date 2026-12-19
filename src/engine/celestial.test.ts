import { describe, expect, test } from "bun:test";
import type { Vec3 } from "./catalog";
import { celestialFrameForSky, localDirToCelestial } from "./celestial";
import { sunDirection } from "./settings";

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

describe("celestialFrameForSky", () => {
  test("produces a right-handed orthonormal basis across hemispheres and poles", () => {
    for (const latDeg of [-90, -45, 0, 46.58, 90]) {
      const frame = celestialFrameForSky({
        latDeg,
        emitterDir: sunDirection(150, 18),
        isMoonlight: true,
      });
      expect(dot(frame.east, frame.east)).toBeCloseTo(1, 6);
      expect(dot(frame.up, frame.up)).toBeCloseTo(1, 6);
      expect(dot(frame.north, frame.north)).toBeCloseTo(1, 6);
      expect(dot(frame.east, frame.up)).toBeCloseTo(0, 6);
      expect(dot(frame.east, frame.north)).toBeCloseTo(0, 6);
      expect(dot(frame.up, frame.north)).toBeCloseTo(0, 6);
      expect(dot(cross(frame.east, frame.up), frame.north)).toBeCloseTo(1, 6);
    }
  });

  test("places the North Celestial Pole at zenith at the North Pole", () => {
    const frame = celestialFrameForSky({
      latDeg: 90,
      emitterDir: sunDirection(120, 15),
      isMoonlight: true,
    });
    const zenith = localDirToCelestial(frame, [0, 1, 0]);
    expect(zenith[1]).toBeCloseTo(1, 6);
  });

  test("places the South Celestial Pole at zenith at the South Pole", () => {
    const frame = celestialFrameForSky({
      latDeg: -90,
      emitterDir: sunDirection(40, 15),
      isMoonlight: true,
    });
    const zenith = localDirToCelestial(frame, [0, 1, 0]);
    expect(zenith[1]).toBeCloseTo(-1, 6);
  });

  test("places both celestial poles on the North and South horizons at the Equator", () => {
    const frame = celestialFrameForSky({
      latDeg: 0,
      emitterDir: sunDirection(180, 20),
      isMoonlight: true,
    });
    const northHorizon = localDirToCelestial(frame, [0, 0, 1]);
    const southHorizon = localDirToCelestial(frame, [0, 0, -1]);
    expect(northHorizon[1]).toBeCloseTo(1, 6);
    expect(southHorizon[1]).toBeCloseTo(-1, 6);
  });

  test("elevates the South Celestial Pole above the South horizon in the Southern Hemisphere", () => {
    const latDeg = -45;
    const frame = celestialFrameForSky({
      latDeg,
      emitterDir: sunDirection(30, 18),
      isMoonlight: true,
    });
    const southAt45 = localDirToCelestial(frame, [0, Math.SQRT1_2, -Math.SQRT1_2]);
    expect(southAt45[1]).toBeCloseTo(-1, 6);
  });

  test("treats Moonlight as a Full Moon opposite the Sun so evening Alps match summer declination", () => {
    const frame = celestialFrameForSky({
      latDeg: 46.58,
      emitterDir: sunDirection(150, 18),
      isMoonlight: true,
    });
    const decDeg = (frame.solarDeclinationRad * 180) / Math.PI;
    expect(decDeg).toBeGreaterThan(15);
    expect(decDeg).toBeLessThan(23.5);
  });

  test("rotates the celestial sphere when emitter bearing advances in time", () => {
    const early = celestialFrameForSky({
      latDeg: 46.58,
      emitterDir: sunDirection(150, 18),
      isMoonlight: true,
    });
    const late = celestialFrameForSky({
      latDeg: 46.58,
      emitterDir: sunDirection(215, 18),
      isMoonlight: true,
    });
    expect(Math.abs(late.localSiderealRad - early.localSiderealRad)).toBeGreaterThan(0.5);
  });
});
