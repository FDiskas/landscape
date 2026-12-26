---
name: split-webgpu-trace
description: The WebGPU camera pass is seven small shaders by default on every device ("Fast shaders"), with a fallback to the single one; they halve the GPU time and compile in 3 s instead of 38 s; how layers, bands, statistics and VR effects work
keywords: [webgpu, split, GpuSplitTrace, fast shaders, quality menu, fallback, phone, quest, direct3d12, dxc, compile, gpu time, layerOrigin, bands, viewTex, usampler2D, timestamp-query, trace=single]
updated: 2026-12-26
---

### Rule / Fact
- `GpuSplitTrace` (`webgpu/gpuSplitTrace.ts`) draws the passes of `splitFrame.ts` in the order of [[split-webgl-trace]]. On by default on every device, for solid crowns only. The switch "Fast shaders" in the preview quality menu, also in a headset, writes `?trace=single`.
- A shader fault, two lost devices, or too little graphics memory at the lowest quality turns it off for the page (`RendererChoice`): split, then single, then WebGL 2.
- With `SAMPLE_STATS` and `VIEW_DISTANCE`, `air` has a second output, `viewTex`: water, rain, distance and sunlit drops, in the order of a pixel's statistics. `picture` writes them, or the spread and count.
- Layers take over 100 bytes per pixel. So a picture is drawn in bands of `BAND_ROWS`, and the layers hold one band. `layerOrigin` is where the band starts; WebGL passes 0.

### Why
RTX 4080 SUPER, Chrome 156, Direct3D 12, one build with `?trace=single` against the split:

| | single | split |
|---|---|---|
| Compile, new profile | 37.7 s | 2.8 s |
| First visit until the still is refined | 72 s | 9 s |
| GPU, 7 gallery scenes, 1720x720, 32 samples | 14.0 s | 6.5 s (-45 to -60 % each) |
| VR picture of storm-sea, 8 samples | 13.9 s | 7.5 s |
| Moving view, per ray | 64 to 104 ns | 19 to 31 ns |

- Same picture: worst 16 px block 0.7 of 255; VR distances and effects are equal.
- Least gain: opaque clouds seen from above (-10 %). The single shader skips the land below them, the split one traces it.
- Measured on Direct3D 12 only. On a Mac, Linux, a phone or a Quest neither speed nor picture is measured; the user chose it as the default there too, with the fallback.

### How to apply
- Something new that a camera ray must hand over needs a place in the layers as well as in `frame.ts`. Compare both with `?trace=single`.
- WebGPU refuses a texture as input and output of one pass, even if the shader never reads it: `standIns`.
- `hit` and `air` now take most of the GPU time; look there first.
- A benchmark with timestamps needs many query slots: 13 passes per band and sample, about 55 000 for a small VR picture.

Related: [[webgpu-renderer]], [[shader-compile-time]], [[render-cost-and-reflections]]
