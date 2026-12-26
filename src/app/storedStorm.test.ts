import { describe, expect, test } from "bun:test";
import { GALLERY } from "./gallery";
import { stormOfStoredView } from "./storedStorm";
import { readViewState, writeViewState } from "./urlState";

function isStormy(id: string): boolean {
  const { view } = GALLERY.find((item) => item.id === id)!;
  const storm = stormOfStoredView(readViewState(writeViewState(view)));
  storm.flashAt(0, [0, 0, 1]);
  return storm.isBrewing(0);
}

describe("stormOfStoredView", () => {
  test.each(["storm-fjord", "storm-sea"])("gives the link to %s lightning", (id) => {
    expect(isStormy(id)).toBe(true);
  });

  test.each(["dolomites-sunset", "moraine-lake", "wadi-rum", "hoh-rainforest", "big-sur"])("keeps the link to %s calm", (id) => {
    expect(isStormy(id)).toBe(false);
  });
});
