---
name: webxr-vr
description: VR shows a panorama traced on the page in small-to-sharp levels; Quest memory limits and crash guard, shader-state and depth traps, ngrok, test without a headset
keywords: [webxr, vr, quest, headset, panorama, prerender, cubemap, stereo, progress, ngrok, oculus, blend, pipeline]
source: user decisions in the VR task
updated: 2026-12-22
---

### Rule / Fact
- Nothing is traced in VR. A click on the headset icon makes the page trace a cube map of light around the camera in levels (`panoramaLevels.ts`): 512, 1024, then 1536 px faces (2048 on desktop). VR can open after the first level, always by a second click. In VR each eye draws the last finished level as a depth mesh; distances come from the first level.
- Memory decides on a Quest 3. The first design (1536 px, 8 passes, half float, at once) crashed its browser: 268 MB of textures near the ground, 366 MB in orbit. Now a peak of about 200 and 170 MB. Light is stored in `R11F_G11F_B10F` with noise against banding; samples average in one half-float tile.
- `isHeadsetBrowser` (user agent `OculusBrowser`): lightest page tier, no 8K star map (128 MB).
- `VrSafety` writes the running step to localStorage. A note left at page start means a crash, and VR stops one level earlier for 24 h.
- `ViewportController.prepareVr` holds `busy` while it traces and pauses during VR. Any change of scene, camera or clock discards the panorama.
- `outlookFor`: the horizon stays level, but in space (horizon dip over 25 degrees) the camera's pitch counts. Level, a view from 16,500 km showed only black space.
- WebXR draws through WebGL, so a page that finds a headset starts with WebGL 2. `?renderer=webgpu` turns VR off.

### Why
- User decisions: smallest picture first, progress in words, open VR by click only, no preparation on a PC.
- Sharpening inside VR was rejected: a phone had 218 late frames of 567.
- Drivers build the huge trace shader again for each blend state or target layout (3.5 s on Metal). So it always draws into one `TraceTile`.

### How to apply
- Never await `updateTargetFrameRate` or anything optional before the first frame, and listen for `end` right after `requestSession`: a promise that never settles gives a black headset and no report. Phones lack that call, so they do not show the fault.
- Never set limits for a Quest from Mac speed. Count texture bytes with `OculusBrowser` as user agent.
- Leave one frame between batches, and keep them near 16 ms (`BatchSize`).
- Look the cube up by the interpolated 3D position, not the vertex direction; otherwise outlines bend.
- Draw the mesh with `LEQUAL`: far depth rounds to the cleared 1.0, and `LESS` leaves holes.
- `bun dev` answers 403 to unknown hosts: `ngrok http 3000 --host-header=rewrite`.
- Without a headset: inject a fake `navigator.xr` and `XRWebGLLayer` through CDP and compare with the canvas. This proves geometry and colour, not Quest speed.
- The level design is not verified on a real Quest yet.

Related: [[webgpu-renderer]], [[shader-compile-time]], [[stability-tiers-and-previews]]
