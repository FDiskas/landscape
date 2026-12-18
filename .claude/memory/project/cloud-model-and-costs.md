---
name: cloud-model-and-costs
description: How the cloud layer is built now (base height, type per preset, streets, lighting, evolution, march skip), what each part cost, what was rejected, how clouds were timed on this Mac
keywords: [clouds, cloudBody, traceClouds, base height, dew spread, cloudType, powder, streets, evolution, performance, probe]
source: user cloud task, 2026-12-18 (clouds against nature rules)
updated: 2026-12-18
---

### Rule / Fact
- Cloud code is in `src/engine/shaders/trace.ts`, section "clouds" (`cloudBody`, `cloudDetail`, `traceClouds`, `sunOpticalDepth`, `cloudShadow`). Layer height is in `renderer.ts` `cloudLayer`.
- One shell, 2.6 km thick. Base = `min(old height, max(valley floor + dewSpread*125 m, 0.72*peak))` + the Cloud height slider. `dewSpread`, `tower` (0 flat layer, 1 congestus) and `dark` are per preset in `LightingRig.cloudType` (catalog.ts). Dawn is a low flat layer, storm is tall and dark.
- Weather map: `local` noise is stretched 2.2x along the wind (streets). Tops come from the map and `cloudTower`; the base stays level (offset 40 m).
- Light: powder (darkens thin sun-facing edges), multiple scatter paler than the beam, blue-grey cool fill in the lowest 22 % of the layer.
- Shape evolves with `cloudEvolve` (km of vertical noise slide per second of animation); at time 0 it is a no-op, so stills are unchanged.

### Why
- Bases at 0.4 and 0.6 of the peak height filled the sky with a dark lid and moved landing/alpine brightness by -15 %/+14 %. 0.72 (about 0.45 km lower than before) was kept; landing still reads -7 %, because the flat bases are darker.
- Cost (trace pass per sample, 1600x900, Mac Metal): clouds are 14-34 % of the pass. Primary march 13-20 %, reflected clouds 3-14 % (water-heavy views), cloud shadow 0-3 %. Even at Clouds 0.12 (almost clear sky) the march cost 17 % in the fjord: empty-sky steps are the waste.
- Cool fill coefficient is sensitive: .25+.3*dark made storm +13 % brighter, .11+.13*dark gave -1 %.

- Rejected (no gain, A/B 2 rounds x 5 scenes, -2.4 % to +2.2 %): skipping the empty air above each column's cloud top, and a 6-step sun light march. The cost is in the dense steps and the light march, not in empty air.

### How to apply
- Time with a headless Chrome CDP script (load the hash, wait for main[data-refined=true]): read back 1 px of the float target with `readPixels(..., FLOAT)` after every trace `drawArrays`; `finish()` and default-framebuffer reads do not wait on Metal. Use the first 40 draws, median.
- Probe builds: `bun build --define:IDENT` does not substitute plain identifiers; `process.env` is undefined in the browser. Patch the bundle with sed instead. Never start a test server with `| head`: the pipe closes and kills it.
- Backticks inside GLSL comments break the TS template literal.

Related: [[footprint-lod-audit]], [[renderer-gotchas]]
