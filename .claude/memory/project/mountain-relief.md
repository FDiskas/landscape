---
name: mountain-relief
description: How mountains are built - massifs, erosion, walls, talus aprons - and shaded - gullies, rock series, scree, snow by slope - plus march, fog and hydrology bugs that looked like bad rock
keywords: [mountain, massif, ridge, dolomites, wall, cliff, talus, scree, gullies, ribs, snow, snowline, strata, bedding, march, bisection, stripes, crest, horizon, Elevated]
source: user, 2026-12-22 and 2026-12-23 ("photorealism first"; no visible patterns, no even field of teeth; reference Shadertoy MdX3Rr, ideas only, no code)
updated: 2026-12-23
---

### Shape (bake), in this order
1. `shaders/mountainForm.ts` `massifAt`: massifs about 10 km apart, with open valleys. Each octave of ridges is only as strong as the ridge it grows from, so spurs lead to the main crest. Do not add noise ribs of equal strength everywhere: they made the field of teeth.
2. Stream-power erosion (`fluvial` in `catalog.ts`, .006 for alpine and dolomites) cuts the valleys. `TALUS` in `bake.ts` is its steepest slope. At 1.0 it wears the summits away.
3. `withWalls` (in `EROSION_RESOLVE`) bends the eroded slope into walls. The beds dip and fade along the range, or level lines show.
4. `BAKE_TALUS` fills the hollow at the foot of a wall: average ground minus ground. Tries that searched for the foot of each wall made spikes or buried the walls.
- `massifs` and `cliffs` per landscape in `catalog.ts` say how much of this applies. The region map (past 34 km) has no erosion, so it gets its walls in `BAKE_TERRAIN`.

- `jebelHeight`: sandstone massifs on flat sand, only in the Hisma desert (Wadi Rum). The region is written in `bake.ts` (`texelJebel`) and in `earthBiome.ts` (`hisma`, red sand, few dunes): change both.
- The tree and snow lines of the Rockies lie 0.8 km higher than the latitude gives (`rockiesLiftKm` in `earthBiome.ts`, `regionalWarm` in `globe.ts`).

### Shading
- `gullies.ts`: gullies along the fall line, from 190 m down to the pixel. Isotropic noise on a face looks like crumpled paper. On walls they are shallow (`WALL_GULLIES`), or the wall looks like bark.
- Soil, scree and snow ask for the slope of the whole side (`sideRise`, 190 m), not of one texel. With texel slopes, small steps get rings of turf.
- `screeBelowWalls`: scree lies where a wall stands uphill. Woods stop there.
- `snowAt`: the line follows the height of the mountain (750 m mip), then slope, gullies and side of the sun. No fine noise.
- Low sun: the shade is filled with pale light (`TWILIGHT_FILL`), or rock turns purple.

### Traps
- A hit must be found to a fraction of a pixel (`HIT_BISECTIONS`, adaptive). A coarse hit lies inside a cliff, which then shades itself in dark zebra stripes.
- No stride may be longer than a crest is thick (`crest` in `traceTerrain`, `stride` in `intersectGlobe`), or far summits are cut into slices.
- `waterAt` ends in square cells (188 m) on dry land. Read it through a mip (`FOG_WATER_MIP`) for anything but water itself.
- Open: where the coarse outlet of a basin lies higher than a leak in its rim, a small pool still ends in a straight edge (Dolomites acceptance frame, at the head of the river). It needs a better `sill` in `routeWater`.

### How to apply
- `bun start` serves the bundle from its start and ignores edits. Check that a change is live before you draw a conclusion from a picture.
- Cost against the version before: about 25 % for a still (1280x720, 16 samples, M4 Pro). Live view 95 to 82 fps, still Auto High.

Related: [[renderer-gotchas]], [[footprint-lod-audit]], [[terrain-patches-in-flight]]
