---
name: cloud-genera-model
description: The ten WMO cloud genera as a typed table (cloudGenera.ts), manual cloudType selection, volumetric shape/lighting upgrades, dome veils, and test traps
keywords: [clouds, genera, cloudType, cirrus, cirrostratus, altocumulus, altostratus, nimbostratus, cumulonimbus, optical depth, sunDiffusion, ambientCut, dome veils, anvil, cloudSunAt]
source: user cloud-physics tasks, 2026-12-18 (full render paths + Cloud type selector + lighting/shape realism)
updated: 2026-12-19
---

### Rule / Fact
- `src/engine/cloudGenera.ts` holds `CLOUD_GENERA` (altitude, extinction, thickness, cover range, `name`, `summary`), `SHELL_GENUS_PROFILES`, `resolveManualCloudShell`, `isCloudTypeSelection`, and `resolveCloudSky`. Tests: `cloudGenera.test.ts` (`bun test`, 38 tests).
- Manual override: `SceneSettings.cloudType` (`"auto" | CloudGenusId`, persisted in URL hash `cloudType`, exposed in `Adjust -> Sky` as a grouped `<select>`). `"auto"` follows preset weather + sliders; picking a dome genus clears the low shell; picking a shell genus clears dome veils and uses `resolveManualCloudShell` for natural base/thickness.
- Shell (volume) genera: Cu, Sc, St, Ns, Cb (`clouds.ts`). Wind shear tilts turrets downwind (`CLOUD_WIND_SHEAR_KM`) and pulls the Cb anvil downwind (`CLOUD_ANVIL_SHEAR_KM`). `cloudDetail` uses continuous non-inverting Worley carving (`CLOUD_BILLOW_KM = 1.25`, `CLOUD_WISP_KM = .42`) — never flip `mix(billow, 1.-billow, upper)` or a horizontal mid-cloud seam appears. Micro-erosion acts only inside `rimBand` to avoid edge stipple; virga is capped at `.65` with widened `baseFade` to prevent vertical icicles.
- Cloud lighting (`clouds.ts`, `sky.ts`): `cloudSunAt(altitudeKm)` models altitude-dependent low-sun reddening and curved Earth shadow at negative sun elevation (hoisted at `cloudBase`/`cloudTop`). `sunOpticalDepth` runs `CLOUD_SUN_STEPS = 6` with one `cloudBody` call site (D3D compile rule); step `i == 0` adds billow self-shadowing. `traceClouds` uses 4-octave Mie-to-isotropic multiple scattering, sky ambient occlusion (`skyOcc`), and smooth `hg(mu, .91)` silver lining (avoid `hg(mu, .975)` — it adds sun-cone firefly noise).
- Dome genera (`sky.ts` `skyVeils`): Ci (curved mare's-tail groups), Cc, Cs (dispersive 22° halo), Ac (directional sun-offset self-shading in `skyVeils` only, not `sunVeilDepth`), As. Opacity comes from zenith optical depth (`cloudConstants.ts`).
- Ground light: `cloudShadow` multiplies by `exp(-sunVeilDepth())` (Cs, Ac, As only); `sunShadow()` fades terrain/tree shadows with `cloudSunDiffusion`; `overcastSky` scales by `1 - cloudAmbientCut`.

### Why
- Inverting billow carve near `h = 0.1` flattened contrast into a horizontal seam on Golden hour / Afterglow puffs, and `CLOUD_BILLOW_KM = 1.9` with `* 2.2` clamping produced smooth loaves.
- Rules from the user: high ice cloud never opaque or 100 % except Cs, cover decoupled from opacity, Cs direct light 85–95 % with sharp shadows, As diffuses, Ns and Cb leave 0–10 %, explicit `Cloud type` selector in `Adjust -> Sky`.

### How to apply
- `patch` and `smooth` are reserved GLSL words. Never use backticks in GLSL comments.
- Keep one `cloudBody` call site in `sunOpticalDepth` and keep `sunVeilDepth` free of extra offset taps for D3D/ANGLE shader link speed.

Related: [[cloud-model-and-costs]], [[shader-compile-time]]
