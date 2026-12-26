---
name: render-cost-and-reflections
description: What a finished picture costs on the GPU per part, why faint reflections are followed in some samples only, and which speed-ups were tried and rejected
keywords: [performance, gpu time, reflection, russian roulette, mirrorSequence, adaptive export, max mipmap, ceiling pyramid, ablation, timestamp-query]
updated: 2026-12-26
---

### Rule / Fact
- The mirrored ray was 41 to 58 % of the GPU time of a finished picture (WebGPU, `quality` 3), also in dry scenes: damp stone asks for it with a weight of 1 %. Clouds take 3 to 35 %, sunlit air 2 to 7 %, fog 0 to 10 %.
- `reflectionTraced` (`framePieces.ts`) follows a reflection lighter than `CERTAIN_REFLECTION` in a share of the samples and counts it up by that share. The average does not change, unlike with fewer steps, which darkens.
  - 8x8 pixels decide as one. A GPU saves nothing when some pixels of a group still trace.
  - `mirrorSequence` spreads the followed samples evenly. It must not be `sequence`: the followed samples would then see only a part of the march offsets.
  - Not for VR (`stillPicture`): with 2 to 4 samples the blocks show in deep shade.
- Tiled exports pass `adaptive`, so settled pixels stop. WebGPU only: a WebGL tile target has no `refinement` texture.
- `shadeTerrain` skips sward, fields and blades where `grassCover` is 0; the air in front of fog is skipped where there is none.

### Why
Measured on an RTX 4080 SUPER, 7 gallery scenes, 3440x1440, 32 samples: 58.0 s to 42.4 s of GPU time (-27 %). Worst 16 px block differs by 1.6 of 255. The error against 320 samples stays the same.
- Rejected: `CERTAIN_REFLECTION` .25. No faster, and the block error doubles.
- Rejected: a maximum mipmap of the terrain to skip open air (1 to 4 % of GPU time). It cut a floating piece off a crest in `moraine-lake`.
- The largest gain so far came from the split camera pass: see [[split-webgpu-trace]]. The shares above were measured with the single shader.

### How to apply
- Two equal runs differ by about 1 %. Compare GPU time from `timestamp-query` around the `Trace (` passes, not wall time: the first scene includes about 65 s of shader compile.
- Judge a noisy shortcut against a reference of 10 times the samples, by the mean of 8 px blocks.
- `bun test` translates the shaders but does not validate the WGSL. A shift by a named constant (`v>>BITS`) passes the tests and fails in the browser; a literal works.

Related: [[webgpu-renderer]], [[split-webgl-trace]], [[refinement-pacing]], [[footprint-lod-audit]]
