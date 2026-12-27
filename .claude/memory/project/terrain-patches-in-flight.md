---
name: terrain-patches-in-flight
description: How flight goes on while the next terrain patch bakes, the region map that shows the same land from high up, and what was measured or rejected
keywords: [flight, freeze, stutter, recentre, patch, region map, regionRelief, terrainPatches, patchShare, descent, performance, startup]
source: user performance request, Dec 2026
updated: 2026-12-27
---

### Rule / Fact
- `app/terrainPatches.ts` bakes the next 96 km patch while the view flies on with the old one, then moves the camera onto it (`engine/patchFrame.ts`). It starts at 60 km altitude, or 10 km from the patch centre, and aims ahead of the flight.
- `Frame.patchShare` (0..1) says how far the baked patch shows. At 0 the globe is drawn from the region map. `showsPatch(frame)` is the one test for "needs baked terrain".
- `engine/regionRelief.ts` draws a 448 km map with the same `BAKE_TERRAIN` program (`regional: 1`), so land from high up and near matches. It lies in the rows below the Earth map in one texture, because WebGPU has no texture slot left.
- The region map fades in from 170 to 60 km altitude. Live frames draw 128 rows each (`advance`), stills finish it at once (`complete`).
- New land fades in over the old land ([[gallery-flight]]).
- A jump, preset or setting change still waits for its own patch (`TerrainPatches.reset`).

### Why
- Drawing stopped for about 0.7 s at each new patch: 2.8 s of a 5 s flight at 15 km. Now none.
- One patch costs about 190 ms of GPU in pieces of 10 ms, plus 330 ms in the water worker.
- The globe had its own noise mountains, so shapes changed beyond recognition on the way down.
- Rejected: tracing only the local view or only the globe per ray between 12 and 22 km. It afforded no more pixels and put specks on lakes.

### How to apply
- Give bake work to the GPU only when `hasRoom()` says so. A piece per tick filled the queue and made frames 174 ms long.
- Read the ground height before `prepare` returns true: it installs the new patch at once.
- Rivers and routed lake levels exist only in the baked patch, so rivers still appear near 22 km.
- Presets carve the land by design: a fjord preset turns real inland into islands below about 100 km.
- Before a timing run, read `ioreg -r -d 1 -c IOAccelerator` ("Device Utilization %"). At 98 % the same build ran three times slower; at 0 to 12 % runs agreed.

Related: [[real-earth-globe]], [[webgpu-renderer]], [[stability-tiers-and-previews]]
