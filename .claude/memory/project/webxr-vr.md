---
name: webxr-vr
description: VR opens on one tap; scenes without a stored picture are painted in the headset, coarse first; frame-time budget, page lag rules, shader-state and depth traps, ngrok, test without a headset
keywords: [webxr, vr, quest, headset, panorama, cubemap, stereo, progress, budget, late frames, lag, fence, ngrok, oculus]
source: user decisions in the VR task
updated: 2026-12-26
---

### Rule / Fact
- One tap opens VR at once. All tracing happens in the session's frame loop: `Refinement` picks the next tile (64 px faces everywhere first, then near the gaze), `PanoramaPainter` and `RayBudget` fit it beside the eye pictures, and `ProgressSign` shows a ring. Faces over 256 px are traced only where the person looks; then the GPU rests.
- `isHeadsetBrowser` (`OculusBrowser`): lightest page tier, no 8K stars, no local thumbnails, no blur behind panels.
- `VrSafety`: a localStorage note left at page start means a crash; VR then stops one step earlier for 24 h.
- The panorama belongs to one scene, camera and clock; it stays after a visit until one of them changes.
- WebXR draws through WebGL, but tracing does not have to. `TileTracer` has two versions: `GlTileTracer` traces in the page's own WebGL context; `GpuTileTracer` traces with the page's WebGPU camera shader (nothing new to compile), reads each finished tile back and uploads it to `vrContext()`, a small WebGL context with a few tiny shaders. Tiles arrive some frames late, so `Refinement` counts what is handed out apart from what is finished.
- In a headset's browser that has WebGPU, live 3D never uses WebGL (`avoidsWebGl`), not by address, menu or fallback: WebGL shaders compile on the thread that draws all of its windows, WebGPU pipelines beside it.
- `visitInVr` opens the session straight from the click, also when the page has no renderer yet; that one starts while the ring shows.
- In a headset's browser no renderer starts unasked (`isLive` in `App.tsx`). Finished pictures cover the page (`useScenePoster`) and VR (`useStoredVr`); `LiveStartCard` starts live 3D. `?device=headset` shows this on any computer.

### Why
- User decisions: open by click only, coarse first, 3D progress in VR, a cool headset; pictures made in advance only for the gallery and, on request, for a share.
- Tracing on the page before VR was rejected: on a Quest 3 it took 15 minutes and the whole headset stuttered.
- Lower shader quality hardly saves time per ray. Only fewer rays and smaller pieces do.
- Drivers rebuild the huge trace shader for each blend state or target layout (3.5 s on Metal), so WebGL always draws into one tile target.

- The user's Quest 3 (2026-12-23) stayed at "Preparing the landscape…" for good and its browser hung, new tabs too: that text shows only while shaders compile. The page compiled 17 programs at once and the 300 KB camera shader twice, once for VR.

### How to apply
- In a session the window's `requestAnimationFrame` stops on a Quest. Never wait for it there, nor for `updateTargetFrameRate`.
- Only late frames may shrink the ray budget. A fence that signals late is normal.
- Frames with painting must not lower the eye pictures (`ComfortPacer`, `isPainting`): foveation and a smaller viewport follow the head and are not in the picture that the page draws, so a page capture cannot show them. They looked like a pixelated, blinking line below the ring, most of all on white clouds; the user confirmed that this rule removed it (2026-12-26). Log `fixedFoveation` in a fake headset with a cost per ray (0.02 ms makes frames late enough).
- Keep a budget for each kind of ray: ground costs up to ten times more than sky.
- On the page never send a moving frame while two still wait.
- Look the cube up by the interpolated 3D position, and draw the mesh with `LEQUAL`; otherwise outlines bend and far parts get holes.
- `bun dev` answers 403 to unknown hosts: `ngrok http 3000 --host-header=rewrite`.
- Without a headset: inject a fake `navigator.xr` through CDP, hold back the window's frames, and delay fences and frames by a cost per ray. This proves logic and picture, not Quest speed.
- The user confirmed the painting inside VR on a Quest 3 with WebGL. With WebGPU the page was "much better, bearable" there (2026-12-23), while choosing WebGL froze the browser at "Baking water"; VR on WebGPU is checked only with a fake headset on a Mac, where both give the same picture (mean difference below 1.1 of 255).

Related: [[vr-stored-pictures]], [[webgpu-renderer]], [[shader-compile-time]], [[stability-tiers-and-previews]]
