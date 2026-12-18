---
name: cloud-genera-model
description: The ten WMO cloud genera as a typed table (cloudGenera.ts), how they map to the volume shell and the sky-dome veils, the light coupling, and test traps
keywords: [clouds, genera, cirrus, cirrostratus, altostratus, nimbostratus, cumulonimbus, optical depth, sunDiffusion, ambientCut, dome veils, anvil]
source: user cloud-physics task, 2026-12-18 (user chose "full new render paths")
updated: 2026-12-18
---

### Rule / Fact
- `src/engine/cloudGenera.ts` holds `CLOUD_GENERA` (altitude, extinction, thickness, cover range per genus), `opticalDepth`, `directLight`, `shadowSharpness`, `ambientReduction`, `limitCoverage` and `resolveCloudSky`. Tests: `cloudGenera.test.ts` (`bun test`).
- `resolveScene` (settings.ts) calls `resolveCloudSky`; the cover-driven layer/dark/towerShift logic moved there from the shader. Uniforms: `cloudCoverage` (low layer, after clamp), `cloudTowerShift`, `cloudSolid`, `cloudDensity`, `cloudAnvil`, `cloudIce` (Ci, Cc, Cs), `cloudMid` (Ac, As), `cloudSunDiffusion`, `cloudAmbientCut`. The old `cirrus` uniform is gone.
- Shell (volume) genera: Cu, Sc, St, Ns, Cb. St and Ns set `cloudSolid` (no gaps, flat); Ns and Cb raise `cloudDensity`; Cb makes the shell `CUMULONIMBUS_SHELL_KM` (6 km, real tops 12-16 km are not drawn) and adds an anvil slab (`CLOUD_ANVIL_*`). Lighting height uses `shellScale` so a tall shell keeps the standard-shell look.
- Dome genera (sky.ts `skyVeils`): Ci, Cc, Cs, Ac, As. Opacity comes from the zenith optical depth (table extinction x thickness, injected into GLSL by cloudConstants.ts), cover only places the cloud (`skyCover`). The sun disc is lost faster than the sky (`SUN_DISC_EXTINCTION`).
- Ground light: `cloudShadow` multiplies by `exp(-sunVeilDepth())` (Cs, Ac, As only; Ci and Cc cast none). `sunShadow()` fades terrain/tree shadows with `cloudSunDiffusion` (As, St, Ns). `overcastSky` is scaled by `1 - cloudAmbientCut` (Cs, As, St, Ns, Cb) and brightens with As cover.

- Storm form: a cumulonimbus sky keeps the preset's layer (puffs), a weaker tower bias (`mix(.9,.5,cloudAnvil)`) so tower heights differ, Cb cover max .7, shell 4.5 km, extinction 120. More cover there must not become a stratus deck.
- Lifted layer: `cloudHigh` (frameUniforms.ts, from the Cloud height slider: .5 km to 3.5 km) makes the shell 30 % as deep, elements `CLOUD_HIGH_SCALE` (.3) as big, cover x `CLOUD_HIGH_COVER` (.42), no towers.
- A sheet with cover under 1 is cut higher (`sheetCut`), so stratocumulus at cover .65 shows sky gaps. Puff size varies by region (`smallRegion`, `lobes`).
- Cost (1000x560, median ms, A/B x3): gallery storm 18.5 -> 21.3 (+14 %, the old one was a wash with no structure), golden .65 16.5 -> 17.5 (+5 %), height 4 km 15.8 -> 14.0 (-12 %). Tried without gain: shell 3 km, sun march depth cap, `CLOUD_MAX_STEPS` 170. Kept: step growth .014, march stops at transmittance .025 or when haze hides the cloud (`CLOUD_HAZED_OUT`).

### Why
- Rules from the user: high ice cloud never opaque or 100 % except Cs, cover decoupled from opacity, Cs direct light 85-95 % with sharp shadows, As diffuses, Ns and Cb leave 0-10 %.
- Presets stay near their old look: noon and golden renders are almost unchanged; storm becomes Cb (darker, smoother base); fog >= ~1 with Clouds .5 is stratus, Clouds 1 is nimbostratus. Cs and As only show when the Clouds slider is above about .5 and .72.

### How to apply
- `patch` is a reserved GLSL word: it broke the shader and Chrome exited with no error. Compile a dumped shader alone (`traceShader("solid")`, prefix `#version 300 es`) in a CDP page to read the info log.
- Headless Chrome harness: `--enable-logging` or `--disable-gpu-watchdog` made even the baseline close its socket after 30 s. Use the plain flags from [[cloud-model-and-costs]]'s harness.
- D3D inlines call sites: `sunVeilDepth` is added to every `cloudShadow` call site (5) and `skyVeils` to two `skyRadiance` sites. Not measured on Windows; time the link there before shipping.

Related: [[cloud-model-and-costs]], [[shader-compile-time]]
