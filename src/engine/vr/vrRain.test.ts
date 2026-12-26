import { describe, expect, test } from "bun:test";
import { dropsFor } from "./vrRain";

describe("dropsFor", () => {
  test.each([0, 0.04])("draws nothing when rain takes %p of the sky overhead", (share) => {
    expect(dropsFor(share)).toBe(0);
  });

  test("draws more drops in heavier rain", () => {
    expect(dropsFor(0.4)).toBeGreaterThan(dropsFor(0.2));
  });

  test("never draws more than in a downpour", () => {
    expect(dropsFor(1)).toBe(dropsFor(0.5));
  });
});
