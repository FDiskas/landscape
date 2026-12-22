---
name: webxr-vr
description: VR opens on one tap; scenes without a stored picture are painted in the headset, coarse first; frame-time budget, page lag rules, shader-state and depth traps, ngrok, test without a headset
keywords: [webxr, vr, quest, headset, panorama, cubemap, stereo, progress, budget, late frames, lag, fence, ngrok, oculus]
source: user decisions in the VR task
updated: 2026-12-22
---

### Rule / Fact
- One tap opens VR at once. All tracing happens in the session's frame loop: `Refinement` picks the next tile (64 px faces everywhere first, then near the gaze), `PanoramaPainter` and `RayBudget` fit it beside the eye pictures, and `ProgressSign` shows a ring. Faces over 256 px are traced only where the person looks; then the GPU rests.
- `isHeadsetBrowser` (`OculusBrowser`): lightest page tier, no 8K stars, no local thumbnails, no blur behind panels.
- `VrSafety`: a localStorage note left at page start means a crash; VR then stops one step earlier for 24 h.
- The panorama belongs to one scene, camera and clock; it stays after a visit until one of them changes.
- WebXR draws through WebGL, so a page that finds a headset starts with WebGL 2.

### Why
- User decisions: open by click only, coarse first, 3D progress in VR, a cool headset; pictures made in advance only for the gallery and, on request, for a share.
- Tracing on the page before VR was rejected: on a Quest 3 it took 15 minutes and the whole headset stuttered.
- Lower shader quality hardly saves time per ray. Only fewer rays and smaller pieces do.
- Drivers rebuild the huge trace shader for each blend state or target layout (3.5 s on Metal), so it always draws into one `TraceTile`.

### How to apply
- In a session the window's `requestAnimationFrame` stops on a Quest. Never wait for it there, nor for `updateTargetFrameRate`.
- Only late frames may shrink the ray budget. A fence that signals late is normal.
- Keep a budget for each kind of ray: ground costs up to ten times more than sky.
- On the page never send a moving frame while two still wait.
- Look the cube up by the interpolated 3D position, and draw the mesh with `LEQUAL`; otherwise outlines bend and far parts get holes.
- `bun dev` answers 403 to unknown hosts: `ngrok http 3000 --host-header=rewrite`.
- Without a headset: inject a fake `navigator.xr` through CDP, hold back the window's frames, and delay fences and frames by a cost per ray. This proves logic and picture, not Quest speed.
- The user confirmed the painting inside VR on a Quest 3. 

Related: [[vr-stored-pictures]], [[webgpu-renderer]], [[shader-compile-time]], [[stability-tiers-and-previews]]
