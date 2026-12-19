---
name: real-earth-globe
description: Bundled offline Earth DEM (earth-dem.bin.gz), real-elevation terrain bake, ENU-to-ECEF spherical globe, and texture-unit bind gotcha
keywords: [earth, dem, globe, orbit, terrarium, natural-earth, rivers, lakes, seed, enu, ecef]
updated: 2026-12-19
---

### Rule / Fact
- Global elevation and inland water live in `src/assets/earth-dem.bin.gz` (`EDEM0001`, 2048×1024 equirectangular, delta-encoded `uint16` elevation `-11000..9000 m` + `uint8` Natural Earth 50m lakes/rivers mask), rebuilt via `scripts/build-earth-dem.ts` and decoded by `src/engine/earthDem.ts`.
- `src/engine/earthBiome.ts` (`resolveEarthBiome`) drives Real Earth aridity, dunes, canyon terracing, coastal fjord potential, snow line, tree line, vegetation, and sand/rock tints from coordinates and elevation rather than letting the landscape preset dominate.
- `UNIT.earthDem = 10` holds the global `RG32F` texture (`R` = elevation km, `G` = inland water `0..1`). `TerrainBake.height` stays `RG32F` (`R` = eroded height km, `G` = drainage), identical to procedural mode.
- Local water always uses Landscape Lab's single `waterDistance` + `shadeWater` shader — never a separate terrain-painted water path. `settings.ts` sets local `waterLevel = baseWaterLevelKm + settings.water * 0.12` (using `0` on coasts/fjords, real DEM `lakeElevationKm` on mapped inland lakes, or valley floor on dry land) and passes `seaLevel` separately for `globe.ts` so high-altitude lakes never flood distant continents.
- `BAKE_TERRAIN` anchors the 48 km local patch to real Earth via `enuFrameAt(lat, lon)` (ENU→ECEF) with a circular radial fade (`length(relKm)`), depresses mapped lake basins smoothly below `baseWaterLevelKm` along the DEM shoreline, and carves dunes, canyons, or coastal fjord inlets where climate and coastal DEM indicate them.
- Above `12 km` altitude, `frame.ts` blends local rendering into `globe.ts` (`renderOrbitalView` at `>= 65 km`, up to `30,000 km`), narrows orbital `tanHalfFov` to keep the sphere circular, and uses cancellation-free `sphereHit`. `airPath` clamps curved-Earth endpoint height `>= 0` so high downward rays do not explode into opaque haze.
- `seedToEarthLocation(dem, seed)` maps seeds to random land; `frameEarthTarget` frames manually entered coordinates from a scenic vantage point; Reset view keeps `lat`/`lon`.

### Why
- Bundling an offline gzipped DEM keeps the app zero-network while giving real continents, bathymetry, rivers, lakes, and mountain belts.
- `HeightfieldBake.bake()` calls `createScratch()` (`createTexture2D`), which rebinds the active WebGL texture unit. Binding `UNIT.earthDem` before `createScratch()` silently overwrote `earthDemTex` with a blank scratch texture.

### How to apply
- Always bind `UNIT.earthDem` in `HeightfieldBake.bake()` **after** `createScratch()`, right before `programs.terrain.use(...)`.
- Never place DEM data in PNG alpha channels (browser premultiplication corrupts RGB); keep `EDEM0001` binary + `DecompressionStream("gzip")`.
- Use `spaceStars(rd)` (omnidirectional) in `globe.ts`, not `starField(rd)` (which masks out `rd.y <= 0`).

Related: [[shader-source-layout]], [[renderer-gotchas]]
