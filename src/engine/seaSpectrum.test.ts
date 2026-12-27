import { describe, expect, test } from "bun:test";
import { CHOP_WAVES, seaSpectrum, seaUniforms, SWELL_WAVES, WIND_WAVES } from "./seaSpectrum";
import { WAVE_PASS } from "./shaders/trace";
import type { WaterModel } from "./waterModel";

const SEA = {
  wind: 12,
  swell: { direction: 80, wavelength: 120, height: 3, steepness: 0.6, spread: 0.3, group: 0.7 },
  chop: { direction: 40, wavelength: 28, height: 0.8, steepness: 0.5, spread: 0.7, group: 0.5 },
} as WaterModel;
const HERE = [0, 0] as const;

const significantHeight = (waves: readonly { readonly amplitude: number }[]) =>
  4 * Math.sqrt(waves.reduce((sum, { amplitude }) => sum + (amplitude * amplitude) / 2, 0));

describe("seaSpectrum", () => {
  test("gives each train the height that the model asks for", () => {
    const { trains } = seaSpectrum(SEA);
    expect(significantHeight(trains.slice(0, SWELL_WAVES))).toBeCloseTo(SEA.swell.height);
    expect(significantHeight(trains.slice(SWELL_WAVES))).toBeCloseTo(SEA.chop.height);
  });

  test("lists wind waves from long to short, so that a coarse map can stop early", () => {
    const numbers = seaSpectrum(SEA).wind.map(({ kx, kz }) => Math.hypot(kx, kz));
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  });

  test("raises no wind waves in still air", () => {
    expect(significantHeight(seaSpectrum({ ...SEA, wind: 0 }).wind)).toBe(0);
  });
});

describe("seaUniforms", () => {
  test("moves crests along their heading as time passes", () => {
    const [kx, kz, , phase] = seaUniforms(SEA, HERE, 0).seaWaves as number[];
    const later = (seaUniforms(SEA, HERE, 0.1).seaWaves as number[])[3]!;
    const k = Math.hypot(kx!, kz!);
    const wavesPassed = (phase! - later) / k;
    expect(wavesPassed).toBeCloseTo(0.1 * Math.sqrt(9.81 / k));
  });

  test("shows the same sea from a patch that lies elsewhere", () => {
    const eastKm = 0.25;
    const [kx, , , phase] = seaUniforms(SEA, HERE, 7).seaWaves as number[];
    const moved = (seaUniforms(SEA, [eastKm, 0], 7).seaWaves as number[])[3]!;
    expect(Math.cos(moved)).toBeCloseTo(Math.cos(phase! + kx! * eastKm * 1000));
  });

  test("keeps the crests of a sea that is too steep from folding over", () => {
    const steep = { ...SEA, swell: { ...SEA.swell, height: 30, wavelength: 40 } };
    const [pinch] = seaUniforms(steep, HERE, 0).seaPinch as number[];
    expect(pinch).toBeLessThan(0.4);
  });

  test("fills the arrays that the shaders declare", () => {
    expect(WAVE_PASS).toContain(`uniform vec4 seaWaves[${SWELL_WAVES + CHOP_WAVES}]`);
    expect(WAVE_PASS).toContain(`uniform vec4 windWaves[${WIND_WAVES}]`);
    expect(WAVE_PASS).toContain(`SWELL_WAVES=${SWELL_WAVES},SEA_WAVES=${SWELL_WAVES + CHOP_WAVES}`);
  });
});
