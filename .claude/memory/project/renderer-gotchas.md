---
name: renderer-gotchas
description: Non-obvious rules of the WebGL landscape renderer (erosion, trees, clouds, grass, water) and how to test visuals headlessly
keywords: [webgl, glsl, erosion, trees, clouds, grass, water, camera, screenshot, cdp, cloud-lab, attribution, jitter, banding]
source: user requests (Cloud Lab-style landscape wallpaper app; realism passes vs. Tatra, Rockies and Patagonia reference photos)
updated: 2026-12-18
---

### Rule / Fact
- Goal: renders as close to real landscape photos as possible, near and far. The user judges close-ups too. The look follows Cloud Lab (MIT); README.md credits it. Keep that credit.
- **Do not change the water surface shading** (`waterNormal`, `shadeWater`: waves, Fresnel, absorption, foam). The user rated the water the strongest part. Haze is not part of that: water, its reflections, terrain and clouds all go through the same `aerialPerspective`/`hazedClouds`, or the lake stays dark and sharp while its shores fade (the user flagged this).
- The user runs the dev server on port 3000. Do not start a second one.
- `<main data-refined="true">` means the preview has converged (40 samples). Headless screenshot tests wait for it. Headless Chrome with `--headless=new --use-angle=d3d11 --enable-gpu` on its own debug port renders WebGL2 fine on the Windows dev machine.
- Top-down debug view: `c.altitude=3&c.pitch=-1.39` (pitch in radians).
- `renderer.groundHeight` reads the exact heightfield (2×2 texels packed per probe texel). The camera can get within a few metres of the ground, so close-up detail (grass blades, boulders) is visible.

### Why
- Stream-power erosion at 2048² took about 17 s per bake. At 1024² with 300 passes, plus the cubic delta added back to 2048², it takes well under 1 s.
- Doubling the gully noise (`shape.erosion`) made Alpine slopes rough everywhere and removed the grass, so that change was reverted.
- Cloud banding had three separate causes, each fixed: the start jitter covered only part of the empty-air stride; the light-march start used the screen-space jitter, which is correlated between rows; trilinear creases of RGBA8 noise on flat cloud bases.

