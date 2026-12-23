---
name: cloud-genera-model
description: Unified 10-layer WMO cloud model (cloudLayers.ts), Auto weather generator, Auto-to-Manual copy, positive metres-ASL cloudHeight, and shader architecture
keywords: [clouds, genera, cloudLayers, cloudMode, cirrus, cirrostratus, altocumulus, altostratus, nimbostratus, cumulonimbus, optical depth, sunDiffusion, ambientCut, anvil, cloudSunAt]
source: user deploy-readiness cloud rewrite, 2026-12-19
updated: 2026-12-22
---

### Rule / Fact
- `src/engine/cloudLayers.ts` is the single source of truth for all 10 WMO cloud genera grouped by altitude band (`high`: Ci/Cc/Cs >= 6,000 m; `mid`: Ac/As >= 2,000 m; `low`: Cu/Sc/St/Ns/Cb >= 500 m ASL). Each layer stores `enabled`, `coverage`, `baseMeters`, `thicknessMeters`, `density`, `scale`, and `windDirectionDeg`.
- `SceneSettings.cloudMode` (`"auto" | "manual"`), `cloudStorminess` (`0..1`), `cloudHeight` (positive metres ASL, `800..8000`, never negative; legacy km offsets auto-migrated via `normalizeCloudHeightMeters`), and `cloudLayers` (compact URL encoding `Ci:cov,base,thick,dens,scl,wind;...`).
- `Auto` (`deriveAutoCloudLayers`) is a computed view of the same 10-layer model driven by location relief/elevation/aridity, latitude, season, solar elevation, lighting preset, global `clouds`, `cloudStorminess`, and `cloudHeight`. Switching `Auto -> Manual` copies `resolved.derivedCloudLayers` so the sky does not jump.
- Global `clouds` scales every enabled layer's coverage proportionally through `cloudCoverMask` for the thin shells (`clouds.ts`) and `coverThreshold` for the volumes (`cloudStack.ts`), so `0..1` has identical visual meaning across every genus (`0.01` sparse wisps, `0.5` ~50% sky coverage, `1.0` full overcast).
- Global `cloudHeight` shifts all bands together while preserving vertical band separation and enforcing safe terrain clearance (`localPeakEstimateM + 550 m`) so clouds never sit below mountain peaks as a wall.
- High ice layers (`Ci`, `Cc`, `Cs`) and mid layers (`Ac`, `As`) sample km-scale wind-aligned spherical coordinates (`windAlignedCoord`, 13–28 km tiles — never 455 km planetary Worley) with gentle post-scale warp so no giant peach ribbon or marbled swirls appear.
- UI (`src/ui/CloudLayerEditor.tsx`): in Auto the layers are one closed line with the clouds in the sky; it opens into a read-only list. Only Manual shows the editable High/Mid/Low accordions. The user asked for this: an edit must never switch Auto to Manual by itself.

### Why
- The prior `cloudGenera.ts` + `highLayerOpticalDepth` sampled `jetEcef * 14` (~455 km wavelength) with `ICE_SCATTER = 4.0`, producing one opaque peach ribbon across the sky at `clouds = 0.01..1.0`, while `cloudHeight` allowed negative values (`-1 km`) and `0.15 km` presets intersected peaks.
- A single 10-layer uniform model (`cloudCi..cloudCb` + wind vectors) removes Auto-vs-Manual drift and guarantees Cirrus can never drop below 6,000 m ASL.

### How to apply
- `patch` and `smooth` are reserved GLSL words. Never use backticks in GLSL comments.
- Keep one `hazedVolume` call per sky pixel in `evaluateAllClouds` (calling `hazedVolume` 3x adds 60 extra `baseHeight` taps per sky pixel).
- Keep `w1`/`w2` warp samples inside `if (cellKeep > .01)` in `evalAltocumulusTau` so `midLayerShadow` on terrain does not pay for unused cellular warp fetches.

Related: [[cloud-model-and-costs]], [[shader-compile-time]]
