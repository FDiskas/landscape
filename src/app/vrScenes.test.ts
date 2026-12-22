import { describe, expect, test } from "bun:test";
import { GALLERY } from "./gallery";
import { readViewState, writeViewState, type ViewState } from "./urlState";
import { VR_SCENES, vrSceneUrl } from "./vrScenes";

const { view } = GALLERY[0]!;

describe("vrSceneUrl", () => {
  test("knows every gallery scene, also after a reload from the address bar", () => {
    for (const { view, hash } of VR_SCENES) {
      expect(vrSceneUrl(view)).toEndWith(`/${hash}.vrp`);
      expect(vrSceneUrl(readViewState(writeViewState(view)))).toEndWith(`/${hash}.vrp`);
    }
  });

  test("gives each scene a hash of its own", () => {
    expect(new Set(VR_SCENES.map(({ hash }) => hash)).size).toBe(GALLERY.length);
  });

  test.each<[string, ViewState]>([
    ["the camera turned", { ...view, camera: { ...view.camera, yaw: view.camera.yaw + 0.01 } }],
    ["time went on", { ...view, settings: { ...view.settings, time: view.settings.time + 1 } }],
    ["a setting changed", { ...view, settings: { ...view.settings, haze: view.settings.haze + 0.1 } }],
  ])("has nothing once %s", (_, changed) => {
    expect(vrSceneUrl(changed)).toBeNull();
  });
});