### How to apply
- GLSL ES `%` on negative ints is undefined: use `wrapCell`. `smooth` is a reserved word.
- Erosion must fade near `baseLevel` (`SHORE_FADE_KM`), or valleys plane into flat shelves at the water level.
- Tree density is sampled at the shading point: trees shrink with `presence` (no hard cut), and the march and the shading must use the same inputs (`groundSample` height, baked normal `.y`). A hit counts as a crown by its height above `groundDetail`, not above the bare heightfield.
- A plant gap is a surface only with a material (`isPlantSurface`: `plant.y` > 0). `plantBounds` cones and the `clearance` that `vegetation()` returns above the crowns are lower bounds for stepping. Used as a surface they hit an invisible ceiling (floating discs and twigs in the sky); used in the soft shadow they cast long shadows of trees that are not there.
- Ruled out for those artifacts: per-sample slope in tree presence (trunk normal gave identical renders) and the march running out of steps.
- Cloud noise mip must follow the pixel footprint, not the march step, or the edge detail blurs away.
- Any stepped march (clouds, light march, grass slices) needs a per-sample random offset that spans a whole step. Use a hash (`hashCell` of pixel and sample), not the interleaved-gradient `jitter`, when the result is noisy, or the leftover noise prints as horizontal stripes.
- To test where banding comes from, set the cloud light `tau` to a constant and compare.
- Rock texture uses world-space 3D noise; planar xz noise stretches into "wood grain" on cliffs.
- Rock ledges and bed tones share `bedCoordinate`, so the shading follows the geometry.
- Valley fog is a marched layer (`traceFog`, one call site in `renderView`), not part of `airBetween`. The user wants it low, thin and patchy like low cloud: banks under a lumpy lid at `fogFloor + fogHeight` (lake level + ≤0.5 km), lifted `FOG_LIFT_KM` off the ground. A uniform analytic slab filling the valley was rejected.
- Fog (Dec 2026): must NOT read as cloud (user feedback on a billowy version; reference = thin, translucent, layered valley mist with hills standing out). `fogBody`: smooth vertical decay with no crest (`pow(1-u/top,1.4)`), patchy gaps on a warped, turned plan (no tile shows), veils from noise squeezed vertically (`FOG_LAYERS`). Low extinction (`FOG_EXTINCTION` 4.5). Light = beam (`fogSunlight`: 3 heightfield taps toward the sun, `fogShadow`: 2 coarse taps) + ambient. The first version was an unlit flat sheet with an oval outline. `patch` is a reserved GLSL word. Motion quality uses `FOG_STEPS_MOTION`. Cost ~+5 % frame time with fog.
- Sun path: `rigAtElevation` (settings.ts) scales a preset's colours by the clear-sky ramp (twilight, blue hour, sunset, golden, morning, noon) between the preset's sun height and the slider's, so moving the sun reddens the beam and sky, and adds exposure compensation. Moonlight (`stars>=1`) is exempt. At the preset's own height it returns the preset unchanged (thumbnails are unaffected).
- Distant woods (beyond the modelled crowns) get crown-scale albedo/AO texture and broadleaf patches in `shadeTerrain`. Low sun adds horizon fill to terrain shade (`lowSun`).
- Haze is sun-aware (Dec 2026): `airSunShare` (`trace/sky.ts`) marches 6 samples along the view ray, each with 3 heightfield taps toward the sun, and `airBetween` dims/blues the scatter where the air is in mountain shadow. It is inlined at every `airBetween` call site (6), so keep its loops short. Finish pass uses Hill's ACES fit (AP1 matrices, input scale 1.58 ≈ old Narkowicz×.78 mid-grey) plus per-preset `grade` (shadow/highlight tint, punch) from `LIGHTING` in catalog.ts. Snow has wrap lighting, blue sub-surface term and glitter in `shadeTerrain`.
- Birds (`src/app/birds.ts`) are drawn only when their wingspan is ≥ ~1% of the image height (`SPAN_SHARE`); smaller ones read as dirt specks (user feedback). The flock spawns 50–120 m ahead and flies off at a slant, so it stays in view.
- PowerShell `WriteAllLines` writes CRLF and breaks later multi-line text patches. Write with `WriteAllText` and LF.
- Realism pass rules (Meadows storm acceptance view, references in `.claude/references/`): `patch` is reserved in GLSL ES 3.00. Fine-scale colour/gap variation of the sward must fade with the pixel footprint (`fp`), or hillsides get polka dots and aerial views get moss blobs. Thresholded noise (flower heads) must hand over to its mean where its mip blurs. Trunk flare must clamp local y at 0: uphill of a tree's foot y is negative and `exp(-y)` made hillside-sized blocks. Check every change on a multi-view baseline sheet (alpine, dolomites, highlands low and aerial, fjord, meadows, archipelago), not just the acceptance view.
- Sun behind a ridge (user refs: rays fan out of a dark silhouette, Rockies/Madeira sunset): the wash came from `airBetween`'s forward Mie lobe (`SUN_HAZE_GLOW`; .05 drowned the ridge in a blob at haze 1.6, now .016). Beams come from the finish pass `lightShafts` (screen space, open-sky alpha as aperture; `SHAFT_GAIN` in renderer.ts, blur lod+2 so ridge notches cut crisp beams). Check sun-facing views after touching either.

## Water calm (Ripples = 0)
- The Ripples slider is the wind. In `waterNormal` (`src/engine/shaders/trace/water.ts`) the fetch-driven waves and their roughness fade with `wind=smoothstep(0,.3,ripples)`. The micro-slope floor falls from .015 to .004. Ripples 0 now gives a mirror lake. Ripples 0.3 and above look as before.
- Before this fix, waves from `lakeFetch` stayed at full height at Ripples 0, so a big lake never went smooth.

## Low sun hidden by terrain (sun glow and glitter must obey far ridges)
- `airSunShare` (trace.ts) returned "fully lit" for `sunDir.y<=0`, but `sunRise()` (the old `smoothstep(-.06,.04,sunDir.y)`) is still about .6 at -0.3°. Air in front of the mountains glowed through them. It now tests shade until `sunRise()` is 0.
- `BAKE_SHADOW` (bake.ts) marched 96 steps (x1.075) = about 11 km toward the sun. A low sun hidden behind a ridge farther than that still lit the water (glitter column on the fjord, seed 51147, sun 1.3°). It now marches 128 steps (about 100 km; the tile repeats every 48 km, and the march stops above `maxHeight`). Scenes with the sun behind the camera are pixel-identical.
- `airSunShare` (4.5 km) and `fogSunlight` (2.1 km) look only that far with their own taps, so both also multiply in `farRidgeVisibility` (trace.ts: taps at 11 and 24 km, edge widens with distance). Without it a low sun (4°) behind a range 10-30 km away still lit the valley fog and haze in front of the range (seed 29681 Dolomites afterglow, fog .3). Sun-high scenes are unchanged: the extra taps see open sky.
