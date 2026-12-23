---
name: webgpu-renderer
description: How the WebGPU renderer shares GLSL with WebGL 2, when it falls back, how moving views are rebuilt, and which shortcuts were rejected
keywords: [webgpu, wgsl, translator, fallback, temporal, taau, reconstruction, pacing, SAMPLE_STATS, march hints, half-float]
updated: 2026-12-22
---

### Rule / Fact
- `rendererChoice.ts` tries WebGPU, then WebGL 2. One shader or validation error, or two device losses, ends WebGPU for the page. `?renderer=webgl|webgpu` picks one; the preview quality menu writes that switch and remounts the canvas.
- GLSL in `shaders/` is the only shader source. `webgpu/glsl/` translates it to WGSL at start-up. GLSL that only WebGPU needs sits behind `#ifdef SAMPLE_STATS`, so the WebGL text does not change.
- The still average is rgba32float, with a second texture per pixel: spread, sample count, view distance. A pixel stops when its error no longer shows.
- Moving views trace fewer pixels (`LiveResolution`, 24 ms target) and `liveView.ts` with `shaders/temporal.ts` rebuilds the full size from earlier frames.
- `gpuPacer.ts` keeps at most two pieces of work on the GPU.

### Why
- One source keeps both renderers alike: mean difference is under 1 of 255 on the test views.
- WebGL's half-float average drifts up to 1 level too dark over many samples. Do not "fix" WebGPU to match it.
- Rejected: starting a ray where earlier samples of the pixel first met something. It gained 7 to 12 % but cut spires and flat ridge tops off far mountains (`dolomites`), even with neighbour minimum and margin.

### How to apply
- The trace pass uses all 16 sampled textures that WebGPU guarantees. A new one must replace an old one.
- The only uniform arrays that the translator takes are of `vec4` (`cloudStack`).
- A new GLSL construct may need translator support. Run `bun test` (it translates the real shaders) before a visual check.
- A broken WebGPU shader falls back silently except for a console error. In any comparison, first check that `canvas.getContext("webgpu")` is not null, or WebGL is compared with itself.
- Reconstruction faults come from wrong distances: clouds need `cloudDistance`, volume crowns `foliageDistance`. A new see-through layer must set `viewDistance` too.
- Check a shortcut against a reference render without it, and look at the worst block, not at the mean. The ridge fault had a mean of 0.11.
- Dense forest takes longer to finish than on WebGL, because WebGPU keeps full resolution where WebGL's governor drops a tier.

Related: [[shader-source-layout]], [[stability-tiers-and-previews]], [[shader-compile-time]]
