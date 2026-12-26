import { describe, expect, test } from "bun:test";
import { oceanTrains, waveTrains } from "./waterModel";

const BREEZE = 3;
const STORM = 42;
const HEADING = 40;

describe("oceanTrains", () => {
  test("leaves sheltered water to its own wind", () => {
    expect(oceanTrains(BREEZE, HEADING, 0)).toEqual(waveTrains(BREEZE, HEADING));
  });

  test("keeps sheltered water flat without wind", () => {
    expect(oceanTrains(0, HEADING, 0).swell.height).toBe(0);
  });

  test("brings swell to an open coast in a light wind", () => {
    expect(oceanTrains(BREEZE, HEADING, 1).swell.height).toBeGreaterThan(waveTrains(BREEZE, HEADING).swell.height * 5);
  });

  test("hardly changes the waves of a storm", () => {
    const local = waveTrains(STORM, HEADING).swell;
    const { height, wavelength } = oceanTrains(STORM, HEADING, 1).swell;
    expect([height / local.height, wavelength / local.wavelength]).toEqual([expect.closeTo(1, 2), expect.closeTo(1, 2)]);
  });
});
