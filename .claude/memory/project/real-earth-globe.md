---
name: real-earth-globe
description: Bundled offline Earth DEM (earth-dem.bin.gz), real-elevation terrain bake, ENU-to-ECEF spherical globe, and texture-unit bind gotcha
keywords: [earth, dem, globe, orbit, terrarium, natural-earth, rivers, lakes, seed, enu, ecef]
updated: 2026-12-19
---

### Rule / Fact
- Global elevation and inland water live in `src/assets/earth-dem.bin.gz` (`EDEM0001`, 2048×1024 equirectangular, delta-encoded `uint16` elevation `-11000..9000 m` + `uint8` Natural Earth 50m lakes/rivers mask), rebuilt via `scripts/build-earth-dem.ts` and decoded by `src/engine/earthDem.ts`.
- Because 2048×1024 DEM texels span ~10–19.6 km (only ~2.5×2.5 texels across the 48 km patch), `BAKE_TERRAIN` synthesizes sub-DEM alpine peak relief, glacial U-shaped coastal fjord inlets + sheer walls (`fjordPotential`), stepped arid canyon gorges (`canyonPotential`), Namib/Sahara star dunes (`duneStrength`), and preset valley lake/island basins while fading cleanly into the global sphere at `radialFade`.
- `src/engine/earthBiome.ts` (`resolveEarthBiome`) drives climate, snow/tree lines, aridity, dunes, `canyonPotential`, and `fjordPotential`; `withLandscape` resets terrain/nature adjustments when switching presets, and each preset defines `previewCoords` in `catalog.ts` for thumbnails.
- `UNIT.earthDem = 10` holds the global `RG32F` texture (`R` = elevation km, `G` = inland water `0..1`). `TerrainBake.height` stays `RG32F` (`R` = eroded height km, `G` = drainage).
- Local water always uses `waterDistance` + `shadeWater`. `settings.ts` sets `waterLevel = baseWaterLevelKm + settings.water * 0.12` (`0` on coasts/fjords, real DEM `lakeElevationKm` on mapped lakes, dry below arid canyons/deserts) and passes `seaLevel` separately for `globe.ts`. Location jumps reset `water: 0` and preserve custom sun angles in the same hemisphere (`adaptSolarForLocation`).
- Above `12 km` altitude, `frame.ts` blends local rendering into `globe.ts` (`renderOrbitalView` at `>= 28 km`, up to `30,000 km`). `airPath` clamps curved-Earth endpoint height `>= 0`.
- `seedToEarthLocation(dem, seed)` maps seeds to land; `frameEarthTarget` frames fjords along the water corridor, canyons from the rim, and mountains from the lowest open DEM valley (`vantageAzimuthRad`). Both `changeSeed` and `jumpToCoords` set explicit `c.lat` and `c.lon`.
- `ViewportController.renderThumbnail` yields to main 3D view refinement and preserves the preview target; `onKeyUp` calls `touch()` only when releasing an active movement key.

### Why
- Bundling an offline gzipped DEM keeps the app zero-network while giving real continents, bathymetry, rivers, lakes, and mountain belts.
- Narrow fjords (Geirangerfjord, Milford Sound) and canyons (Grand Canyon) disappear in 15 km DEM texels unless carved below sub-DEM scale.
- `HeightfieldBake.bake()` calls `createScratch()` (`createTexture2D`), which rebinds the active WebGL texture unit. Binding `UNIT.earthDem` before `createScratch()` silently overwrote `earthDemTex`.
- Unconditional `this.touch()` in `onKeyUp` forced full 3D redraws on every keystroke while typing coordinates or pressing `H`.

### How to apply
- Always bind `UNIT.earthDem` in `HeightfieldBake.bake()` **after** `createScratch()`, right before `programs.terrain.use(...)`.
- Never place DEM data in PNG alpha channels (browser premultiplication corrupts RGB); keep `EDEM0001` binary + `DecompressionStream("gzip")`.
- Use `spaceStars(rd)` (omnidirectional) in `globe.ts`, not `starField(rd)` (which masks out `rd.y <= 0`).
- Keep `cloudLayerUniforms` anchored above `Math.max(valleyFloor, earth.elevationKm)` so `cloudHeight = 0` never places clouds on high terrain.

Related: [[shader-source-layout]], [[renderer-gotchas]]
