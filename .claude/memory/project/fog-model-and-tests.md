---
name: fog-model-and-tests
description: How the valley fog is built now (bank, film, slope mist, soft shadow, breathing), why each piece exists, what was rejected, and how fog was measured on this Mac
keywords: [fog, traceFog, slopeMist, fogLayer, bands, god rays, shadow, breathing, performance, export, determinism]
source: user fog task, Dec 2026 (realism of strong fog vs fog off)
updated: 2026-12-18
---

### Rule / Fact
- Fog code is in `src/engine/shaders/trace/fog.ts` (constants in `fogConstants.ts`). Marched bank (`traceFog`, 20 steps, 14 in motion) plus `slopeMist` (closed form at the terrain hit, no steps).
- `fogLayer()` = Fog height x film factor: below fog 0.45 the layer thins to a film on the water (12 % of the setting at fog 0) and density is boosted so it stays a visible line.
- Bank top and patches come from two turned plan lattices plus a 14 km swell (`fogBody`); coverage saturates as `1-exp(-1.1 fog)`, so fog 3 is never a slab.
- Colour comes from `fogHorizonAir` (horizon sky in the ray's azimuth), not from the sky colour along the ray: a downward ray otherwise takes the dark blue of the ground below the horizon.
- Shadow in fog (`fogSunlight`): penumbra grows with distance to the ridge, smeared per sample, floor `FOG_SHADOW_FLOOR`; cloud shade (`cloudShadow`) is read once per ray. Never a hard wedge.
- Fog drifts with the cloud wind at 30 % and breathes (`fogPhase` uniform = clock). Export uses the viewport clock: paused and never played means clock 0, so the same hash gives a byte-identical export.

### Why
- The evenly spaced bands at fog edges were the layer noise squeezed vertically by a fixed factor and read at absolute height. Fix: bend the cut height with the bank's plan noise and fade the veils.
- Vertical streaks on cliff walls came from plan-only noise on steep faces. A height-aware 3D noise fixed it but looked like chopped dashes; the cliff gate (`gentle`, `n.y`) was kept instead. A per-pixel direction from the surface normal draws hairline scribbles: use one fixed direction.
- Rejected: holding sun terms over two steps (0 % gain), shorter fog range (no gain), 16 steps (visible error), reduced-resolution fog (needs a second pass and per-pixel compositing with foliage; not worth it at about 6 ms).
- Fog adds brightness when softer shadow and denser veils replace dark water: trim `FOG_LIGHT_SCALE` and the veil mean to hold scenes within 5 %.

### How to apply
- Screenshot harness gives run-to-run noise in fog (hf rms 2.5 to 3.5): never judge fog grain from one shot; alternate builds for timing (frame time drifts 10 %).
- Test scenes: fjord dawn hash with `fog=` changed; low camera `c.altitude=0.012` for the film; highlands low camera yaw 1.5 for slope wisps.

Related: [[renderer-gotchas]], [[footprint-lod-audit]]
