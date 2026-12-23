---
name: fog-model-and-tests
description: Fog is cloud on the ground: valley-floor texture, Fog top = top above water, fog weather from sun/wind/cloud, span-sampled march; user rules, causes of the old floating bands, how to test
keywords: [fog, traceFog, fogDensity, valleyFloor, fogWeather, fog top, bands, steam, burn-off, inversion, transmittance, performance]
source: user fog task Dec 2026 (Fjord noon fog 0.19 floated as striped bands)
updated: 2026-12-19
---

### Rule / Fact
User rules (Dec 2026, overrides the older "fog must not read as cloud / lifted off the ground" direction):
- Fog is a cloud touching the surface: base on water and ground, never a floating sheet. Slopes and peaks rise out of it.
- Fog top (`fogHeight`, km in URL, shown as "N m above water") is the top's height above the water, or above the valley floor where no water lies below. Fog (`fog`) is density only. Neither secretly changes the other.
- Fog follows weather: sun burns from top and land first, wind breaks it and pushes it upslope, cold air steams off water, calm clear nights pool it in hollows. One system everywhere (Real Earth included).

Code: `trace/fog.ts`, `trace/fogConstants.ts`, `src/engine/valleyFloor.ts` (CPU grid from the height probe, RG32F 64x64 on `UNIT.valleyFloor`: R valley floor = min within ~6 km, G hollow floor = min within ~2 km, both box-blurred), `src/engine/fogWeather.ts` (`fogWeather` vec4: burn, wind, steam, pooling from sun height, moonlight, Clouds, Ripples, preset storminess). `fogWind` comes from the cloud wind in frameUniforms. Slope mist (`slopeMist`) was removed: one fog volume only.

### Why
- The floating bands came from `fogFloor = max(waterLevel, earth.patchMinElevationKm)`: the DEM patch minimum (367 m at lat 62.1 lon 7.09) is far above the carved fjord water at 0 m. The stripes were `FOG_LAYERS` veil noise squeezed vertically; the straight cuts were a flat ceiling; `fogLayer()` let Fog change the thickness.
- Grain in thin far fog: one sample per 1.5 km step against 0.55 km billows. Fixed by spending steps only on ray spans under the fog ceiling (scouts + interpolated crossings) and filtering noise over half the step (`FOG_STEP_FILTER`). Placing steps alone did not help.
- Density decay and the soft-top depth are fixed lengths (`FOG_DECAY_KM`, `FOG_SOFT_KM`), shore width is fixed (`FOG_SHORE_KM`): any of them scaled by Fog top made the top setting change density.
- Heights in the fog march use `fogAltitude` (adds `earthDrop`); flat-frame heights put far fog above the curved water.

### How to apply
- Check that Fog top only moves the top with a transmittance-only build (return `mist.a` in `renderLocalView`): rays that stay under both tops must give equal values (0.3 vs 0.5 km gave 67.3 / 67.3). Pick tops well above the camera, or the soft top zone differs.
- Frame time is measured per trace draw (1px readPixels hook), alternating A/B static builds; drift is about 10 % between rounds. New fog: faster where both builds fill the view with fog (dawn fjord 25.0 -> 22.5 ms, inside fog 46.3 -> 43.7 ms at 1000x560), about +1.3 ms on the noon reproduction view (the old fog skipped most of it), equal on a 390x844 canvas.
- Evidence of this pass: `.claude/references/fog-pass/` (untracked). The Bash tool runs zsh: `set -- $v` does not split words; put such loops in a `#!/bin/bash` script.

Related: [[renderer-gotchas]], [[footprint-lod-audit]], [[blue-noise-sampling]]
