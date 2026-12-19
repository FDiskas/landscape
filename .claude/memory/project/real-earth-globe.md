---
name: real-earth-globe
description: Bundled offline Earth DEM (earth-dem.bin.gz), real-elevation terrain bake, ENU-to-ECEF spherical globe, and texture-unit bind gotcha
keywords: [earth, dem, globe, orbit, terrarium, natural-earth, rivers, lakes, seed, enu, ecef]
updated: 2026-12-19
---

### Rule / Fact
- Global elevation and inland water live in `src/assets/earth-dem.bin.gz` (`EDEM0001`, 2048×1024 equirectangular, delta-encoded `uint16` elevation `-11000..9000 m` + `uint8` Natural Earth 50m lakes/rivers mask), rebuilt via `scripts/build-earth-dem.ts` and decoded by `src/engine/earthDem.ts`.
- Because 2048×1024 DEM texels span ~10–19.6 km, `TILE_KM = 96` (radius 48 km) bakes sub-DEM alpine relief, gullies, coastal fjord networks, terraced canyon networks, and sand dunes in **world-fixed 3D ECEF coordinates** (`worldTileOrigin(enu, NOISE_TILE_KM)` with `NOISE_TILE_KM = 48`, split in float64 into `worldTileCell` + `worldTileFrac`) and per-texel climate. At `34..45 km` (`LOCAL_PATCH_BLEND_KM..LOCAL_PATCH_LIMIT_KM`), `BAKE_TERRAIN` blends into `globeMacroReliefKm` (shared 3D `noiseTex` alpine peaks at frequencies 26 and 68) matching `globe.ts` with zero height step.
- `LOCAL_RECENTER_RADIUS_KM = 10` (`cameraFlight.ts`) recenters flight while >= 35 km of high-res terrain remains ahead. `ViewportController.applyFlightCamera` preserves exact world altitude (`oldSurface + altitude - newSurface`) and shifts `cloudOffset` by `(clamped.x, clamped.z)` so terrain and clouds stay fixed across recentering.
- `march.ts`, `frame.ts`, `water.ts`, `camera.ts`, and `globe.ts` share `(0, -EARTH_RADIUS, 0)` curvature (`earthDrop(length(p.xz))`). `frame.ts` caps `traceTerrain` at `localCylinderExit(LOCAL_PATCH_LIMIT_KM)` (`45 km`). `intersectGlobe` uses 60 exponential steps below 120 km altitude, and `shadeGlobeHit` blends toward local `snowLine` near ground.
- `src/engine/earthBiome.ts` (`resolveEarthBiome`) drives climate, snow/tree lines, aridity, dunes, `canyonPotential`, and `fjordPotential`; `withLandscape` resets terrain/nature adjustments when switching presets, and each preset defines `previewCoords` in `catalog.ts` for thumbnails.
- `UNIT.earthDem = 10` holds the global `RG32F` texture (`R` = elevation km, `G` = inland water `0..1`). `TerrainBake.height` stays `RG32F` (`R` = eroded height km, `G` = drainage).
- Local water always uses `waterDistance` + `shadeWater`. `settings.ts` sets `waterLevel = baseWaterLevelKm + settings.water * 0.12` (`0` on coasts/fjords, real DEM `lakeElevationKm` on mapped lakes, dry below arid canyons/deserts) and passes `seaLevel` separately for `globe.ts`. Location jumps reset `water: 0` and preserve custom sun angles in the same hemisphere (`adaptSolarForLocation`).
- Above `12 km` altitude, `frame.ts` blends local rendering into `globe.ts` (`renderOrbitalView` at `>= 28 km`, up to `30,000 km`). `airPath` clamps curved-Earth endpoint height `>= 0`.
- `seedToEarthLocation(dem, seed)` maps seeds to land; `frameEarthTarget` frames fjords along the water corridor, canyons from the rim, and mountains from the lowest open DEM valley (`vantageAzimuthRad`). Both `changeSeed` and `jumpToCoords` set explicit `c.lat` and `c.lon`.
- `ViewportController.renderThumbnail` yields to main 3D view refinement and preserves the preview target; `onKeyUp` calls `touch()` only when releasing an active movement key.

### Why
- Bundling an offline gzipped DEM keeps the app zero-network while giving real continents, bathymetry, rivers, lakes, and mountain belts.
- Narrow fjords (Geirangerfjord, Milford Sound) and canyons (Grand Canyon) disappear in 15 km DEM texels unless carved below sub-DEM scale.
- Anchoring procedural terrain or fjord/canyon/basin shapes to patch-local `uv` or `relKm` caused mountains and channels to jump, repeat, or pop on every recenter, throwing the viewer back during forward flight.
- Using `earthDrop(s)` (distance from camera) in `march.ts` while `waterDistance` and `globe.ts` centered curvature at `(0, -EARTH_RADIUS, 0)` created a vertical step at `LOCAL_PATCH_LIMIT_KM`.
- `HeightfieldBake.bake()` calls `createScratch()` (`createTexture2D`), which rebinds the active WebGL texture unit. Binding `UNIT.earthDem` before `createScratch()` silently overwrote `earthDemTex`.
- Unconditional `this.touch()` in `onKeyUp` forced full 3D redraws on every keystroke while typing coordinates or pressing `H`.

### How to apply
- Never anchor procedural terrain, gullies, fjords, canyons, basins, or relief fades to patch-local `uv` or `relKm`; evaluate them in world-fixed 3D ECEF (`worldTileCell + worldTileFrac + worldDeltaTile(relKm)`).
- Always bind `UNIT.earthDem` and `UNIT.noise` in `HeightfieldBake.bake()` **after** `createScratch()`, right before `programs.terrain.use(...)`.
- Never place DEM data in PNG alpha channels (browser premultiplication corrupts RGB); keep `EDEM0001` binary + `DecompressionStream("gzip")`.
- Use `spaceStars(rd)` (omnidirectional) in `globe.ts`, not `starField(rd)` (which masks out `rd.y <= 0`).
- Keep `cloudLayerUniforms` anchored above `Math.max(valleyFloor, earth.elevationKm)` so `cloudHeight = 0` never places clouds on high terrain.

Related: [[shader-source-layout]], [[renderer-gotchas]]
