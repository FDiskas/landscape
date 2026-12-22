import { describe, expect, test } from "bun:test";
import { describeVrStatus, secondsLeft, VrStatusStore, type VrStatus } from "./vrStatus";

const WORKING: VrStatus = { phase: "working", step: 1, steps: 3, percent: 40, secondsLeft: 20, canEnter: false };

describe("VrStatusStore", () => {
  test("tells listeners only about changes", () => {
    const store = new VrStatusStore();
    let changes = 0;
    store.subscribe(() => changes++);
    store.show(WORKING);
    store.show({ ...WORKING });
    store.show({ ...WORKING, percent: 41 });
    expect(changes).toBe(2);
  });
});

describe("secondsLeft", () => {
  test("follows from the time a share of the work took", () => {
    expect(secondsLeft(10_000, 0.25)).toBe(30);
  });

  test("does not guess at the start", () => {
    expect(secondsLeft(500, 0.01)).toBeNull();
  });
});

describe("describeVrStatus", () => {
  test("says how much is done and how much is left", () => {
    expect(describeVrStatus(WORKING)).toBe("Preparing VR: step 1 of 3, 40%, about 20 s left.");
  });

  test("says that VR can open while a sharper picture is prepared", () => {
    expect(describeVrStatus({ ...WORKING, step: 2, canEnter: true })).toStartWith("VR is ready.");
  });

  test("gives long times in minutes", () => {
    expect(describeVrStatus({ ...WORKING, secondsLeft: 240 })).toContain("about 4 min left");
  });
});
