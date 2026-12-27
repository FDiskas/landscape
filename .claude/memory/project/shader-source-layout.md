---
name: shader-source-layout
description: Where the camera-pass GLSL lives (shaders/trace/ chunks joined by trace.ts) and the rules for editing it; renderer module split
keywords: [trace, glsl, chunks, layout, shaders, renderer, bake, split, refactor]
updated: 2026-12-27
---

### Rule / Fact
- `src/engine/shaders/trace.ts` only joins GLSL chunks from `src/engine/shaders/trace/*.ts` (one `/* glsl */` template per file) and adds `#define FOLIAGE_VOLUME` for volume crowns. The joined text is the old single shader, so no behaviour changed.
- Chunk order is the GLSL declaration order: a name must be declared before use. Order: `uniforms`, `landConstants`, `airConstants`, `fogConstants`, `cloudConstants`, `noise`, `coast`, `ground`, `landCover`, `forest`, `groundDetail`, `gullies`, `treeStand`, `plantPlaces`, `plantModels`, `plantField`, `plantBounds`, `foliageView`, `plantProbe`, `march`, `weather`, `sky`, `clouds`, `fog`, `cloudShade`, `meadow`, `surfaceShading`, `farWoods`, `terrainShading`, `spray`, `seaFoam`, `seabed`, `water`, `globe`, `frame`. `clouds` pulls in `cloudMarch` (which pulls in `cloudField`) and `weatherFronts`.
- `traceShader` ends with `frame`; `splitTraceShader(pass)` ends with `splitFrame` instead. Both use `framePieces`. A change to `renderView` in `frame.ts` must be made in `splitFrame.ts` as well ([[split-webgl-trace]]).
- Renderer side: `webglRenderer.ts` (accumulate, resolve, read back) and `webgpu/webgpuRenderer.ts` both extend `sceneRenderer.ts` and implement `landscapeRenderer.ts`. `terrainBake.ts` (CPU `groundHeight`, bake order) is shared; `glTerrain.ts` holds its WebGL side. WebGL also uses `heightfieldBake.ts` (terrain draw and erosion), `accumulationTarget.ts`, `noiseTextures.ts`, `frameUniforms.ts` (cloud layer, sun shafts), `bakeLayout.ts` (`UNIT`, `TILE_KM`, `HEIGHTMAP_SIZE`), `frame.ts` (`Frame`, `Quality`, `Region`).

### Why
`trace.ts` was one 3,000-line string. A chunk split cuts it on the old section markers, so each file has one topic.

### How to apply
- Add a new GLSL function to the chunk of its topic. If an earlier chunk must call it, add a forward declaration (as `overcastSky` and `cloudShadow` have) or keep the order.
- Check a shader refactor by dumping `traceShader("solid")` and `("volume")` with bun before and after, and diff the non-blank lines.
- Check a renderer refactor by building static bundles before and after (`bun build ... --public-path=./`), and comparing headless screenshots against a before-vs-before noise floor (~0.5% of bytes differ run to run).

Related: [[webgpu-renderer]], [[shader-compile-time]], [[renderer-gotchas]]
