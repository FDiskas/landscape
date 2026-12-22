---
name: nasa-star-map
description: NASA Deep Star Maps 2020 cube-map pipeline, celestial ENU-to-ICRF orientation, progressive 8K/16K loading, and linear HDR mipmap gotcha
keywords: [stars, sky, nasa, gaia, cubemap, celestial, starmap, export, 16k, 8k, mipmap, moonlight]
source: user request (replace procedural stars with NASA Deep Star Maps 2020, keep git lean, build optional 16K from pinned master)
updated: 2026-12-19
---

### Rule / Fact
- Night-sky stars and the Milky Way come from NASA Deep Star Maps 2020 (`starmap_2020_16k.exr`, SHA-256 `19a1351f00c386a6e5eec4d67af96d5fc71edf6a1189941579b9498b52e7589a`), converted by `scripts/build-star-map.ts` into seamless cube maps (`pow(linear, 1/3)` perceptual JPEG 4:4:4 quality 86):
  - 8K runtime bundle (`src/assets/stars-8k.bin`, 5.46 MB, committed): `STARMAP1` header + 6× `2048×2048` faces.
  - Optional 16K detail (`.cache/star-map/16k/{px..nz}.jpg`, 23.51 MB total, gitignored): 6× `4096×4096` faces generated/cached by `bun run stars:16k` (part of `bun run build`) and served at `/assets/stars-16k/:face` (`src/server/starMapDetail.ts`).
- `src/engine/starMap.ts` (`StarMapLoader`; cube textures in `glStarCubes.ts` on `UNIT.starMap = 11`, and `webgpu/gpuStarCubes.ts`) never loads on daylight views; it starts loading only when `scene.stars > 0.001 || camera.altitude >= 8`, keeping a 1×1 placeholder and procedural fallback until ready or if loading fails.
- 16K detail loads only on desktop GPUs with `MAX_TEXTURE_SIZE >= 8192` during 4K/5K still exports or telephoto dark-sky previews (`pixelAngle < 0.00065`), and is released after export when preview does not need it.
- `src/engine/celestial.ts` (`celestialFrameForSky`) derives solar declination, right ascension, and local sidereal time from latitude and `sunDir` (in Moonlight, Full Moon is opposite the Sun) to build orthonormal `(celestialEast, celestialUp, celestialNorth)` columns shared by both `sky.ts` (local sky + water reflections) and `globe.ts` (orbital space sky).
- Attribution in `src/App.tsx` and `README.md` must keep: `NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC`.

### Why
- Cube maps (`6×2048²` = 8K equatorial, `6×4096²` = 16K equatorial) eliminate equirectangular wrap seams and polar pinch, stay within `4096×4096` per face, and need one `textureLod` fetch.
- Decoding `cbrt -> linear` plus bright-star HDR lift into `R11F_G11F_B10F` (4 bytes/texel) **before** `gl.generateMipmap` preserves exact star flux across all mip levels, fixing the moving-view "falling snow" aliasing bug without extra trace-shader ALU.

### How to apply
- Always keep `starmap_2020_16k.exr` and `.cache/star-map/` out of git.
- Do not change cube-map mip generation to run on nonlinear encoded RGB8 without linearizing first, or bright stars dim and shimmer when panning or zooming.

Related: [[shader-source-layout]], [[real-earth-globe]], [[export-gpu-memory]]
