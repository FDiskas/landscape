---
name: gallery-flight
description: The flight to a gallery scene on desktops, Skip, when it falls back to the instant change, the cross-fade of new land, and how to record it
keywords: [gallery, flight, skip, play, animation, camera, crossfade, fade, viewFlight, flightPath, landFade, viewBlend, saved view]
source: user request, Dec 2026
updated: 2026-12-27
---

### Rule / Fact
- On desktops a click on a gallery item or the saved view flies there. All settings and the camera change on the way. The camera faces the way it goes. It must end within 1 minute.
- During the flight Play is Skip (also Space). Skip and Reset show the destination at once.
- Instant change as before: phones, headsets, reduced motion, shaders not ready, a bake or export in progress, places under 0.5 km apart (`canFly`, `isWorthFlying`).
- `app/viewFlight.ts` runs the flight, `engine/flightPath.ts` holds the path and `engine/viewBlend.ts` the settings. Land, weather and other settings that cannot blend change once, high up (`Frame.cut`). The next patch bakes in the second half, and the descent waits for it.
- `engine/landFade.ts` notices new land in a moving view and gives the share by which each frame replaces the one before. WebGPU applies it in `shaders/temporal.ts`, WebGL blends over the kept canvas with a fixed share. Normal flight uses it too.

### Why
- The user saw mountains jump when a patch or region map took the place of another.
- During a fade the history is not clamped. Far ground that comes over the horizon then gets streaks, so `risen` in `temporal.ts` takes the fresh light there.
- WebGL cannot turn the picture before along with the camera. With less than 0.3 of each new frame a dive smears for a second.
- A region map that changes above 115 km altitude starts no fade: nobody sees the change, but the fade blurs clouds in a fast climb.

### How to apply
- `Frame.cut` or a new patch key starts a fade. A jump, or a pause over 1.5 s, starts none.
- Both turns of a near flight need many rounds to meet (`FlightPath`). Too few leave a kink of 5 degrees.
- Compass angles near a pole turn fast although the view does not.
- To test, record a Chrome screencast and compare neighbouring frames. Fast change inside a cloud deck is normal.
- One run had gaps of 0.5 s in the descent and the next had none. Repeat a run before you look for a cause.

Related: [[terrain-patches-in-flight]], [[webgpu-renderer]], [[ui-presets-and-performance]]
