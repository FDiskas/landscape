---
name: camera-above-coast
description: How the eye is kept out of coastal cliffs by running the shader's own GLSL on the CPU, how exact and how costly that is, and which other ways were rejected
keywords: [camera, eye, inside a cliff, land disappears, groundHeight, coastAt, CoastGround, CpuShader, glsl on cpu, eyeGround, lift]
source: user camera-in-cliff task Dec 2026
updated: 2026-12-27
---

### Rule / Fact
- `TerrainBake.groundHeight` knows only the baked heightfield. By an open coast the shader's ground (cliffs, stacks, outcrops) stands up to 38 m higher.
- `SceneRenderer.basis` lifts only the eye, never `camera.altitude`, so links and saved views keep their numbers. `eyeOutOfGround` (`coastGround.ts`) leaves an eye 0.3 m or more above the ground where it is, and brings one from deep inside to 1.7 m. The curve has no jump.
- `CoastGround` runs `EYE_GROUND_FUNCTIONS` (`trace.ts`, entry `eyeGround`) on the CPU with `cpuShader/`, an interpreter on top of the parser in `webgpu/glsl/`. A change in `coast.ts` or `groundDetail.ts` therefore needs no second edit.
- Only `noiseVolume.ts` is a hand-written copy (of `BAKE_NOISE_VOLUME`), for speed. `cpuShader.test.ts` compares the two.

### Why
- User rule: a view that already stands in the open must not move. That rules out an upper bound for the cliff height.
- Rejected: height read back from the GPU. It comes some frames late, so stills, exports, VR and flight would all have to wait for it.
- Rejected: lifting the eye in the shader. `liveView` and `planView` need the same eye on the CPU, and each pass would compile `coastAt` once more.

### How to apply
- Measured against the GPU (9,731 points on the acceptance coast): median 1 to 3 cm off, 99 % within 0.33 m, worst 2.1 m on sheer faces. 472 eyes stood in rock before, none after.
- Cost: about 1.6 ms for each moved frame low over a coast (desktop), nothing for a still camera. Almost all of it is noise texels.
- The interpreter rounds floats to 32 bits on purpose. 470 km from the noise origin (`c.offsetX`) doubles give rock that is twice as far off.
- It cannot do derivatives, cube maps or `discard`. An unsupported call throws only when it is reached: keep `coastGround.test.ts` running after shader edits.

Related: [[coast-form-and-surf]], [[seabed-and-tides]], [[webgpu-renderer]]
