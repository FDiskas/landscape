---
name: cloud-march-performance
description: Frame rates of the cloud march, step and edge rules that prevent grain, stripes and holes, shadow map lifetime, tries that gave nothing
keywords: [clouds, performance, fps, traceLowClouds, stride, step budget, grain, stripes, shadow map, orbit]
updated: 2026-12-22
---

### Rule / Fact
- `clear` of a `CloudPoint` is a safe stride. Flat outlines overstate the distance: lower `stride` in `CLOUD_FORMS` when a genus shows speckles or holes.
- Every step needs its own random share (`stagger`), or equal strides print horizontal stripes.
- Spread the rest of the step budget over the rest of the ray, or far clouds are cut off.
- From orbit a pixel-sized step passes the whole layer: keep `CLOUD_LEAST_STEPS`.
- `airPath` measures from the lower end of the ray. From the upper end its exponential overflows above about 100 km and every cloud disappears.
- An edge needs at least the width of a ray step (`CLOUD_EDGE_FOOTPRINTS`), or it turns into grain.
- `needsCloudShadow` redraws the shadow map only every half second of cloud time. Every frame costs about 4 ms.

- Regional weather and softer edges (2026-12-22) made a still 4 to 19 % slower than before them (960x540, 12 samples, M4 Pro).

### Why
- Measured (M4 Pro, WebGPU, 1600x900, playing): fair sky 32 fps (35 without clouds), storm 24 fps (43 without clouds); flight at 3 km without freezes.
- No gain when tried: reading the banks less often, shorter strides at storm towers. A height twist for storm towers cost a fifth of the frame rate.

### How to apply
- Frame rates swing by a third with load and heat: compare builds in alternating runs.

Related: [[cloud-model-and-costs]], [[footprint-lod-audit]]
