---
name: footprint-lod-audit
description: Audit of footprint LOD in trace.ts (water normals, clouds, terrain): what already exists, measured upper bounds of what is left, and what was tried and dropped
keywords: [lod, footprint, water, glitter, speckle, clouds, performance, profile, upper bound, sun disc, reflection]
updated: 2026-12-17
---

### Rule / Fact
- Footprint LOD already exists: `waterNormal` fades ripple, swell and wave octaves by mip level of the footprint `fp` (stretched along the view, `waterStretch`), converts the lost variance to roughness (`lostSlope`, `sigma`, averaged Fresnel), widens the reflection `cone`, and calms ripples with distance. Cloud noise reads mips by `fp`; grass and turf variation fade by `fp`.
- Upper bounds, measured by deleting the feature (Mac, Metal, 1600x900, frame = trace + finish): all ripple/wave octaves 1-2% of frame time; billow + wisp cloud detail 1-5%; reflected clouds 1-9% (highlands 9%); all terrain shading 12-17%; all clouds 10-31% (highlands 31%). The reflection terrain march: 130 -> 65 steps saves 1-4% but darkens the image 2-5% (rays end early), 40 steps 10%.
- So a footprint LOD of the octaves cannot show against the 1-1.5% A/B noise floor. No commit was made for it.

### Why
- Far water at 40 spp (live view) and at 24 spp (High export) is smooth; the speckle seen at 8 spp (Draft) is the per-sample hit or miss of the reflected, sunlit cloud edge. In the regression scenes the sun is veiled by cloud, so widening the reflected sun disc (flux-preserving, `sunDiscSeenThrough`) changed no pixel: rejected.
- Blue-noise tilt of the water's unresolved slopes did not reduce it either ([[blue-noise-sampling]]).

### How to apply
- Do not spend a pass on water or cloud octave LOD for speed. If frame time is the goal, the levers are the cloud march (10-31%) and terrain shading (12-17%) as a whole.
- Profile by `#ifdef PROBE_*` stubs prepended to `traceShader`, build with `bun build --public-path=./`, serve with `python3 -m http.server`, time with the 1 px readPixels on the canvas draw (the float accumulation draw cannot be read back, so the canvas draw includes the trace). Alternate builds, 3+ runs each; the machine drifts 10-30% between sessions.

Related: [[renderer-gotchas]], [[blue-noise-sampling]]
