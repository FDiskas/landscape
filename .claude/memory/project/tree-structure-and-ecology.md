---
name: tree-structure-and-ecology
description: How plants are built and placed - baked plant atlas, placement grids for trees, shrubs and tufts, shared stand rules, crowns of distant woods, forest density gates
keywords: [trees, atlas, bakeTree, treeGrid, treeStand, farWoods, shrubs, tufts, grass, conifer, broadleaf, density, shoreline, slope gate, forest floor]
source: user vegetation task Dec 2026 (real plants in every biome, dense forest photo)
updated: 2026-12-27
---

### Rule / Fact
- Shapes: `bakeTree.ts` bakes 14 plant models into one 3D SDF atlas (`TREE_TILE` in `treeAtlas.ts`: conifers, broadleaves, pine, cypress, snag, thicket, shrub, heath, grasses, herb). `samplePlant` makes each plant differ (turn, mirror, width, bent frame, world noise).
- Places: `bakeTreeGrid.ts` fills one RGBA32F texture with three windows of different cell size (`TREE_WINDOW`, `SHRUB_WINDOW`, `TUFT_WINDOW`; tufts have 0.5 m cells). `plantField.ts` has one loop of 9 cells over them.
- `treeStand.ts` (`standAt`, `treeOf`, `treeSeed`, `isThinned`) says which tree stands in a cell. The grid and `farWoods.ts` share it, and `plantWidth` gives both the same crown width.
- Distant woods: past the models `farCrown` finds cone and egg crowns of the same trees on the last cells of the ray, and hands them to `shadeVegetation`. It takes over exactly the trees that `isThinned` drops, so no line shows. The flat tint `woodsColour` is left only for pixels over `FAR_CROWN_RANGE`.
- Stands: one kind rules (`STAND_KM`), and how many conifers a broadleaf stand lets in differs from stand to stand (`MOST_SPIRES`). Openings: `forestOpenings` and the windthrow gaps in `standAt`.
- Density gates in `forestDensity`: slope .74 to .85 upness, shore `SHORE_DENSITY` .72, full at 20 m. Full cover closes the canopy (`standAt`).
- Tufts past `TUFT_RANGE` become `STANDING_STRAW` in the ground colour. `dampCountry` is shared by sward and tufts.

### Why
- The user rejects any visible line where models end. A tint cannot match the models from every angle; the same trees drawn more simply do.
- User photo of dense forest: closed canopy down to the shore and over steep hills. Task text: stands, clearings and dark conifers among lighter broadleaf, never one even carpet.
- Pure broadleaf stands everywhere read as cabbage, and one even mix everywhere loses the stands. The mix must vary.

### How to apply
- Change species, height or density rules only in `treeStand.ts` or `forestDensity`, never in one consumer.
- Limits of the windows are tested in `treeGrid.test.ts`.
- Limbs must end inside leaves: `underDome` in `bakeTree.ts`, `BARE_LIMB` and `LEAST_CLUSTER` in `plantModels.ts`. Without them thick bare limbs show as logs at the side of a crown (user report).
- Low plants near the sea: use `groundHeight`, not `baseHeight`. The coast lifts the ground tens of metres over the heightfield.
- Relief added to a sampled plant must stay below `TREE_SDF_RANGE`, or leaves appear in open air.

Related: [[vegetation-model-and-costs]], [[volumetric-foliage-trial]], [[coast-form-and-surf]]
