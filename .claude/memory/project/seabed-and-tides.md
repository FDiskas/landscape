---
name: seabed-and-tides
description: How the sea floor under shallow water is built, lit and overgrown, when caustics may show, ground swell, measured cost, and why no shader may place the Earth with asin or atan
keywords: [seabed, sea floor, shallow water, caustics, seaweed, algae, tide zone, sand, platform, swell, webgl coastline, asin, atan, inside a cliff]
source: user seabed task Dec 2026
updated: 2026-12-27
---

### Rule / Fact
- User rule: the bottom is terrain, not a texture. No marbling, no streaks, and no noise scale shared by bottom, foam and rock.
- User rule: caustics show only where direct sun reaches the bottom through clear shallow water. Cloud, cliff shadow, turbid water, depth and low golden sun remove them.
- User rule: under a cliff lie fallen blocks, then a wave-cut platform, then a gradual descent. A sudden drop is for fjords and volcanic islands.
- The floor is the same `coastAt` ground as above the water (`coast.ts`), with `sediment` for sand in the low ground. `traceSeabed` (`seabed.ts`) marches the refracted ray to it; `shadeSeabed` uses the same rock colour functions as dry rock.
- `coastRock` and `seaGrowth` (`terrainShading.ts`) set the tide zones by height: weed, barnacles, black lichen.
- `shallowBed` (`water.ts`) is only for rivers and lakes.
- `oceanTrains` (`waterModel.ts`) adds a ground swell on open coasts; none in calm air, inland or in a fjord.

### Why
- The old bottom was a noise texture, so it had no relation to the rocks above it.
- The global `underWater` lets rays above the water skip drowned stones.
- Caustics fade on steep faces, or they stretch into vertical streaks.
- The sheen of wet coast rock is capped: a glancing sky reflection drew bright slivers in crevices.

### How to apply
- Cost on an RTX 4080 SUPER, WebGPU, acceptance coast, wall time until refined: 960x540 13.2 s (9.7 s before the seabed work), 1600x900 30.0 s (21.8 s before). The sea floor itself is about 0.8 s at 960x540; the other 2.7 s were not split further.
- WebGL and WebGPU bake the same coast (mean 0.014 m apart at 2048²), so the two can be compared there. **Find places on the Earth with `ecefToLatLon` (`earthMap.ts`), never with `asin` or `atan`:** Direct3D's are up to 430 m and 75 m off on the ground, which bakes another coast. `earthMap.test.ts` guards this.
- Land gone but its reflection there means that the camera is inside a cliff: `TerrainBake.groundHeight` knows only the plain heightfield, `coastAt` adds up to about 17 m. Each camera ray then hits at distance 0, which `splitFrame.ts` reads as no hit. Either renderer can do this.
- Check golden light (no caustics), noon (caustics on open floor only) and a cove from above.

Related: [[coast-form-and-surf]], [[shader-source-layout]], [[shader-compile-time]]
