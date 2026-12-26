---
name: cloud-model-and-costs
description: One cloud field for every altitude (cloudStack.ts, cloudField.ts, cloudMarch.ts), planet weather from high up, lightning in the lens pass, shape rules, rejected looks
keywords: [iquilezles, fbm, fractal edges, shadow map, clouds, cloudField, cloudMarch, cloudStack, cloudAt, traceLowClouds, orbit, weatherFronts, lightning, rain, shape]
source: user cloud tasks, 2026-12-22 (same clouds at every altitude, realism from photos, rain and lightning; crisp fractal edges; then form and light after iquilezles.org articles and photos)
updated: 2026-12-22
---

### Rule / Fact
- Cu, Sc, St, Ns and Cb come from one density field, `cloudAt` (`trace/cloudField.ts`). The view march, sun depth, ground shadow, rain map and the orbital view all read it. The user rejected separate models per altitude: never add one.
- `cloudStack.ts` packs only the layers that are in the sky (4 vec4 each, `CLOUD_FORMS` holds the shape of each genus). Ci, Cc, Cs, Ac and As stay thin shells in `clouds.ts`.
- `gatherClouds` sorts all layers by distance, for ground and orbit. `cloudFrontAt` (`weatherFronts.ts`) adds planet weather from 22 km up; to 120 km it keeps the cover that the settings give the place below.
- Lightning (`engine/lightning.ts`, `shaders/lightning.ts`) is drawn in the lens pass, on its own clock, over a paused view too. A strike repeats only that pass. No strikes with `prefers-reduced-motion`, and none in exports. VR draws its own: [[vr-lightning]].

### Why
- Two models (below and above 12-22 km) made the sky change on the way up.
- Lightning in the trace pass showed only while the animation played, and the temporal pass smeared it.
- The user rejected clouds with wide soft rims: a thin shell catches the sun as a glowing outline and hides the billows. Real cumulus has a crisp edge with shapes at every scale (fbm, gain near 1/2 per octave) and grey undersides.

### How to apply
- Cells smaller than a pixel must thin out (`CLOUD_UNRESOLVED`), not vanish, or the globe has no clouds.
- A deck with straight sides and small billows looks like loaves of bread where it breaks up. Thin it toward its edge (`cloudOutline`).
- Auto lifts the storm base over high mountains (`stormLiftM`), or mountain views sit inside grey rain cloud. Check the 48 preset previews after a cloud change: they showed both faults first.
- `cloudBillows` uses all three Worley channels of one lookup, so the extra octaves are free. Take the shared part out before a warp: `cloudWarp`.
- A sparse stratocumulus layer (under 20 % cover) shows only round balls. Auto leaves it out of a fair sky.
- **Weather is regional** (user, 2026-12-22): what the user sets holds only around the place where it was set (`PLACE_WEATHER_KM`), several places keep clouds of their own, everywhere else is wild weather. Details: [[weather-regions]].
- The noise that places cells has pointed peaks (Worley), so clouds became cones: `cellCrown` levels them off. A cell also needs a group (`BANK_SHARE`), or clouds stand at even distances to the horizon.
- Edges must be soft: the user rejected sharp rims and creases. `fray`, `edge` and `CLOUD_EXTINCTION` set that.
- Domes: `CLOUD_DOME` is `x*h+y*h*h`, times `Weather.squat`. Real cumuli are wider than high.
- Keep `CLOUD_TWIST` small (.2) for cumuli. At .55 whole clouds hung in the air with no flat base. Decks and orbit views keep `DECK_TWIST`.
- Light: `sunView` returns the optical depth and `facing`, the directional derivative of the field toward the sun (iquilezles.org/articles/derivative). It uses the first two sun steps, so it costs no texture reads. The second and third scattering orders follow `facing`; without it a cloud is lit alike from all sides and looks like cotton.
- `CLOUD_EXTINCTION` is for the eye, `CLOUD_LIGHT_EXTINCTION` for the light. Raise only the first for crisper edges.
- Storm cells: a cell is strong (anvil) or weak (dome) as a whole, read from the same noise blurred over a cell. Judged point by point it gave spires, thin necks and floating anvils.
- `cloudCrown` must be the inverse of `cloudOutline` without a jump: it sets how much cloud lies above a point, and so how dark a base is. A jump cuts a dark patch with a hard outline out of a lighter base. To find such a fault, draw `c.column` as a colour in `traceLowClouds`.
- For quick cloud tests, let a scratch copy of the app use the `DRAFT` shader with `evaluateAllClouds` in it: a picture takes 10 s instead of a minute.
- Shadertoy XslGRr (Clouds) and MdX3Rr (Elevated) are "All rights reserved": learn from them, never copy. Code in the iquilezles.org articles is MIT.
- Reference brightness of a photo of cumulus from above (Wikimedia, Cumulus clouds Andalucia): p25/p50/p75/p95 = 152/187/212/238. Before this pass 165/207/225/238, after 154/191/222/238.
- To look at a strike in a test, hold the `requestAnimationFrame` time at a value 40 s ahead.

Related: [[cloud-march-performance]], [[cloud-genera-model]], [[footprint-lod-audit]], [[renderer-gotchas]]
