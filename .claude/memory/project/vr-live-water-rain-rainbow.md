---
name: vr-live-water-rain-rainbow
description: Water, rain and rainbow are drawn live over the still VR picture with one extra texture read; effects map, file format, cost, look rules, test recipe
keywords: [vr, rain, rainbow, water, ripples, effects, effectsTex, stillPicture, viewEffects, vrp, reduced motion, quest, performance]
source: user request, 2026-12-26 (rainbow, water and rain looked painted in VR)
updated: 2026-12-26
---

### Rule / Fact
- Each VR picture has an effects map (RGBA8 cube, 256 px faces): R water share, G rain opacity, B sunlit drops. The camera shader writes it (`viewEffects` in `trace/frame.ts`) and leaves the bow out of the colours when `stillPicture` is 1.
- The mesh fragment shader reads the map once (`shaders/vrEffects.ts`): ripples shift and light the water, threads modulate far rain, and the bow is added as light at an angle from the real eye place, so both eyes see it at infinity.
- `VrRain` draws at most 2400 near drops with real depth where rain covers part of the sky overhead (`surveyPicture`).
- Reduced motion (`calmMotion`) keeps only the bow.
- `.vrp` files start with `LVR2`. `LVR1` files still open: nothing moves and their bow stays painted. Old shares stay so until somebody shares them again.

### Why
- Tracing again for each frame is far too slow on a Quest; moving what is already in the picture is cheap.
- Measured on an RTX 4080 SUPER at 2064×2208: 0.06 ms per eye without effects, 0.11 to 0.14 ms with them. Near drops cost nothing measurable; four wave trains instead of six save about 5 %.
- The big waves and the clouds stay as traced; only ripples move.

### How to apply
- Water moves only above a share of 0.7, or trees at the shore shake.
- Each column of rain noise starts at its own height, or rows show in the falling threads. Strong contrast (over about 0.5) looks like curtains.
- A stored picture has final colours. `withLight` in `shaders/vr.ts` turns the grade back about, adds the bow and grades again; do it only where the bow is visible.
- The map needs 16 samples in a bake (`EFFECT_SAMPLES`), because clouds of drops are grainy.
- After a change of what the map holds, run `bun run vr-scenes`.
- Test: draw `BakedPicture` and `VrRain` in a small page in headless Chrome at two times and look at the difference; land must stay black. For the picture painted in a headset, give `Panorama` a stand-in `TileTracer` with made-up light.
- Not checked: look and frame rate on a real Quest.

Related: [[vr-stored-pictures]], [[vr-lightning]], [[webxr-vr]]
