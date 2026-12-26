---
name: nasa-star-map
description: NASA Deep Star Maps 2020 cube-map pipeline, celestial ENU-to-ICRF orientation, progressive 8K/16K loading, and linear HDR mipmap gotcha
keywords: [stars, sky, nasa, gaia, cubemap, celestial, starmap, export, 16k, 8k, mipmap, moonlight]
source: user request (NASA Deep Star Maps 2020 in place of procedural stars; finished faces committed, master EXR not)
updated: 2026-12-26
---

### Rule / Fact
- Night-sky stars and the Milky Way come from NASA Deep Star Maps 2020 (`starmap_2020_16k.exr`, SHA-256 `19a1351f00c386a6e5eec4d67af96d5fc71edf6a1189941579b9498b52e7589a`), converted by `scripts/build-star-map.ts` into seamless cube maps (`pow(linear, 1/3)` perceptual JPEG 4:4:4 quality 86):
  - 8K (`src/assets/stars-8k/{px..nz}.jpg`, 5.5 MB, committed): 6× `2048×2048`, imported by `starMap.ts`, so Bun gives them hashed names.
  - 16K (`src/assets/stars-16k/{px..nz}.jpg`, 23.5 MB, committed): 6× `4096×4096`, served from disk at `/assets/stars-16k/:face` (`src/server/starMapDetail.ts`), because imported files stay in the memory of the server.
  - `bun run stars` makes both on a developer's computer; `sharp` (dev dependency, ready-made binaries for Windows, macOS, Linux) writes the JPEGs. Never in the Docker build: it needs about 2 GB of memory and the Dokploy server has very little.
- `src/engine/starMap.ts` (`StarMapLoader`; cube textures in `glStarCubes.ts` on `UNIT.starMap = 11`, and `webgpu/gpuStarCubes.ts`) never loads on daylight views; it starts loading only when `scene.stars > 0.001 || camera.altitude >= 8`, keeping a 1×1 placeholder and procedural fallback until ready or if loading fails.
- 16K detail loads only on desktop GPUs with `MAX_TEXTURE_SIZE >= 8192` during 4K/5K still exports or telephoto dark-sky previews (`pixelAngle < 0.00065`), and is released after export when preview does not need it.
- `src/engine/celestial.ts` (`celestialFrameForSky`) derives solar declination, right ascension, and local sidereal time from latitude and `sunDir` (in Moonlight, Full Moon is opposite the Sun) to build orthonormal `(celestialEast, celestialUp, celestialNorth)` columns shared by both `sky.ts` (local sky + water reflections) and `globe.ts` (orbital space sky).
- Attribution in `src/App.tsx` and `README.md` must keep: `NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC`.

### Why
- Cube maps (`6×2048²` = 8K equatorial, `6×4096²` = 16K equatorial) eliminate equirectangular wrap seams and polar pinch, stay within `4096×4096` per face, and need one `textureLod` fetch.
- Decoding `cbrt -> linear` plus bright-star HDR lift into `R11F_G11F_B10F` (4 bytes/texel) **before** `gl.generateMipmap` preserves exact star flux across all mip levels, fixing the moving-view "falling snow" aliasing bug without extra trace-shader ALU.
- Rejected: `Bun.Image` as the JPEG encoder. It always halves the colour resolution (4:2:0), with no option. Rejected: `cjpeg`, a system program that is not on Windows.

### How to apply
- Always keep `starmap_2020_16k.exr` and `.cache/star-map/` out of git; the finished JPG faces belong in git (user decision).
- A still draws a small guide picture before its tiles. `isDrawingStill` in `sceneRenderer.ts` keeps the 16K map through it; without that, the export silently falls back to 8K. To check, compare the exported files: a loaded 16K face in the network log proves nothing.
- Do not change cube-map mip generation to run on nonlinear encoded RGB8 without linearizing first, or bright stars dim and shimmer when panning or zooming.

Related: [[shader-source-layout]], [[real-earth-globe]], [[export-gpu-memory]]
