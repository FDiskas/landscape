---
name: cloud-model-and-costs
description: How the cloud layer is built now (base height, type per preset and per Fog value, sheets vs puffs, cirrus streaks, lighting, evolution), what it cost, what was rejected, how clouds were timed on this Mac
keywords: [clouds, cloudBody, traceClouds, base height, dew spread, cloudType, powder, streets, evolution, performance, probe]
source: user cloud task, 2026-12-18 (clouds against nature rules)
updated: 2026-12-19
---

### Rule / Fact
- Unified 10-layer spherical cloud system (`cloudLayers.ts`, `weather.ts`, `clouds.ts`, `cloudShade.ts`, `cloudConstants.ts`, `frameUniforms.ts`): high ice shells (Ci/Cc/Cs >= 6 km ASL), mid mixed shells (Ac/As >= 2 km ASL), and low/vertical 3D volumetric raymarch (Cu/Sc/St/Ns/Cb >= 0.5 km ASL), depth-sorted front-to-back in `evaluateAllClouds` from ground to orbit with one single `hazedVolume` call per sky pixel.
- `weather.ts` (`sampleOrbitalWeather`) returns neutral `coverMod = 1.0` and zero swirl near ground so the 10 editable layers behave predictably with zero redundant DEM lookups, and smoothly blends planetary belts, ITCZ, subtropical highs, arid suppression, and C-infinity analytic Rossby cyclones above 24 km altitude.
- Non-repeating km-scale wind-aligned coordinates (`windAlignedCoord`, 10–28 km tiles) with gentle post-scale warp and footprint-driven distance merging eliminate both giant opaque ribbons and marbled swirls.
- Orbital step cap: in `traceLowClouds`, cap `ds` with `min(baseDs, max(shellSpan / 9, 0.14))` above 20 km altitude so 2–7 km shells are never skipped at 6,500 km distance.
- Cross-layer shadows: `highLayerShadow` shades mid/low/ground; `midLayerShadow` shades low clouds and ground (with `w1`/`w2` warp taps skipped when `cellKeep <= 0.01`); `cloudShadow` runs 2 shadow taps (`CLOUD_SHADOW_FOOTPRINT_KM = 0.32`).
- Measured (Mac Metal M4 Pro, 1px canvas readPixels median):
  - Swiss Alps golden hour (after): desktop 1440x900 **47.3 ms**, phone 390x844 DPR 2 **44.8 ms**.
  - Geirangerfjord golden hour (wide fjord water, after): desktop **57.6 ms** (active GPU clock) / **105.9 ms** (idle headless clock), phone **109.6 ms** (vs prod `land.coders.lt` **104.2 ms** desktop / **121.0 ms** phone on the same wide-water scene; before localhost narrow-wall view was **56.1 ms** desktop / **50.4 ms** phone).
  - Note: macOS headless Chrome shifts Metal GPU clocks between ~2x low-power and boost states across runs; always compare against prod or same-run baseline.
- Early-out occlusion: `evaluateAllClouds` and `traceClouds` skip mid/high layers when low clouds are already opaque (`<= CLOUD_OPAQUE`); water reflections (`stepScale > 1.35`) cap low-cloud steps to 18 with 1 sun step and broadened `reflCone`.
- Cloud height (`settings.cloudHeight`) is always positive metres ASL (`800..8000`, default `2000`, never negative) and shifts bands together while keeping vertical separation and `localPeakEstimateM + 550 m` terrain clearance.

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
