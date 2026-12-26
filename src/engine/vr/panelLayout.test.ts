import { describe, expect, test } from "bun:test";
import { PanelLayout } from "./panelLayout";

describe("PanelLayout", () => {
  test.each([0, 1, 4, 5, 8, 9])("reaches every one of %d scenes", (count) => {
    const layout = new PanelLayout(count);
    const reached = layout.tiles.map(({ left, top }) => layout.targetAt({ x: left + 1, y: top + 1 }));
    expect(reached).toEqual(Array.from({ length: count }, (_, index) => ({ kind: "scene", index })));
  });

  test("grows by a row with the fifth scene", () => {
    expect(new PanelLayout(5).height).toBeGreaterThan(new PanelLayout(4).height);
  });

  test("reaches the exit button at its corner", () => {
    const layout = new PanelLayout(7);
    const { left, top } = layout.exitButton;
    expect(layout.targetAt({ x: left, y: top })).toEqual({ kind: "exit" });
  });

  test("takes the slider that lies closer where both columns meet", () => {
    const layout = new PanelLayout(7);
    const { left, y } = layout.tracks.eyeDistance;
    expect(layout.targetAt({ x: left - 1, y })).toEqual({ kind: "slider", id: "eyeDistance" });
  });

  test("has nothing just outside its edge", () => {
    const layout = new PanelLayout(7);
    expect(layout.targetAt({ x: layout.width + 1, y: 10 })).toEqual({ kind: "outside" });
  });
});
