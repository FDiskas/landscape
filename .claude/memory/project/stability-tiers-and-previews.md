---
name: stability-tiers-and-previews
description: Incremental WebGL startup/bakes, Auto/Low/Medium/High quality governor, bounded-memory 2-pass tiled export, server-cached previews, and mobile fixed-sheet layout
keywords: [stability, adreno, context-lost, quality-tier, auto, governor, incremental-bake, tiled-export, previews, server-cache, mobile-ui]
updated: 2026-12-27
---

### Rule / Fact
- **Incremental bakes & mobile VRAM caps:** `NoiseVolumeBaker` and `TreeVolumeBaker` step across animation frames (24 slices/frame desktop, 8 mobile) instead of synchronous constructor bakes. `HeightfieldBake` steps incrementally (300 passes @ 24/tick desktop, 150 @ 12/tick mobile for identical 28 km watershed reach). Terrain heightmap is `2048` desktop / `1024` mobile; cloud shadow map is `1024` / `512` baked in 128-row strips; `WavePatch` is lazy-allocated (1×1×4 placeholder when orbital, `512` width with 2× spacing on mobile keeping exact world spans, 128-row strips); `TreeGrid` is lazy-allocated (1×1 placeholder on ocean/orbital/zero-forest, 256-row strips); `TerrainBake` deletes its transient RGBA32F `probe` right after `readPixels`.
- **Full disposal & context loss recovery:** `ShaderProgram.dispose()`, `TerrainBake.dispose()`, `NoiseVolumeBaker.dispose()`, `TreeVolumeBaker.dispose()`, `WavePatch.dispose()`, `TreeGrid.dispose()`, `CloudShadowMap.dispose()`, `StarMap.dispose()`, and `LandscapeRenderer.dispose()` free all GPU objects; `ViewportController` binds `pagehide` to `dispose()` and pauses rAF on `document.hidden`. Error classes separate `GpuCapabilityError` (fatal, shows `.poster-fallback` still image) from `GpuContextLostError` and `GpuAllocationError` (recoverable; auto-remounts canvas after 2.5s if browser doesn't fire `webglcontextrestored`).
- **Quality tiers & governor (`src/engine/qualityTier.ts`):** User selects `Auto`, `Low`, `Medium`, or `High` (or `?tier=`). Tiers change DPR cap (`1.0`/`1.5`/`2.0`), pixel budgets, sample counts, and shader step budgets only — never the scene or composition. Switching tiers preserves the frame with no terrain rebake. Mobile starts `Auto` at `Low` and promotes to `Medium` when fast; slow frames, OOM, or context loss step down `Auto` or cap manual `High` with a plain notice. Idle refinement sends one short strip per frame ([[refinement-pacing]]); user input draws the latest camera in the same frame.
- **Server-cached & idle custom previews (`src/app/previewKey.ts`, `src/server/previews.ts`, `scripts/prerender-previews.ts`):** `PREVIEW_RENDERER_VERSION` keys `/api/previews/:version/:hash.jpg` (strict 404 on mismatched versions). The finite presets (6×8 Landscape×Lighting + all Gallery scenes) are pre-rendered into `src/assets/previews/{preset,gallery}/<id>.jpg` via `bun run previews`; `pictures.json` maps each file to its view hash, and the server serves by hash, so an outdated picture gives 404. When the user travels away from a fixed preset, `useThumbnails` renders custom Lighting previews from the current camera/place on idle (visible items first via `IntersectionObserver`, one at a time, cached by versioned hash). Local rendering is fallback-only on image `onError`.
- **Mobile UI & lazy panels:** `AdjustPanel`, `ExportPanel`, and `ShareDialog` are lazy-loaded. Layout of panels on small screens: [[panels-and-modals]].

- **Posters of gallery scenes (`src/app/posters.ts`, `useScenePoster.ts`, `src/server/posters.ts`):** 3440x1440 WebP (q .84, 32 samples) per gallery scene, served by view hash like the previews. It lies over the canvas until `mainRefined`, and goes at the first change of the view once a live frame exists. The field of view is vertical, so `object-fit: cover` puts the one wide picture exactly on a view of any shape up to 21:9; `renderStill` needs `aspect` for that, or it narrows the view to the screen's crop. `/api/posters/opening` leads to the first gallery scene and is asked for by an inline script in `index.html`.

### Why
Synchronous constructor volume bakes, 600-pass synchronous erosion, unstripped wave/cloud-shadow bakes, leaked WebGL resources, and 373 MB 5K full-frame still allocations caused Chrome GPU watchdog crashes (`GL_CONTEXT_LOST_KHR`, `exit_on_context_lost`) on mobile Adreno 840 and main-thread stalls on desktop.

### How to apply
- `PREVIEW_RENDERER_VERSION` is the `version` of `package.json` (user decision, 2026-12-26). Raise it there and re-run `bun run previews` and `bun run vr-scenes` whenever shader appearance or preset defaults change. A version raised for any other reason makes every stored picture outdated too.
- Raise the version **before** making the pictures. Pictures made again under the same version keep their addresses, and browsers keep the old ones for a year (`immutable`).
- Never overload `.gallery-toggle` on non-gallery buttons; `.quality-toggle` is distinct.
- macOS headless Chrome 159 (`--headless=new`) auto-exits with code 0 at ~30.3s even on `about:blank`; keep headless CDP verification phases under ~25s per Chrome instance or use a full browser session for multi-minute 5K exports.

Related: [[export-gpu-memory]], [[renderer-gotchas]], [[ui-presets-and-performance]]
