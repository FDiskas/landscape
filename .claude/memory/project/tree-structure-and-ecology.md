---
name: tree-structure-and-ecology
description: How conifer, broadleaf and trunk geometry, shore and flank gates and the forest floor work in trace.ts after the Dec 2026 realism pass, and what failed
keywords: [conifer, whorl, branches, sky holes, trunk flare, broadleaf limbs, shoreline, slope gate, forest floor, trees]
source: user vegetation task Dec 2026 (realistic, not fake trees)
updated: 2026-12-26
---

### Rule / Fact
- Placement is implicit: each sample hashes a 3x3 block of `TREE_CELL` cells (`treeHash`, `trunkPosition`), nothing is stored.
- Conifer (`whorl`, `conifer`): a whorl is a star of 5 to 7 branches (`BRANCH_SHARPNESS`, `BRANCH_GAP`); branches leave level and bend down (`whorlCoordinate`); tiers thin toward the tips; `SKY_HOLE_LEVEL`/`SKY_HOLE_DEPTH` punch sky holes in thin tips; the leader is a spike and the trunk tapers (`CONIFER_TRUNK_TOP`). Volume spruce extinction is 15, because the thinner branches need it.
- Broadleaf: fuller side (`BROADLEAF_LOPSIDE`), three limbs (`broadleafLimbs`), more underside holes.
- Trunk flare: `TRUNK_FLARE_DEPTH` 2.5 m in `trunkBase`, so the ground meets the trunk where it narrows.
- `forestCover`: `SHORE_DENSITY` .45 up to full at `SHORE_WOODS_KM`; flank stands start at the .78 to .84 upness gate and are sparse up to .90 (`FLANK_SPARSE`). `canRoot` keeps trunks out of water and off cliffs ([[coast-form-and-surf]]).
- `forestFloor()` colours the floor under woods; grass blades are skipped there (`FLOOR_BLADE_LOSS`); `FLOOR_SHADE` .82 and a cooler sky tint pool the shade.

### Why
- The old plate-like whorl with round tufts read as solid cones. Star lobes, thin tips and holes gave sky and branch shape for +11 % frame time in a scene that is 79 % trees, 0 to 1 % elsewhere.
- Rejected: sinking the trunk foot (scales crowns, left the wide bare column); full L-system (not tried, cost); fewer trees by a lower density ceiling (raises bound cost, see [[vegetation-model-and-costs]]).

### How to apply
- Backlit and volume views need a look after any change to branch thickness: thin branches turn ghostly in Volume unless extinction follows.
- Test scenes: forest edge low camera (veg), broadleaf and shore grove (meadows seed 7, c.x .45 c.z -3.35 altitude .012 yaw .4832), fjord wall (seed 51147 camera -.8481, -8.9194, altitude .01, yaw -.7).

Related: [[vegetation-model-and-costs]], [[volumetric-foliage-trial]]
