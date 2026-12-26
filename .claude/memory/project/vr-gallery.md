---
name: vr-gallery
description: Gallery and Exit VR on the panel in the headset; how a scene changes inside a running session, preload, memory limits, switch time, fake-headset test
keywords: [vr, gallery, scene, switch, exit, panel, preload, VrGallery, PanelLayout, decode, quest]
source: user request, 2026-12-26 (gallery with instant scenes and an exit button on the VR panel)
updated: 2026-12-26
---

### Rule / Fact
- `VrGallery` (`src/app/vrGallery.ts`) opens the finished picture of a gallery scene in the running session. The old scene stays until the new one is ready; the change happens at the start of a frame (`advance`). Anchor, weather and lightning start again, so the way the person faces becomes the new camera's direction.
- What VR started with belongs to the page (`VrStage.findPicture`). The gallery never frees it, so the way back takes one frame. A view that is no gallery scene gets a tile of its own, "Starting view".
- After the visit `VrReport.chosenSceneId` makes the page show the scene that was seen last (`onSceneChosen`). `VrLanding` ignores it.
- The panel stays open after a choice, so that a person can look through the scenes.

### Why
- The page's renderer is not used for a change: it would bake terrain and stall the headset. Only stored pictures are quick enough.
- A colour cube takes about 100 MB on the GPU, so at most three exist: start, current, incoming. The other files (33 MB together) only go into the browser's cache.
- Measured on an RTX 4080 SUPER from press to picture: 0.43 s with one face decoded at a time, 0.27 s with three (`DECODED_AHEAD`).

### How to apply
- While a scene opens, frames count as painting for `ComfortPacer`, or the eye pictures would get coarser.
- Without a current stored picture a tile says "Not available": run `bun run vr-scenes` after a new version or a changed gallery view.
- After `session.end()` draw nothing more in that frame (`isLeaving`).
- Fake-headset test: `?device=headset`, a fake `navigator.xr` and `XRWebGLLayer` with framebuffer null, the size set on the context's own canvas; read the canvas right after the frame callback. Panel presses: aim with `PanelLayout` and `placeAround`.
- Not checked on a real Quest: switch time, memory, reading size of the panel.

Related: [[vr-depth-panel]], [[vr-stored-pictures]], [[webxr-vr]]
