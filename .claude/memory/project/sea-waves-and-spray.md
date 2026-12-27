---
name: sea-waves-and-spray
description: How the sea moves, breaks and foams at rocks and in a storm, the user's rules for it, the causes of its artifacts, and its measured cost
keywords: [sea, waves, swell, chop, storm, foam, spray, breaker, whitecap, rock contact, wet band, play, animation, smear, velocity]
source: user task "water meeting rock" with storm sea, Dec 2026
updated: 2026-12-27
---

### Rule / Fact
- User rules: foam and spray are volumes like clouds, never shells. Crests travel, foam is born where water breaks, thins to lace and dies. No glowing blobs, no repeated ripples, no texture that slides over rock. Pause freezes all of it.
- `seaSpectrum.ts` gives 26 sharp-crested waves (swell and chop) and 18 short wind waves as uniforms. Everything follows from the scene time; there is no stored state, so scrub, pause and links show the same sea.
- `BAKE_SHORE` (`trace/waves.ts`) draws depth and distance to rock once per camera place. `BAKE_WAVES` draws per frame: x height, y foam cover, z top of the spray, w its density.
- Foam age is the time since the last crest passed that parcel of water. `seaFoam.ts` looks its pattern up at the parcel, so it rides on the waves.
- `seaSpray` (`trace/spray.ts`) marches spray and standing foam with light per step.
- `seaVelocity` goes through the free statistics channels of a live frame to `temporal.ts`.

### Why
- Without the speed of the water, Play reused earlier frames as if the sea stood still, and foam smeared into vertical streaks.
- Rejected: a curling lip as an implicit surface, and spray lit at one point per ray. Both looked like solid shells.

### How to apply
- Anything that depends on the time since a crest must join up where that time starts again. A jump there shows as a comb of texels near the camera (`ROLLER_LEAD`).
- The direction to the nearest rock flips halfway between two rocks. Measure it over metres (`ROCK_TAP`), or walls and spires of water stand there.
- In the split trace `hitTex` holds the mirrored ray by the time `picture` runs. Use `viewTex`.
- Look at both still and Play, in golden light, afterglow and storm. Waves come in groups, so check several times, not one.
- Cost, RTX 4080 SUPER, WebGPU, 1600x900, first load until refined: coast 29.6 s (32.9 s before), storm 12.0 s (12.4 s). Play: 30 and 60 frames a second, as before.

Related: [[coast-form-and-surf]], [[seabed-and-tides]], [[webgpu-renderer]]
