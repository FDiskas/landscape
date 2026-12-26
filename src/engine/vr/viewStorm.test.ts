import { describe, expect, test } from "bun:test";
import { resolveCloudSystem, singleGenusLayers, type CloudGenusId } from "../cloudLayers";
import { defaultSettings, resolveScene, type ResolvedScene } from "../settings";
import { ViewStorm } from "./viewStorm";

const LONGEST_PAUSE_SECONDS = 14;
const ALTITUDE_KM = 0.1;

function sceneWith(genus: CloudGenusId): ResolvedScene {
  const cloudSystem = resolveCloudSystem({ layers: singleGenusLayers(genus), globalClouds: 1, cloudHeightMeters: 2000 });
  return { ...resolveScene(defaultSettings()), cloudSystem };
}

function firstStrike(altitude = ALTITUDE_KM) {
  const storm = new ViewStorm(sceneWith("cumulonimbus"), { altitude }, () => 0.5);
  storm.flashAt(0, [0, 0, 1]);
  return storm.flashAt(LONGEST_PAUSE_SECONDS, [0, 0, 1])!;
}

describe("ViewStorm", () => {
  test("starts the bolt over the eye of a person on the ground", () => {
    expect(firstStrike().top[1]).toBeGreaterThan(1);
  });

  test("ends the bolt under the ground, where the picture hides it", () => {
    expect(firstStrike().foot[1]).toBeLessThan(-ALTITUDE_KM);
  });

  test("starts the bolt under the eye of a person above the clouds", () => {
    expect(firstStrike(12).top[1]).toBeLessThan(0);
  });

  test("strikes ahead of the person", () => {
    expect(firstStrike().top[2]).toBeGreaterThan(0);
  });

  test("rests between two strikes", () => {
    const storm = new ViewStorm(sceneWith("cumulonimbus"), { altitude: ALTITUDE_KM });
    expect(storm.flashAt(0, [0, 0, 1])).toBeNull();
  });

  test("announces the strikes of a storm", () => {
    const storm = new ViewStorm(sceneWith("cumulonimbus"), { altitude: ALTITUDE_KM });
    storm.flashAt(0, [0, 0, 1]);
    expect(storm.isBrewing(0)).toBe(true);
  });

  test("announces nothing in a fair sky", () => {
    const storm = new ViewStorm(sceneWith("cumulus"), { altitude: ALTITUDE_KM });
    storm.flashAt(0, [0, 0, 1]);
    expect(storm.isBrewing(0)).toBe(false);
  });
});
