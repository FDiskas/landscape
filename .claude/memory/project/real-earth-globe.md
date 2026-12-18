---
name: real-earth-globe
description: Bundled offline Earth DEM (earth-dem.bin.gz), real-elevation terrain bake, ENU-to-ECEF spherical globe, and texture-unit bind gotcha
keywords: [earth, dem, globe, orbit, terrarium, natural-earth, rivers, lakes, seed, enu, ecef]
updated: 2026-12-19
---

### Rule / Fact
- Global elevation and inland water live in `src/assets/earth-dem.bin.gz` (`EDEM0001`, 2048×1024 equirectangular, delta-encoded `uint16` elevation `-11000..9000 m` + `uint8` Natural Earth 50m lakes/rivers mask), rebuilt via `scripts/build-earth-dem.ts` and decoded by `src/engine/earthDem.ts`.
- `UNIT.earthDem = 10` holds the global `RG32F` texture (`R` = elevation km, `G` = inland water `0..1`). `TerrainBake.height` is `RGBA32F` (`R` = eroded height km, `G` = drainage, `B` = combined real + stream inland water, `A` = base DEM km).
- `BAKE_TERRAIN` anchors the 48 km local patch to real Earth via `enuFrameAt(lat, lon)` (ENU→ECEF) and scales the preset's procedural mountain detail by real elevation and slope, fading procedural delta to 0 near the outer tile rim.
- Above `12 km` altitude, `frame.ts` blends local rendering into `globe.ts` (`renderOrbitalView` at `>= 65 km`, up to `30,000 km`). Above `55 km`, `LandscapeRenderer` skips local 48 km rebakes while orbital flight moves `(camera.lat, camera.lon)` directly.
- `seedToEarthLocation(dem, seed)` deterministically maps any seed to an area-weighted land coordinate on Earth.

### Why
- Bundling an offline gzipped DEM keeps the app zero-network while giving real continents, bathymetry, rivers, lakes, and mountain belts.
- `HeightfieldBake.bake()` calls `createScratch()` (`createTexture2D`), which rebinds the active WebGL texture unit. Binding `UNIT.earthDem` before `createScratch()` silently overwrote `earthDemTex` with a blank scratch texture.

### How to apply
- Always bind `UNIT.earthDem` in `HeightfieldBake.bake()` **after** `createScratch()`, right before `programs.terrain.use(...)`.
- Never place DEM data in PNG alpha channels (browser premultiplication corrupts RGB); keep `EDEM0001` binary + `DecompressionStream("gzip")`.
- Use `spaceStars(rd)` (omnidirectional) in `globe.ts`, not `starField(rd)` (which masks out `rd.y <= 0`).

Related: [[shader-source-layout]], [[renderer-gotchas]]
