---
name: vr-depth-panel
description: Why true scale looks flat in VR; Depth and Eye distance sliders in the headset; one distance formula for mesh and lightning; input, limits, fake-headset check
keywords: [vr, depth, stereo, flat, panorama, eye distance, ipd, slider, panel, controller, pinch, thumbstick, parallax]
source: user request, 2026-12-26 (VR looked like a panoramic picture)
updated: 2026-12-26
---

### Rule / Fact
- VR draws a real depth mesh for each eye. At true scale it still looks flat: measured shift between the eyes is 0 px over most of the gallery views, because the land is hundreds of metres to kilometres away.
- **Depth** (0 to 1, default 0.7) draws far things closer along the same direction, in the same order (`drawnMetres` in `vr/depthScale.ts`). **Eye distance** (1 to 20 times, default 1) moves the scene against each eye (`RoomAnchor.roomFromSceneFor`), so panels in the room stay in place.
- Both are only uniforms and matrices: no new rays, and stored pictures work.
- `VrPointers` reads controllers and hands, `PanelControls` holds the behaviour, `PanelLayout` the places, `ControlPanel` draws. A press opens the panel, a press outside closes and saves it (localStorage). The same panel has the gallery and Exit VR ([[vr-gallery]]).

### Why
- A new terrain mesh was rejected: at true scale it looks just as flat, and it loses trees, clouds and water.
- Only wider eyes were rejected as the main tool: near ground limits them in low scenes, and the land looks like a model.
- Wide eyes over near ground strain the eyes, so `mostEyeDistance` limits them by the nearest ground (`VrPicture.nearestKm`).

### How to apply
- The formula exists twice: in TypeScript and as `DRAWN_DISTANCE` in `shaders/vr.ts`. Change both. Everything drawn into the scene must use it, or the depth test hides it wrongly.
- A large flat shape in the scene (the bolt) needs a grid of vertices, because the formula bends it.
- `Panorama.nearestKm` waits for the GPU, so it reads the coarsest distances once.
- The picture has one viewpoint: high values and large head movements stretch the edges of near things. Only new rays would help.
- Fake-headset check: a gallery link needs its complete state (Moraine Lake and Big Sur also have a water model), or no stored picture opens. `chrome-headless-shell` on Windows has no `dxcompiler.dll`, so WebGPU fails there; the full puppeteer Chrome with `--headless=new` paints a scene live.
- Comfort, the default of 0.7 and the reading size of the panel are not checked on a real Quest.

Related: [[webxr-vr]], [[vr-lightning]], [[vr-stored-pictures]]
