import { describe, expect, test } from "bun:test";
import { DEFAULT_DEPTH_SETTINGS, MOST_EYE_DISTANCE } from "../engine/vr/depthScale";
import { readDepthPreference, writeDepthPreference } from "./depthPreference";

function createNotes(stored: string | null = null) {
  let entry = stored;
  const notes = {
    getItem: () => entry,
    setItem: (_: string, value: string) => void (entry = value),
    removeItem: () => void (entry = null),
  };
  return () => notes;
}

describe("depth preference", () => {
  test("starts with the usual values", () => {
    expect(readDepthPreference(createNotes())).toEqual(DEFAULT_DEPTH_SETTINGS);
  });

  test("comes back on the next visit", () => {
    const notes = createNotes();
    writeDepthPreference(notes, { depth: 0.2, eyeDistance: 4 });
    expect(readDepthPreference(notes)).toEqual({ depth: 0.2, eyeDistance: 4 });
  });

  test("brings stored values back into range", () => {
    expect(readDepthPreference(createNotes('{"depth":-3,"eyeDistance":900}'))).toEqual({ depth: 0, eyeDistance: MOST_EYE_DISTANCE });
  });

  test.each(["not json", "null", '{"depth":"deep"}'])("takes the usual values instead of %p", (stored) => {
    expect(readDepthPreference(createNotes(stored))).toEqual(DEFAULT_DEPTH_SETTINGS);
  });

  test("works without storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    expect(readDepthPreference(blocked)).toEqual(DEFAULT_DEPTH_SETTINGS);
  });
});
