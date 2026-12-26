import { describe, expect, test } from "bun:test";
import { sampleSequenceUniforms } from "./frameUniforms";

/** Samples of a finished still picture on a slow device. */
const FEW_SAMPLES = 32;
const samplesOf = (count: number) =>
  Array.from({ length: count }, (_, sample) => sampleSequenceUniforms(sample) as { readonly sequence: number; readonly mirrorSequence: number });

/** The choice that `reflectionTraced` makes for a block of pixels. */
const isFollowed = (mirrorSequence: number, block: number, chance: number) => (block + mirrorSequence) % 1 < chance;

describe("sampleSequenceUniforms", () => {
  test.each([0.1, 0.25, 0.5, 0.9])("follows a reflection with chance %p in that share of the samples, in every block", (chance) => {
    for (let block = 0; block < 1; block += 0.01) {
      const followed = samplesOf(FEW_SAMPLES).filter(({ mirrorSequence }) => isFollowed(mirrorSequence, block, chance)).length;
      expect(Math.abs(followed - chance * FEW_SAMPLES)).toBeLessThan(2);
    }
  });

  test("gives the followed samples every march offset, not a part of them", () => {
    const offsets = samplesOf(256)
      .filter(({ mirrorSequence }) => isFollowed(mirrorSequence, 0.3, 0.25))
      .map(({ sequence }) => sequence)
      .sort((a, b) => a - b);
    const widestGap = Math.max(...offsets.map((offset, index) => offset - (offsets[index - 1] ?? 0)), 1 - offsets.at(-1)!);
    expect(widestGap).toBeLessThan(0.1);
  });
});
