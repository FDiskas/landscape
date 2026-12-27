---
name: vegetation-model-and-costs
description: Colour and light of plants, the normal-tap rule by the sea, what vegetation costs on WebGPU and what was rejected
keywords: [trees, grass, shrubs, crownColour, plantTone, shadeVegetation, normal taps, leaf light, flowers, wind, performance, vegetation cost]
source: user vegetation task, Dec 2026 (material and light first, silhouettes second)
updated: 2026-12-27
---

### Rule / Fact
- One light path: `shadeVegetation` shades modelled plants, tufts and the crowns of distant woods. `plantTone` packs kind and shade, so `crownColour` gives each species up to three kinds.
- Light passes through leaves: the shadow march sums `leavesCrossed` (`LEAF_EXTINCTION`), wood blocks it.
- `sceneGaps` skips the soil for normal taps. Then the height over the soil is unknown, and `atPlant` must switch off the clearance cull. Without it all taps return one bound and plants by the sea get a flat, striped normal.
- Ground between tufts is `turfAt` cushions over `litterColour`. Wild ground uses `tuftColour`, the same as the tufts.
- Wind: `windSway` in `trunkSway`; a paused clock gives one fixed pose.

### Why
- Cost to a finished 1600x900 picture (RTX 4080, WebGPU, GPU time of the trace passes, one run each, alone): coast 10.5 s to 16.9 s, dense alpine forest 1.9 s to 3.7 s. Nearly all of it is the hit pass. The user accepts cost for realism but wants it reported.
- Rejected: a flat colour for distant woods (visible line at the end of the models); wider pine-to-spruce ranges by a larger grid (memory); green moss-like ground cushions (read as paint).

### How to apply
- Flat colour or stripes on a plant: draw the normal, hidden share and shade as colours in a copy of the built bundle first. Do not guess at the shape.
- Machine drift is 10 to 20 % between runs. Time builds one after the other with nothing else on the GPU.
- `patch` is reserved in GLSL.

Related: [[tree-structure-and-ecology]], [[volumetric-foliage-trial]], [[renderer-gotchas]], [[footprint-lod-audit]]
