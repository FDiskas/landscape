import { describe, expect, test } from "bun:test";
import { VrSafety } from "./vrSafety";

const DAY_MS = 24 * 60 * 60 * 1000;

function createNotes() {
  const entries = new Map<string, string>();
  const notes = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => void entries.set(key, value),
    removeItem: (key: string) => void entries.delete(key),
  };
  return () => notes;
}

describe("VrSafety", () => {
  test("allows every level at first", () => {
    expect(new VrSafety(createNotes()).allowedSteps).toBe(Number.POSITIVE_INFINITY);
  });

  test("stops one level earlier after a crash", () => {
    const notes = createNotes();
    new VrSafety(notes).note({ step: 3, percent: 40, inHeadset: false });
    expect(new VrSafety(notes).allowedSteps).toBe(2);
  });

  test("tells what VR was doing when the page crashed", () => {
    const notes = createNotes();
    new VrSafety(notes).note({ step: 2, percent: 70, inHeadset: true });
    expect(new VrSafety(notes).crash).toEqual({ step: 2, percent: 70, inHeadset: true });
  });

  test("still allows the first level after it crashed", () => {
    const notes = createNotes();
    new VrSafety(notes).note({ step: 1, percent: 0, inHeadset: false });
    expect(new VrSafety(notes).allowedSteps).toBe(1);
  });

  test("does not take a normal end for a crash", () => {
    const notes = createNotes();
    const safety = new VrSafety(notes);
    safety.note({ step: 3, percent: 40, inHeadset: false });
    safety.clear();
    expect(new VrSafety(notes).crash).toBeNull();
  });

  test("works without storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    const safety = new VrSafety(blocked);
    safety.note({ step: 1, percent: 0, inHeadset: false });
    expect(safety.allowedSteps).toBe(Number.POSITIVE_INFINITY);
  });

  test("tries every level again after a day", () => {
    const notes = createNotes();
    new VrSafety(notes, () => 0).note({ step: 2, percent: 0, inHeadset: false });
    new VrSafety(notes, () => 0);
    expect(new VrSafety(notes, () => DAY_MS + 1).allowedSteps).toBe(Number.POSITIVE_INFINITY);
  });
});
