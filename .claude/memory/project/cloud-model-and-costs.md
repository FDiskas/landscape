---
name: cloud-model-and-costs
description: How the cloud layer is built now (base height, type per preset and per Fog value, sheets vs puffs, cirrus streaks, lighting, evolution), what it cost, what was rejected, how clouds were timed on this Mac
keywords: [clouds, cloudBody, traceClouds, base height, dew spread, cloudType, powder, streets, evolution, performance, probe]
source: user cloud task, 2026-12-18 (clouds against nature rules)
updated: 2026-12-18
---

### Rule / Fact
- Cloud code is in `src/engine/shaders/trace/clouds.ts` (`cloudBody`, `cloudDetail`, `traceClouds`, `sunOpticalDepth`); `cloudShadow` is in `cloudShade.ts`; the cloud constants are in `cloudConstants.ts`. Layer height is in `src/engine/frameUniforms.ts` `cloudLayerUniforms`.
- Cloud weather = `cloudWeather(preset.cloudType, settings.fog)` in settings.ts. Preset `dewSpread`, `tower` (0 humilis, 1 congestus), `layer` (0 cumulus, .6 stratocumulus, 1 stratus), `dark`. Fog value is air at its dew point: `smoothstep(.25, 1.1, fog)` pushes `layer` up (max with the preset), `tower` to 0, dewSpread to 1.5 (low base), bases grey (dark >= .55). So high Fog = stratus whatever the Cloud slider says; the slider only sets amount.
- Shell depth per weather (not fixed): sheet 0.8 km, puffs 2.0 + 0.6*tower km. Base = `min(old height, max(valley floor + dewSpread*125 m, share*peak))`, share .72 for cumulus, .6 for sheets, + the Cloud height slider.
- Shader (`cloudBody`, `cloudDetail`, uniform `cloudLayer`): layer mixes the coverage map (few gaps), a broad soft `sheet` body in place of isolated puffs, a deeper top (.5 of shell, swelling), softer carve and rim. Presets: dawn .65, golden .55, bluehour .5, sunset .35, night .3, others 0; morning/noon tower .15 (humilis).
- Cirrus is a sky-dome veil (`cirrusDepth` in `skyVeils`, sky.ts): streaks along the wind, 4x narrower across it, warped into hooks. The ten-genus model is in [[cloud-genera-model]].
- Weather map: `local` noise is stretched 2.2x along the wind (streets). Tops come from the map and `cloudTower`; the base stays level (offset 40 m).
- Light: powder (darkens thin sun-facing edges), multiple scatter paler than the beam, blue-grey cool fill in the lowest 22 % of the layer.
- Shape evolves with `cloudEvolve` (km of vertical noise slide per second of animation); at time 0 it is a no-op, so stills are unchanged.
- Form follows sky cover (resolved in `resolveCloudSky`, cloudGenera.ts, into the `cloudLayer`, `cloudDark`, `cloudTowerShift` uniforms; `cloudHumidity` is in `trace/sky.ts`): cover < .3 small broken puffs, .4-.6 taller sculpted, > .7 deck with dark thick bases. Humidity = Haze above 1 and Fog; it lowers and softens the base and adds forward aerosol glow.
- Base: rises `CLOUD_BASE_RISE` of the shell so virga columns (`CLOUD_VIRGA_KM` streak noise, only in the base slab) can hang to the shell floor; undulates at three scales; ridges below lift it. Terrain: `cloudClearance` thins cloud near ground and walls; the 3 extra wall taps run only for the primary march (footprint < `CLOUD_WALL_FOOTPRINT_KM`), not the light march or shadows.
- Edges: `cloudDetail` subtracts a .15 km octave near the boundary (fades out by 8 m footprint). `cloudShadow` uses `cloudShadowDensity` (billow-bitten edges, .12 km footprint), not `cloudCoarse`.
- Light: stronger powder (`1-exp(-7d)`, .75), cavity contrast, slate fill from `overcastSky` halved with `skyLight`, water-tinted bounce near lakes, silver lining from `hg(mu,.93)` grows at low sun.
- Measured (A/B, 1600x900 highlands, median ms): +3 to +15 % per sample; luma morning -4 %, dawn -4 %, golden -4 %, storm -3 %, summer +2 %, fog-high +13 % (deck is more continuous). An `overcastSky` fill at full strength made decks brighter: it can reach 2x `skyLight`.

### Why
- Bases at 0.4 and 0.6 of the peak height filled the sky with a dark lid and moved landing/alpine brightness by -15 %/+14 %. 0.72 (about 0.45 km lower than before) was kept; landing still reads -7 %, because the flat bases are darker.
- Cost (trace pass per sample, 1600x900, Mac Metal): clouds are 14-34 % of the pass. Primary march 13-20 %, reflected clouds 3-14 % (water-heavy views), cloud shadow 0-3 %. Even at Clouds 0.12 (almost clear sky) the march cost 17 % in the fjord: empty-sky steps are the waste.
- Cool fill coefficient is sensitive: .25+.3*dark made storm +13 % brighter, .11+.13*dark gave -1 %.

- Humilis needs a shell about 2 km deep: at 1.4 km the billows (1.9 km noise) were wider than the cloud was tall and the cauliflower tops went smooth. A sheet needs only carve x(1-.3 layer): x(1-.65) gave smooth lens shapes.
- Measured (A/B, 4 rounds, 1600x900 highlands, min ms): humilis, sheet and fog scenes 10-25 % faster (shallower shell); storm unchanged. Mean luma: morning -10 % (fewer cloud mass, bluer sky), dawn +11 %, fog-high overcast +19 %, summer +4 %, storm 0, golden +1.5 %.

- Rejected (no gain, A/B 2 rounds x 5 scenes, -2.4 % to +2.2 %): skipping the empty air above each column's cloud top, and a 6-step sun light march. The cost is in the dense steps and the light march, not in empty air.

### How to apply
- Time with a headless Chrome CDP script (load the hash, wait for main[data-refined=true]): read back 1 px of the float target with `readPixels(..., FLOAT)` after every trace `drawArrays`; `finish()` and default-framebuffer reads do not wait on Metal. Use the first 40 draws, median.
- Probe builds: `bun build --define:IDENT` does not substitute plain identifiers; `process.env` is undefined in the browser. Patch the bundle with sed instead. Never start a test server with `| head`: the pipe closes and kills it.
- Backticks inside GLSL comments break the TS template literal.

Related: [[footprint-lod-audit]], [[renderer-gotchas]]
