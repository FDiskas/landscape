---
name: ui-presets-and-performance
description: Preset restoration rules (Landscape, Lighting, Gallery) and UI/WebGL responsiveness architecture
keywords: [presets, landscape, lighting, gallery, ui, performance, raf, thumbnails, birds, grade]
source: user request (Dec 2026 UI optimization and preset parameter restoration)
updated: 2026-12-27
---

### Rule / Fact
- **Landscape preset selection** (`withLandscape` + `landscapeCamera` in `App.tsx`) restores: coordinates (`previewCoords.lat`, `previewCoords.lon`), all Camera parameters (`x`, `z`, `altitude`, `yaw`, `pitch`, `fov`), `seed` (`DEFAULT_SEED`), all Terrain parameters (`relief`, `erosion`, `water`, `ripples`), and all Nature parameters (`greenery`, `forest`, `flowers`, `snow`, `crowns`). It preserves Sky and Film parameters.
- **Lighting preset selection** (`withLighting` + `solarAnglesForLocation` in `App.tsx`) changes light only (`lighting`, `bearing`, `elevation`). It never silently overwrites user `clouds`, `cloudMode`, `cloudStorminess`, `cloudHeight`, `cloudLayers`, `haze`, `fog`, `fogHeight`, or Film (`exposure`, `contrast`, `saturation`, `warmth`, `bloom`, `grain`, `vignette`) settings. `PresetPicker` displays a plain note stating that lighting presets change light only. `settings.exposure` is a relative EV offset added to `rig.exposure` in `resolveScene`.
- **Gallery selection** restores every `SceneSettings` field and every `CameraState` field. Desktops fly there ([[gallery-flight]]); elsewhere `applyView` -> `controller.setView` does it at once.
- **Refining stability** (`viewport.ts`, `landscapeRenderer.ts`): `resize()` and `setPlaying()` no-op when dimensions/state are unchanged; `onStarMapReady()` ignores star-map arrival when the live scene does not use stars (preventing Gallery thumbnail star loads from restarting daytime refinement); `pointerdown` outside controls clears held flight keys so Play/movement never drifts unexpectedly.
- **Shortcut isolation** (`src/app/inputGuards.ts`): `isShortcutBlocked()` checks `closest(...)` on both `event.target` and `document.activeElement` for inputs, `<select>`, `<option>`, `<optgroup>`, ARIA menus/listboxes/sliders, and Space/Enter/Arrow keys on buttons/switches/accordions.
- **Thumbnail caching** (`src/app/useThumbnails.ts`): versioned `localStorage` cache (`landscape-lab-thumbs-v3`) displays real scene thumbnails immediately on reload instead of blank grey tiles.

### Why
- Lighting presets previously overwrote user clouds, fog, cloud height, and exposure, causing unexpected sky resets.
- Opening the Gallery rendered the night/orbit thumbnails, loading the star map and unconditionally resetting `target.samples` on the daytime scene.
- `appearance: base-select` dispatched `keydown` with `<option>` as target, bypassing shallow tag checks and firing the `N` random-location shortcut when selecting `Nimbostratus`.
- UI lag came from: two continuous 60 fps rAF loops while idle (`ViewportController.tick` calling `JSON.stringify` + `useBirds` calling `clearRect` and `clientWidth`), 243 DEM lookups per slider tick, re-raymarching on Film-only slider drags, eager background thumbnail rendering with full terrain re-bakes between every thumbnail, 24 full-`App` re-renders during refinement, `getBoundingClientRect()` on every `pointermove`, and CSS `backdrop-filter` transitions + `:has(input:active)`.

### How to apply
- Keep `ViewportController` and `useBirds` demand-driven (zero rAF callbacks when idle and paused).
- Keep Film-only changes (`isGradeOnlyChange`) on the fast path that re-runs only `renderer.resolve()` without discarding accumulated samples.
- Keep `EarthLocation` cached by `(lat, lon)` / `seed` in `ViewportController`, and restore live terrain lazily after thumbnails instead of re-baking between thumbnails.
- Keep refinement progress isolated in `RefineStatus` (`useSyncExternalStore`) so sample updates never re-render `App`.
