import { describe, expect, test } from "bun:test";
import { LANDSCAPE_IDS, LIGHTING_IDS } from "../engine/catalog";
import { GALLERY } from "./gallery";
import {
  allPreRenderedPreviews,
  customLightingView,
  hashPreviewState,
  isAtFixedLandscapePreset,
  presetMatrixView,
  previewHashForView,
  PREVIEW_RENDERER_VERSION,
} from "./previewKey";

describe("previewKey", () => {
  test("produces deterministic 16-hex hashes that change with scene state", () => {
    const a = hashPreviewState("landscape=alpine&lighting=golden");
    const b = hashPreviewState("landscape=alpine&lighting=golden");
    const c = hashPreviewState("landscape=alpine&lighting=storm");
    expect(a).toMatch(/^[a-f0-9]{16}$/);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  test("covers the exact finite Landscape x Lighting matrix plus all Gallery entries with unique hashes", () => {
    const entries = allPreRenderedPreviews();
    expect(entries.length).toBe(LANDSCAPE_IDS.length * LIGHTING_IDS.length + GALLERY.length);
    const uniqueHashes = new Set(entries.map((e) => e.hash));
    expect(uniqueHashes.size).toBe(entries.length);
  });

  test("gives every picture a file of its own, although presets and gallery scenes share ids", () => {
    const entries = allPreRenderedPreviews();
    expect(new Set(entries.map(({ file }) => file)).size).toBe(entries.length);
  });

  test("recognizes fixed landscape presets and detects when the user travels away", () => {
    const fixed = presetMatrixView("alpine", "golden");
    expect(isAtFixedLandscapePreset(fixed.settings, fixed.camera)).toBe(true);

    const moved = { ...fixed.camera, x: fixed.camera.x + 0.5 };
    expect(isAtFixedLandscapePreset(fixed.settings, moved)).toBe(false);

    const tweakedClouds = { ...fixed.settings, clouds: 0.9 };
    expect(isAtFixedLandscapePreset(tweakedClouds, fixed.camera)).toBe(false);
  });

  test("customLightingView keeps the user camera and place while changing only lighting", () => {
    const base = GALLERY[1]!.view;
    const storm = customLightingView(base.settings, base.camera, "storm", base.camera.lat ?? null);
    const sunset = customLightingView(base.settings, base.camera, "sunset", base.camera.lat ?? null);
    expect(sunset.camera).toEqual(base.camera);
    expect(sunset.settings.clouds).toBe(base.settings.clouds);
    expect(sunset.settings.lighting).toBe("sunset");
    expect(previewHashForView(storm)).not.toBe(previewHashForView(sunset));
    expect(PREVIEW_RENDERER_VERSION.length).toBeGreaterThan(0);
  });
});
