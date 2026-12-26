---
name: coast-form-and-surf
description: How the rocky coast works (cliffs, stacks, surf, tree rules), the causes of its march artifacts, and its measured cost
keywords: [coast, cliff, sea stack, surf, foam, swash, shoreline, march, stride, artifacts, walls, trees in water, trees on cliffs]
source: user coast task Dec 2026
updated: 2026-12-26
---

### Rule / Fact
- User rule: no trees in water or on cliffs, anywhere. `canRoot` (`bakeTreeGrid.ts`) checks 8 points around each trunk; the flank gate in `forest.ts` stops stands on slopes steeper than about 38°.
- User rule: no visible patterns (parallel bands, white foam ribbon, regular ripples), and no foam brighter than the sky.
- The coast has two scales. Bays above 200 m are in the baked terrain (`coastalBends`, `bake.ts`). Cliffs, ledges, stacks and shore rocks are in `trace/coast.ts`, added by `groundSample`, because a 47 m texel cannot hold them.
- Surf and foam are in `trace/surf.ts` and follow the real shore distance and depth.

### Why
- `SceneGaps.soil` (height above soil) and `SceneGaps.stride` (safe step) are separate. One shared, capped value drew walls in mid-air on hillsides.
- `rocksWanted` is asked once, at the rock centre. A test per point slices stacks, and 8-bit noise through a steep threshold makes regular teeth.
- Rays that run out of steps show sky: pale strips on far shores. `marchSteps(fine)` and `hurry` (`march.ts`) prevent this.
- `struckWater` takes the hit kind from the sample inside the surface. Without it, pale water sheets hang on cliff faces.
- Rejected: contour-line rock joints (look like scribbles); foam from marbled noise without holes (looks solid).

### How to apply
- Cost on an RTX 4080 SUPER, 1600x900, GPU time per finished picture: coast views about 2 to 3 times the plain-shore version (cove 3.7 s to 11.4 s). First compile and refine at 640x360: 9 s to 13 s.
- After a change to `coast.ts` or `march.ts`, look at a fjord, a cove from above and a hillside behind the coast; the artifacts showed there, not in the main frame.
- Stored posters, previews and VR pictures are keyed by `PREVIEW_RENDERER_VERSION` (package.json version). They keep the old coast until the version rises and `bun run previews` and `bun run vr-scenes` run.

Related: [[shader-source-layout]], [[tree-structure-and-ecology]], [[renderer-gotchas]]
