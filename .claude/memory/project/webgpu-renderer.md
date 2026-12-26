---
name: webgpu-renderer
description: How the WebGPU renderer shares GLSL with WebGL 2, when it falls back, how moving views are rebuilt, and which shortcuts were rejected
keywords: [webgpu, wgsl, translator, fallback, temporal, taau, reconstruction, pacing, SAMPLE_STATS, march hints, half-float]
updated: 2026-12-26
---

### Rule / Fact
- `rendererChoice.ts` tries WebGPU, then WebGL 2. One shader or validation error, two device losses, or no memory at the lowest quality first ends the split camera pass ([[split-webgpu-trace]]). The next such failure ends WebGPU for the page. `?renderer=webgl|webgpu` picks one; the preview quality menu writes that switch and remounts the canvas.
- GLSL in `shaders/` is the only shader source. `webgpu/glsl/` translates it to WGSL at start-up. GLSL that only WebGPU needs sits behind `#ifdef SAMPLE_STATS`, so the WebGL text does not change.
- The still average is rgba32float, with a second texture per pixel: spread, sample count, view distance. A pixel stops when its error no longer shows.
- Moving views trace fewer pixels (`LiveResolution`, 24 ms target, down to 150k rays; below that, to 60k, only while a frame takes over 45 ms) and `liveView.ts` with `shaders/temporal.ts` rebuilds the full size from earlier frames.
- `gpuPacer.ts` keeps at most two pieces of work on the GPU, and only one while a still view refines ([[refinement-pacing]]).

- Cost of a moving view (fjord in a storm, M4 Pro, 150k rays, 2026-12-23): 69 ms before, 50 ms after these. Step counts (`quality` 2 to 0) save only 10 ms; what a step computes matters.
  - `sceneGaps` skips relief that cannot reach the ray (`reliefReach`), and `walkersRelief` (stones) until the ray is within its height.
  - A ray mirrored by water sees relief as blurred as the water makes it (`blurred` in `traceTerrain`). Not so off wet rock: the ray would start inside the coarser ground and lose the shine.
  - `quality` < 3 gives faint reflections (`FAINT_REFLECTION`) the sky's light instead of a ray. Wet rock alone cost 15 ms.
  - While waves move, only the seen part of the wave cascades is drawn (`planView.ts`). All of it cost 5 to 7 ms a frame.

### Why
- One source keeps both renderers alike: mean difference is under 1 of 255 on the test views.
- WebGL's half-float average drifts up to 1 level too dark over many samples. Do not "fix" WebGPU to match it.
- Rejected: starting a ray where earlier samples of the pixel first met something. It gained 7 to 12 % but cut spires and flat ridge tops off far mountains (`dolomites`), even with neighbour minimum and margin.

### How to apply
- The single trace shader uses all 16 sampled textures that WebGPU guarantees. A new one must replace an old one.
- The only uniform arrays that the translator takes are of `vec4` (`cloudStack`).
- A new GLSL construct may need translator support. Run `bun test` (it translates the real shaders) before a visual check.
- A broken WebGPU shader falls back silently except for a console error. In any comparison, first check that `canvas.getContext("webgpu")` is not null, or WebGL is compared with itself.
- Reconstruction faults come from wrong distances: clouds need `cloudDistance`, volume crowns `foliageDistance`. A new see-through layer must set `viewDistance` too.
- Check a shortcut against a reference render without it, and look at the worst block, not at the mean. The ridge fault had a mean of 0.11.
- Dense forest takes longer to finish than on WebGL, because WebGPU keeps full resolution where WebGL's governor drops a tier.

Related: [[shader-source-layout]], [[stability-tiers-and-previews]], [[shader-compile-time]]
