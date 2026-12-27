---
name: coast-form-and-surf
description: How the rocky coast works (cliffs, stacks, surf, tree rules), the causes of its march artifacts, and its measured cost
keywords: [coast, cliff, sea stack, surf, foam, swash, shoreline, march, stride, artifacts, walls, trees in water, trees on cliffs]
source: user coast task Dec 2026
updated: 2026-12-27
---

### Rule / Fact
- User rule: no trees in water or on cliffs, anywhere. `canRoot` (`bakeTreeGrid.ts`) checks 8 points around each trunk; the flank gate in `forest.ts` stops stands on slopes steeper than about 38°.
- User rule: no visible patterns (parallel bands, white foam ribbon, regular ripples), and no foam brighter than the sky.
- The coast has two scales. Bays above 200 m are in the baked terrain (`coastalBends`, `bake.ts`); on steep land only the bays cut deeper. A lift of the points moves the shoreline and buries saved cameras in land. Cliffs, ledges, stacks and shore rocks are in `trace/coast.ts`, added by `groundSample`, because a 47 m texel cannot hold them.
- `cliffProfile` (`coast.ts`) builds the foot of a cliff: wave-cut platform, talus, fallen blocks, bench, brink. Under water every coast has a wave-cut platform, then a gradual descent ([[seabed-and-tides]]).
- Surf and foam are in `trace/surf.ts` and follow the real shore distance and depth. Thin foam fades as a whole; cut by a threshold it leaves white specks.
- `seaRoughness` (`waves.ts`) calms the lee of the land, so ripples differ between sheltered and open water.
- By the sea the shadow march reaches 340 m (`COAST_SHADOW_REACH`), for cliff shadows on the water.

### Why
- `SceneGaps.soil` (height above soil) and `SceneGaps.stride` (safe step) are separate. One shared, capped value drew walls in mid-air on hillsides.
- `rocksWanted` is asked once, at the rock centre. A test per point slices stacks.
- Rays that run out of steps show sky: pale strips on far shores. `marchSteps(fine)` and `hurry` (`march.ts`) prevent this.
- `struckWater` takes the hit kind from the sample inside the surface. Without it, pale water sheets hang on cliff faces.
- `groundNormal` takes wider taps on a sheer face (`SHEER_FORM_KM`). Ground noise stretches down a face into thin dark columns; they are not shadows.
- Rejected: outlined rock joints (crackle, masonry); contour-line rock joints (look like scribbles); foam from marbled noise without holes (looks solid).

### How to apply
- Cost on an RTX 4080 SUPER, WebGPU, 1600x900, total GPU time until refined: acceptance coast 9.8 s (refined after 25 s), plain shore 3.6 s (13 s). Compare totals at equal size, not pass medians: strips are paced to a fixed time. WebGL first load at 640x360: 65 s against 40 s.
- Call `groundHeight` once, in a loop: eight separate calls took the WebGL load to about 200 s.
- WebGPU accepts GLSL reserved names (`flat`), WebGL does not start with them. `trace.test.ts` checks names; still open `?renderer=webgl` after a shader change.
- After a change to `coast.ts` or `march.ts`, look at a fjord, a cove from above and a hillside behind the coast; the artifacts showed there, not in the main frame.
- Stored posters, previews and VR pictures are keyed by `PREVIEW_RENDERER_VERSION` (package.json version). They keep the old coast until the version rises and `bun run previews` and `bun run vr-scenes` run.

- Rocks: `rayOverSea` lets a ray high over the tallest rock skip the search in `standRocks`, which halves the hit pass by the sea.
- Foam: `c.reach` must change smoothly inside one rock. A rock with a low head (`DRY_HEAD`) has its sides under water, and a hard test there paints a solid white patch on the sea.
- All tiers need the doubled `marchSteps` by the sea. With fewer steps far hills get ragged holes.

Related: [[seabed-and-tides]], [[shader-source-layout]], [[tree-structure-and-ecology]], [[renderer-gotchas]]
