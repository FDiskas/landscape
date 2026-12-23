---
name: shader-compile-time
description: Why the Trace shader compiles slowly on Windows (ANGLE/D3D inlining), how it is kept off the main thread, and how to measure it
keywords: [compile, link, angle, d3d11, fxc, dxc, webgpu, inline, freeze, startup, first visit, start-up ring, trees, vegetation, performance, KHR_parallel_shader_compile, NaN]
updated: 2026-12-23
---

### Rule / Fact
- On Windows, Chrome/Edge run WebGL through ANGLE → D3D. D3D inlines every function call, so each call site of a heavy function (`vegetation`, `plantBounds`, `sceneGaps`, `shadeTerrain`) compiles a full copy. Compile time grows faster than code size.
- Keep one call site per heavy function, inside a loop. `traceTerrain` marches, bisects the hit, then probes the plants for shading (hit, 4 normal taps, shadow march) in the same loop, and hands a `PlantProbe` to `shadeTerrain`. Trace link: 37.6 s with the first tree models → 17.9 s (HEAD before the models: 6.8 s).
- Programs link in the background (`KHR_parallel_shader_compile` in `gl.ts`). `LandscapeRenderer.ready` must be true before drawing; the viewport waits for it, and a build error reaches the UI through `ViewportListener.onError`.

- Programs and passes compile when first asked for. `startUpSteps` lists what a frame needs; a desktop takes all steps side by side, a phone or headset one after the other (`compilesAhead`), and paces the bakes by GPU fences (`paceMobile`).
- A view from 28 km up needs only the planet (`#define PLANET_ONLY`, `TraceChoice`): a third of the camera shader's size, and 4 to 6 programs instead of 19. The ground's shader starts below 60 km.

- With WebGPU on Windows (Chrome 159, RTX 4080 SUPER, clean profile) the camera shader takes about 55 s, all other passes under 5 s together, and a second visit about 0.2 s. WebGL from a clean profile was not done after 200 s. Every shader change makes each visitor wait again.
- Until then the view cannot move, though the finished picture already covers it. `StartUpStatus` shows a ring over that picture; its percentage is an estimate by time (`startUpProgress.ts`), because no browser tells how far a shader is. Never hide it behind the picture: the page then looks frozen.

### Why
Measured by stubbing one call site at a time (fresh profile, `--disable-gpu-program-cache`):
- Ruled out: D3D loop unrolling (uniform-bound 3×3 loops: no gain); per-cell `forestDensity`/`shrubDensity` (hoisting: −1.6 s); a single tree shape (each −0 s; all three −4.5 s).
- Rejected: one loop for camera + reflection rays in `renderView` (compile went UP to 31 s); a separate bare-heightfield march for reflections (no gain).
- WebGPU, parts put back one at a time into a stripped camera shader (3.6 s): low clouds +9 s, terrain shading +9, water shading +8, globe +6, high clouds +3.5, fog and rain +1, plants +1, second bounce 0. Together they cost far more than their sum. Shaders from the week before compile no faster. Open idea: a small draft shader for moving until the full one is ready.
- Left: shrubs ~4 s, `plantBounds` ~4 s, the reflection copy of `traceTerrain`/`shadeTerrain`. Next option discussed: tree data in textures, like the clouds.

### How to apply
- Before adding a call of a heavy function, count its call sites; merge into an existing loop instead.
- Probe the hit and normal taps with exact plants (`ALWAYS_EXACT`), not the bound-limited gaps: taps that all read 1e3 cancel to a zero normal, and `normalize(0)` = NaN prints as white specks on plants.
- Measure compile time, not frame time: dump `TRACE` with bun and link it in headless Edge (`--use-angle=d3d11 --disable-gpu-program-cache`). A reused browser profile hits the GPU program cache and loads in ~2 s, hiding the problem.
- For WebGPU, compile the WGSL of `translateFragmentShader` with `createRenderPipelineAsync` in headless Chrome with a new profile; many variants fit in one page.
- Every shader edit is a cache miss, so the user waits for the full compile after each change.

Related: [[renderer-gotchas]]
