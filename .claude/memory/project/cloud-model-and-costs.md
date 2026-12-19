---
name: cloud-model-and-costs
description: How the cloud layer is built now (base height, type per preset and per Fog value, sheets vs puffs, cirrus streaks, lighting, evolution), what it cost, what was rejected, how clouds were timed on this Mac
keywords: [clouds, cloudBody, traceClouds, base height, dew spread, cloudType, powder, streets, evolution, performance, probe]
source: user cloud task, 2026-12-18 (clouds against nature rules)
updated: 2026-12-19
---

### Rule / Fact
- Unified three-layer spherical cloud system (`weather.ts`, `clouds.ts`, `cloudShade.ts`, `cloudConstants.ts`, `frameUniforms.ts`): low/convective volume (`[cloudBase, cloudTop]`), mid shell (`cloudMidAltKm`, Ac/As), and high shell (`cloudHighAltKm`, Ci/Cc/Cs), depth-sorted front-to-back in `compositeAllClouds` from ground to orbit with no local/orbital switch.
- `weather.ts` (`sampleWeather`) drives latitude belts (ITCZ, subtropical highs, mid-latitude storm tracks), DEM west-coast marine stratocumulus, arid-land suppression, C-infinity analytic Rossby cyclones (CCW in NH via `cross(gradP, ecef)`, CW in SH via `coriolis`), and a world-fixed `weatherAnchor` ECEF local bias (preserved across flight recentering in `viewport.ts` so moving the camera never crawls or pops clouds).
- Non-repeating coordinates and distance merging: `cloudBody` and `cloudDetail` use orthogonally rotated (`CLOUD_ROT3`), decorrelated isotropic warps (`isotropicWarp` from separate rotated `.g` samples) and fade billow/wisp/micro octaves by pixel footprint into their statistical mean, handing over to synoptic macro bands in orbit.
- Orbital step cap: in `traceLowClouds`, cap `ds` with `min(baseDs, max(shellSpan / 8, 0.14))` above 20 km altitude so 2–7 km shells are never skipped at 6,500 km distance.
- Cross-layer shadows: `highLayerShadow` shades mid/low/ground; `midLayerShadow` shades low clouds and ground; `cloudShadow` reuses one `sampleWeather` call for local terrain, water, fog, and orbital globe.
- Measured (Highlands storm 9.78 km repro, Mac Metal, 1px canvas readPixels median): desktop 1440x900 68.9 ms -> 63.8 ms (-7.4%); phone 390x844 DPR 2 64.2 ms -> 54.8 ms (-14.6%).
- Early-out cloud occlusion (`frame.ts`, `globe.ts`): when `eyeAlt > max(cloudTop, maxHeight) + 0.4` and `cloudBase > maxHeight + 0.15`, `renderLocalView` evaluates `evaluateAllClouds` in stage 0 of a 2-stage single-call-site loop and skips terrain, water, globe, and fog when `cloud.a <= CLOUD_OPAQUE`. `cloudBody` exports `macroWarpOut` so `cloudDetail` reuses it without 2 extra 3D texture taps.
- Cloud weather = `cloudWeather(preset.cloudType, settings.fog)` in settings.ts; `storm` preset enables cirrus outflow (`0.45`) and flanking altocumulus alongside localized Cb storm towers and downwind anvils (only atop active convective cores, never a flat sky blanket).
- Layer altitudes (`cloudLayerUniforms` in `frameUniforms.ts`): `cloudBase >= terrainAnchor + 0.35 km`, `cloudTop <= 13.5 km`, mid and high shells stay separated across `cloudHeight` `-1..4 km`.

### Why
- Bases at 0.4 and 0.6 of the peak height filled the sky with a dark lid and moved landing/alpine brightness by -15 %/+14 %. 0.72 (about 0.45 km lower than before) was kept; landing still reads -7 %, because the flat bases are darker.
- Cost (trace pass per sample, 1600x900, Mac Metal): clouds are 14-34 % of the pass. Primary march 13-20 %, reflected clouds 3-14 % (water-heavy views), cloud shadow 0-3 %. Even at Clouds 0.12 (almost clear sky) the march cost 17 % in the fjord: empty-sky steps are the waste.
- Cool fill coefficient is sensitive: .25+.3*dark made storm +13 % brighter, .11+.13*dark gave -1 %.

- Humilis needs a shell about 2 km deep: at 1.4 km the billows (1.9 km noise) were wider than the cloud was tall and the cauliflower tops went smooth. A sheet needs only carve x(1-.3 layer): x(1-.65) gave smooth lens shapes.
- Measured (A/B, 4 rounds, 1600x900 highlands, min ms): humilis, sheet and fog scenes 10-25 % faster (shallower shell); storm unchanged. Mean luma: morning -10 % (fewer cloud mass, bluer sky), dawn +11 %, fog-high overcast +19 %, summer +4 %, storm 0, golden +1.5 %.

- Rejected (no gain, A/B 2 rounds x 5 scenes, -2.4 % to +2.2 %): skipping the empty air above each column's cloud top, and a 6-step sun light march. The cost is in the dense steps and the light march, not in empty air.

### How to apply
- Never finite-difference a trilinear 3D texture (`noiseTex`) to warp coordinates: piecewise-constant gradients stamp rectangular tile blocks. Use analytic derivatives (`rossbyPressure`) instead.
- Never use a single `noiseTex` sample's `.rgb` as a 3D warp vector: `R/G/B` are positively correlated Worley/Perlin densities that shear clouds diagonally along `(1,1,1)`. Use decorrelated `.g` samples from rotated octaves (`isotropicWarp`) and `normWorley` to center `noiseTex.g` (~0.48) into `0..1`.
- Never cache an absolute swirled ECEF position across ray steps (it smears clouds along rays); cache only the slow synoptic tangent `swirlOffset` and apply it to each step's exact `ecefHere`.
- Avoid divergent step-back `continue` branches inside `traceLowClouds` (added +12 ms on Metal).
- Time with headless Chrome CDP (`<main data-refined="true">`) using 1 px canvas `readPixels` after fullscreen resolve draws.
- Backticks inside GLSL comments break the TS template literal.

Related: [[footprint-lod-audit]], [[renderer-gotchas]]
