import { describe, expect, test } from "bun:test";
import { resolveCloudSystem, singleGenusLayers, type CloudGenusId } from "./cloudLayers";
import { LightningStorm, strikeBrightness, type LightningView } from "./lightning";
import { defaultSettings, resolveScene, type ResolvedScene } from "./settings";

const LONGEST_PAUSE_SECONDS = 14;
const FLAT_LAND: LightningView = { eye: [0, 0.1, 0], forward: [0, 0, 1], groundHeight: () => 0 };

function sceneWith(genus: CloudGenusId): ResolvedScene {
  const cloudSystem = resolveCloudSystem({ layers: singleGenusLayers(genus), globalClouds: 1, cloudHeightMeters: 2000 });
  return { ...resolveScene(defaultSettings()), cloudSystem };
}

function firstStrike(view: LightningView) {
  const storm = new LightningStorm(() => 0.5);
  const scene = sceneWith("cumulonimbus");
  storm.flashAt(0, scene, view);
  return storm.flashAt(LONGEST_PAUSE_SECONDS, scene, view);
}

describe("strikeBrightness", () => {
  test("is dark before and after the strike", () => {
    expect([strikeBrightness(-0.01), strikeBrightness(0.61)]).toEqual([0, 0]);
  });

  test("starts at full light", () => {
    expect(strikeBrightness(0)).toBeCloseTo(1, 1);
  });

  test("pulses a second time", () => {
    expect(strikeBrightness(0.2)).toBeGreaterThan(strikeBrightness(0.14));
  });
});

describe("LightningStorm", () => {
  test("strikes from the storm cloud down to the ground", () => {
    const flash = firstStrike(FLAT_LAND);
    expect(flash!.top[1]).toBeGreaterThan(flash!.foot[1]);
  });

  test("shows the whole channel over flat land", () => {
    expect(firstStrike(FLAT_LAND)!.inSight).toBeGreaterThan(0.9);
  });

  test("hides the channel behind a mountain", () => {
    const behindMountain = { ...FLAT_LAND, groundHeight: (_x: number, z: number) => (z > 1 && z < 3 ? 3 : 0) };
    expect(firstStrike(behindMountain)!.inSight).toBe(0);
  });

  test("goes dark between two strikes", () => {
    const storm = new LightningStorm(() => 0.5);
    const scene = sceneWith("cumulonimbus");
    storm.flashAt(0, scene, FLAT_LAND);
    storm.flashAt(LONGEST_PAUSE_SECONDS, scene, FLAT_LAND);
    expect(storm.flashAt(LONGEST_PAUSE_SECONDS + 1, scene, FLAT_LAND)).toBeNull();
  });

  test("never strikes without a storm cloud", () => {
    const storm = new LightningStorm();
    storm.flashAt(0, sceneWith("cumulus"), FLAT_LAND);
    expect(storm.secondsToNext(LONGEST_PAUSE_SECONDS)).toBeNull();
  });
});
