import { describe, expect, test } from "bun:test";
import { GALLERY } from "./gallery";
import { POSTERS, posterUrl } from "./posters";
import { readViewState, writeViewState } from "./urlState";

describe("posterUrl", () => {
  test("knows every gallery scene, also after a reload from the address bar", () => {
    for (const { view, hash } of POSTERS) {
      expect(posterUrl(view)).toEndWith(`/${hash}.webp`);
      expect(posterUrl(readViewState(writeViewState(view)))).toEndWith(`/${hash}.webp`);
    }
  });

  test("has nothing once the camera has turned", () => {
    const { settings, camera } = GALLERY[0]!.view;
    expect(posterUrl({ settings, camera: { ...camera, yaw: camera.yaw + 0.01 } })).toBeNull();
  });
});
