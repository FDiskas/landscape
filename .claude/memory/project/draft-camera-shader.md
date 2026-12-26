---
name: draft-camera-shader
description: The small camera shader (`#define DRAFT`) that lets a desktop move the view after about 5 s while the full one compiles for a minute, and the start-up ring before it
keywords: [draft, startup, first visit, ring, StartUpStatus, hasDraft, findDraft, compile, webgpu, poster, trace]
updated: 2026-12-26
---

### Rule / Fact
- `shaders/trace/draftView.ts` replaces `renderView` when `DRAFT` is set. It keeps the real march, plants, shadows, haze and fog. Ground colours, wave shading and clouds are simple; there are no mirrored land, rain or orbit.
- Only desktops use it, with WebGPU and with WebGL (`TraceChoice.findDraft`, `compilesAhead`). Phones and headsets stall on each extra shader. Views from space have no draft.
- `Readiness.hasDraft` is true once only the camera shader is missing. `isReady` keeps meaning full detail, so exports, thumbnails and VR never use a draft.
- With WebGPU, `Viewport.drawDraft` has its own `LiveResolution` and stops after a few frames of a resting view. `WebGpuRenderer.keepDraftsApart` drops the live view's history at the switch, or the draft would ghost into the first full pictures. With WebGL, `Viewport.tick` passes `draft` to `accumulate` and starts a new target at the switch.
- `StartUpStatus` shows a ring until the draft is there, then a small label. The percentage is an estimate by time, because no browser tells how far a shader is.

### Why
- Measured in Chrome with a clean profile (RTX 4080 SUPER): draft shader 2 to 3.5 s beside the full one, view movable after 5 to 6.5 s, full detail after about 57 s.
- WebGL on Direct3D, same GPU, new profile: draft visible after 36 to 41 s, full detail 1 to 7 s later ([[split-webgl-trace]]). The draft alone compiles in 15 s. To start the lighter passes only after the draft gained nothing (25 s).
- The finished picture covers the view meanwhile. Without a ring or label over it the page looks frozen.

### How to apply
- Keep `traceLowClouds`, `shadeTerrain`, `shadeWater` and `renderOrbitalView` out of the draft; `translate.test.ts` checks it.
- To see a draft, use a new browser profile: with a warm shader cache the full shader is there within a second. A screenshot of an untouched gallery scene shows the stored picture, so drag first.

Related: [[shader-compile-time]], [[split-webgl-trace]], [[webgpu-renderer]]