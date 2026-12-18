---
name: vegetation-model-and-costs
description: How trees, groves, crown colour, flowers and wind work now in trace.ts, what vegetation costs per scene, and what was measured or rejected in the Dec 2026 vegetation pass
keywords: [trees, groves, crownColour, groveFactor, treeHeight, crownReach, shrubs, flowers, wind, windPhase, performance, plantBounds, Plot, vegetation cost]
source: user vegetation task, Dec 2026 (realism and performance of trees and meadows)
updated: 2026-12-18
---

### Rule / Fact
- `crownColour(species,tone,tips)` (trace.ts) colours every crown: modelled (solid and volume) and heightfield. `foliageColour` stays for distant woods only. Tone sets hue and brightness per tree; tips = fresh growth at the surface. Larch turns gold tree by tree (`turned`).
- Density per tree is scaled by `groveFactor` (55 m noise, `GROVE_DENSITY` .4 to 1.0, fuller in hollows by baked convexity). Ceiling 1.0 on purpose: a higher ceiling raised `plantBounds` cost 8 to 20 %. `treeHeight` is the one height function (treeline stunt .55).
- `Plot` carries `woods` (loosened cover, 0 beyond model range) and `cover` (exact), computed once in `sceneGaps`. `crownReach(r,ground)` culls trees per species and height; `BROADLEAF_REACH` .72 is shared by the cull and the bound cylinders.
- Flowers: patches 20 to 40 m (`flowerDrift`), hue per ~40 m. Wind: `windSway` in `trunkSway`, uniform `windPhase` = clock; paused clock gives one fixed pose.
- Vegetation share of frame (1600x900 Mac, forest=0 flowers=0 for off): landing 24 %, highlands 6 %, meadows 31 %, alpine 17 %, fjord 3 %, low camera in forest 79 %.

### Why
- Ablation (veg test scene): model trees 40 to 60 % of frame, shrub bound loop 11 to 19 %, shrub exact 7 to 10 %, heightfield crowns ~10 %, shadow steps 14 to 5 about 5 %. Tightening the tree cull gave no measurable gain.
- Rejected: baking forest noise into heightTex.b (23 m texels cannot hold 55 m groves, needs noise in the bake pass); species clustering per trunk (one more fetch per tree); tighter `flank` slope gate (user asked for fjord flank stands).
- Machine drift is 10 to 20 % between runs; only alternating A/B of static builds is valid (`bun build --public-path=./`, python http.server).

### How to apply
- A raise of tree count or reach needs the bound (`plantBounds`) and the cull to follow, or rays step into crowns.
- `patch` is reserved in GLSL. New uniforms need no registration (looked up by shader name).
- Next biggest fake: near-tree crowns have no sky gaps in conifers and flat trunks; far forest is uniform dark mass; forest floor has no litter.

Related: [[volumetric-foliage-trial]], [[renderer-gotchas]], [[footprint-lod-audit]]
