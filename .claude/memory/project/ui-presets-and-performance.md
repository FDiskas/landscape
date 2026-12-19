---
name: ui-presets-and-performance
description: Preset restoration rules (Landscape, Lighting, Gallery) and UI/WebGL responsiveness architecture
keywords: [presets, landscape, lighting, gallery, ui, performance, raf, thumbnails, birds, grade]
source: user request (Dec 2026 UI optimization and preset parameter restoration)
updated: 2026-12-19
---

### Rule / Fact
- **Landscape preset selection** (`withLandscape` + `landscapeCamera` in `App.tsx`) restores: coordinates (`previewCoords.lat`, `previewCoords.lon`), all Camera parameters (`x`, `z`, `altitude`, `yaw`, `pitch`, `fov`), `seed` (`DEFAULT_SEED`), all Terrain parameters (`relief`, `erosion`, `water`, `ripples`), and all Nature parameters (`greenery`, `forest`, `flowers`, `snow`, `crowns`). It preserves Sky and Film parameters.
- **Lighting preset selection** (`withLighting` + `solarAnglesForLocation` in `App.tsx`) restores: all Sky parameters (`lighting`, `bearing`, `elevation`, `cloudType`, `clouds`, `cloudHeight`, `haze`, `fog`, `fogHeight`) and all Film parameters (`exposure`, `contrast`, `saturation`, `warmth`, `bloom`, `grain`, `vignette`). It preserves coordinates, Camera, Landscape, Terrain, and Nature.
- **Gallery selection** (`applyView` -> `controller.setView`) atomically restores every `SceneSettings` field and every `CameraState` field.

### Why
- Previously, Landscape selection kept old coordinates, `seed`, and `crowns`, while Lighting selection only reset 5 of 15 Sky+Film parameters, causing presets to look different from their thumbnails.
- UI lag came from: two continuous 60 fps rAF loops while idle (`ViewportController.tick` calling `JSON.stringify` + `useBirds` calling `clearRect` and `clientWidth`), 243 DEM lookups per slider tick, re-raymarching on Film-only slider drags, eager background thumbnail rendering with full terrain re-bakes between every thumbnail, 24 full-`App` re-renders during refinement, `getBoundingClientRect()` on every `pointermove`, and CSS `backdrop-filter` transitions + `:has(input:active)`.

### How to apply
- Keep `ViewportController` and `useBirds` demand-driven (zero rAF callbacks when idle and paused).
- Keep Film-only changes (`isGradeOnlyChange`) on the fast path that re-runs only `renderer.resolve()` without discarding accumulated samples.
- Keep `EarthLocation` cached by `(lat, lon)` / `seed` in `ViewportController`, and restore live terrain lazily after thumbnails instead of re-baking between thumbnails.
- Keep refinement progress isolated in `RefineStatus` (`useSyncExternalStore`) so sample updates never re-render `App`.
