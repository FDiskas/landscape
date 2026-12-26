---
name: split-webgl-trace
description: On Windows (Direct3D) the WebGL camera pass is seven small shaders that hand over whole-number textures, because the single one never finishes compiling
keywords: [webgl, split, SplitTrace, splitFrame, direct3d, angle, d3d11, compile, freeze, never finishes, multiple render targets, planetShare]
updated: 2026-12-26
---

### Rule / Fact
- `SplitTrace` (`splitTrace.ts`) draws `hit`, `ground`, `water`, `globe`, `air`, then `mirror`, then the first five again for the mirrored ray, then `picture`. The GLSL is in `shaders/trace/splitFrame.ts`.
- Used only for desktop + Direct3D + solid crowns + float accumulation (`needsSplitTrace`). All others and VR with WebGL keep the single shader. WebGPU has its own rule: [[split-webgpu-trace]]. Volume crowns with WebGL on Direct3D still use the single one and are not usable there.
- From 12 km up, `picture` mixes in the planet's own shader. It starts to compile after the seven passes (about 30 s more), and is shared with `TraceChoice`.
- Layers take 96 bytes per pixel, 104 with the planet.

### Why
- Direct3D 11, RTX 4080 SUPER, new profile: the single shader was not done after 480 s. The passes compile side by side in about 40 s.
- Same picture: split against single on the same driver (OpenGL) differs by 0.03 of 255.

### How to apply
- **One output texture per pass** (in WebGL). ANGLE prepares a shader for its first output only. With two, `hit` compiled again at the first draw and stopped the page for 7 s.
- WebGL refuses a draw whose input is also its output, even if the shader does not read it: `standIns`.
- To check the split against the single shader, start Chrome with `--use-angle=gl` (single) and again with `UNMASKED_RENDERER_WEBGL` patched to contain "Direct3D" (split). Do not compare Direct3D with WebGPU for this: the terrain bake moves shores and trees a little under Direct3D.
- A reload while passes still compile stops the page until they are done ([[gpu-process-freezes]]); WebGL has no warm-up worker.

Related: [[draft-camera-shader]], [[shader-compile-time]], [[shader-source-layout]]