import { describe, expect, test } from "bun:test";
import { describeTimeLeft } from "./timeLeft";

describe("describeTimeLeft", () => {
  test("says nothing before any progress", () => {
    expect(describeTimeLeft(0, 10_000)).toBeNull();
  });

  test("says nothing in the first moments", () => {
    expect(describeTimeLeft(0.5, 1999)).toBeNull();
  });

  test("says nothing once the work is done", () => {
    expect(describeTimeLeft(1, 10_000)).toBeNull();
  });

  test("rounds the seconds up to a step of five", () => {
    expect(describeTimeLeft(0.4, 10_000)).toBe("about 15 s left");
    expect(describeTimeLeft(0.4, 11_000)).toBe("about 20 s left");
  });

  test("does not count the last seconds", () => {
    expect(describeTimeLeft(0.5, 5000)).toBe("a few seconds left");
  });

  test("changes to minutes from a minute and a half", () => {
    expect(describeTimeLeft(0.5, 89_000)).toBe("about 90 s left");
    expect(describeTimeLeft(0.5, 90_000)).toBe("about 2 min left");
  });
});
