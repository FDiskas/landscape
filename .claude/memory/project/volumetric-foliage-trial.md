---
name: volumetric-foliage-trial
description: Tree crowns are a user setting (Solid default / Volume) built as two programs from one trace source with #ifdef FOLIAGE_VOLUME; volume is slower; how the variant is built.
keywords: [trees, foliage, volume, crowns, clouds, performance, compile, ifdef, FOLIAGE_VOLUME, crowns setting]
source: user decision (could not choose between solid and volume crowns, asked for a setting)
updated: 2026-12-17
---

### Rule / Fact
- `settings.crowns` (`CrownModel`: `"solid"` | `"volume"`, default solid) selects the crown model. UI: Adjust → Tree crowns. URL: `crowns=`.
- `traceShader(crowns)` in `src/engine/shaders/trace.ts` (it joins the chunks in `shaders/trace/`) prepends `#define FOLIAGE_VOLUME` for volume. The renderer builds one program per model lazily (`tracePrograms`), so the first switch to Volume compiles ~20 s in the background.
- Volume crowns: near model trees (TREE_MODEL_RANGE) are foliage density that the ray crosses and gathers; far trees stay the solid crown heightfield. Shrubs are solid in both.
- Volume is slower: compile about +4.7 s, refine to 40 samples about +30%.

### Why
- The per-sample tree evaluation (3×3 cells × whorl math) is the main cost; a volume needs it at more points. Cost did not change with step size, shadow steps or early ray stop; likely cause is the larger state in the march loop.
- Clouds are cheap because density is texture lookups. A real speed gain needs tree shapes baked to a 3D texture.

### How to apply
- Edit shared code once; volume-only code sits in `#ifdef FOLIAGE_VOLUME` blocks. Compile and check both variants (`dump-glsl` with `solid|volume`).
- Never put a preprocessor directive inside a `/* */` comment, and never a comment after `#else`/`#endif` from `diff --ifdef`: fxc fails with "'*' : syntax error".
- Volume conifer trunk must taper to its top (`CONIFER_TRUNK_TOP`, `pow(1-q.y/top,.7)`) or cut trunk tops show as dark specks in the sky.
- Timing in headless Edge is noisy (compile ±2 s, refine ±5 s). Repeat and compare in the same run.

Related: [[shader-compile-time]], [[renderer-gotchas]]
