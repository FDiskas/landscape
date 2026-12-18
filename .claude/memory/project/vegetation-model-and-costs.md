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
- Tree structure, trunk flare and ecology gates: see [[tree-structure-and-ecology]]. Placement is already implicit (3x3 hashed cells per sample); no architecture change is justified.
- Vegetation share of frame (1600x900 Mac, forest=0 flowers=0 for off): landing 24 %, highlands 6 %, meadows 31 %, alpine 17 %, fjord 3 %, low camera in forest 79 %.

### Why
- Ablation by stubbing each part, alternating runs, medians (Dec 2026, after the structure pass): model trees 59 % of frame in the forest-edge test scene (22 % meadows, 7 % landing), shrubs 10 % (14 % meadows), heightfield crowns 11 % (5 % meadows, 14 % landing), grass blades 0 % in all three. Tightening the tree cull gave no measurable gain.
- Structure pass cost: +11 % in the forest-edge test scene (79 % vegetation), 0 to 1 % in the five acceptance scenes. 5K export of that test scene loses the headless GPU process on HEAD and before; 4K and 5K of the other scenes pass, double export is byte-identical, tile seams equal JPEG block edges.
- Rejected: baking forest noise into heightTex.b (23 m texels cannot hold 55 m groves, needs noise in the bake pass); species clustering per trunk (one more fetch per tree); tighter `flank` slope gate (user asked for fjord flank stands).
- Machine drift is 10 to 20 % between runs; only alternating A/B of static builds is valid (`bun build --public-path=./`, python http.server).

### How to apply
- A raise of tree count or reach needs the bound (`plantBounds`) and the cull to follow, or rays step into crowns.
- `patch` is reserved in GLSL. New uniforms need no registration (looked up by shader name).
- Next biggest fake: needles are not resolved (crowns are smooth shells with noise), far forest is still a dark mass with larch dots, forest floor has no understory plants taller than moss, trunk bark is plain.

Related: [[tree-structure-and-ecology]], [[volumetric-foliage-trial]], [[renderer-gotchas]], [[footprint-lod-audit]]
