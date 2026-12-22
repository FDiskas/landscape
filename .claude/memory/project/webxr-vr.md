---
name: webxr-vr
description: VR opens on one tap and paints a panorama inside the headset, coarse first, where the person looks; frame-time budget, page lag rules, shader-state and depth traps, ngrok, test without a headset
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
- User decisions: open by click only, coarse first, 3D progress in VR, no preparation on a PC, a cool headset.
- Tracing on the page before VR was rejected: on a Quest 3 step 1 was estimated at 15 minutes and the whole headset interface stuttered.
- Lower shader quality hardly saves time per ray (170 to 320 ns on a Mac at every setting). Only fewer rays and smaller pieces do.
- Drivers rebuild the huge trace shader for each blend state or target layout (3.5 s on Metal), so it always draws into one `TraceTile`.

### How to apply
- In a session the window's `requestAnimationFrame` stops on a Quest. Never wait for it there, nor for `updateTargetFrameRate`.
- Only late frames may shrink the ray budget. A fence that signals late is normal; using it as a sign of load shrank the work to nothing.
- Keep a budget for each kind of ray: ground costs up to ten times more than sky.
- On the page never send a moving frame while two still wait. Without that rule input lag grew to 29 s on a simulated slow GPU.
- Look the cube up by the interpolated 3D position, and draw the mesh with `LEQUAL`; otherwise outlines bend and far parts get holes.
- `bun dev` answers 403 to unknown hosts: `ngrok http 3000 --host-header=rewrite`.
- Without a headset: inject a fake `navigator.xr` through CDP, hold back the window's frames, and delay fences and frames by a cost per ray. This proves logic and picture, not Quest speed.
- The painting inside VR is not verified on a real Quest yet.

Related: [[webgpu-renderer]], [[shader-compile-time]], [[stability-tiers-and-previews]]
