---
name: lowland-land-cover
description: Unified lowland relief, land-cover mosaic (crops/fallow/pasture/tracks/hedgerows), plant-scale flowers, geological rocks, horizon fade, and register-pressure rule in traceTerrain
keywords: [plain, lowland, landCover, fields, hedgerows, forest, flowers, boulders, horizon, register pressure, performance, CANOPY_RANGE]
source: user flat-green-plain realism pass, 2026-12-19
updated: 2026-12-19
---

### Rule / Fact
- `BAKE_TERRAIN` adds gentle multi-scale lowland swells, dry rises, wet hollows, and winding drainage draws strictly where `lowlandShare = (1 - mountainShare) * (1 - texelDune) * land * dry * (1 - texelFjord) * (1 - texelCanyon) * (1 - isArchipelago)`, leaving mountains, fjords, canyons, archipelago, and deserts untouched.
- `src/engine/shaders/trace/landCover.ts` drives one unified world-fixed countryside mosaic (`landWorldKm` anchored to `cloudOriginFrac` + `cloudSeed`) for procedural and Real Earth modes: curved farm districts, irregular parcels (plowed loam, ripening grain, hay meadow, young crop, pasture), rural gravel tracks, hedgerows, and riparian drainage corridors.
- `forestCover` uses rotated/warped two-tap woodland noise plus a zero-struct, zero-hash `corridorTreeCover` (riparian drainage + curved roadside lines). `treeCanopy` hands off over `CANOPY_RANGE` (`0.65..1.15 km`) to crown-textured, normal-bumped `distantWoods`; `TREE_MODEL_RANGE` is `0.24..0.38 km`, and `standMask` prevents isolated 2.5D gumdrops outside modelled range.
- `flowerCover` resolves plant-scale white/gold/muted-clover/cornflower blossoms up close and falls to a 2.2% meadow mean at distance (no purple stains). `boulderDensity` requires steep rock, alpine zone, or rocky banks (zero boulders on flat lowland lawns); boulders get a soil/moss base collar.
- `airBetween` adds an elevation-relative surface boundary-layer airmass term for low grazing rays so flat horizons dissolve softly into horizon air, and `skyRadiance` + `sunShaftUniforms` damp solar glare/shafts with `cloudSunDiffusion`.

### Why
- Inlining `ParcelGrid` (structs + 3 `hashCell` calls) inside `forestCover` pushed Metal's unified `traceTerrain` fragment kernel over the register-spill cliff (`60 ms -> 306..368 ms`). Keeping `evaluateParcelGrid` strictly inside `shadeTerrain` (once per hit) and `corridorTreeCover` zero-struct/zero-hash restored full GPU occupancy.
- Clamping `gaps.soil` in `sceneGaps` shrank raymarch strides on grazing plain rays, causing both 2x slowdown and horizon ray-exhaustion slits. Instead, `airSunShare` skips taps above `maxHeight`, `plantBounds` skips the 3x3 tree loop above `treeClearance`, `nearestTree` culls `r.z >= plot.woods` early, and `march.ts` uses `0.74` stepping beyond `CANOPY_RANGE.y` only when clearance stays steady.

### How to apply
- Never put structs, loops, or `hashCell` calls inside `forestCover` (called across `traceTerrain`, `nearestTree`, and `terrainNormal`).
- Keep `flowerCover` far-field mean <= ~0.03 and keep lowland albedo olive/warm-earth (never high-green neon).
- Test both `crowns=solid` and `crowns=volume` after editing `plantBounds`, `plantField`, `forest`, or `march`.

Related: [[shader-source-layout]], [[vegetation-model-and-costs]], [[renderer-gotchas]]
