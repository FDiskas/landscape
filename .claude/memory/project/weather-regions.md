---
name: weather-regions
description: Clouds differ by region. The user's settings belong to places on Earth; wild weather fills the rest. Where the code is, how flight and links use it, traps
keywords: [weather, regions, places, weatherPlaces, weatherLat, link, urlState, cloudStack, flight]
source: user, 2026-12-22 ("no popcorn as far as the eye sees"; "fly, set clouds, fly on, set them again")
updated: 2026-12-22
---

### Rule / Fact
- The cloud settings are for one place: `camera.weatherLat/weatherLon`, or the patch origin while the view has not left it. Places left behind are in `settings.weatherPlaces` (at most 3).
- `weatherPlaces.ts` decides: a change within 40 km edits the place, further away it starts a new one. 0.7 s after a flight ends at an old place the panel shows its clouds again.
- The viewport owns `weatherPlaces`. The page learns of a change through `onWeatherPlaced`; `setSettings` ignores the list that the page sends.
- Shader: `weatherAt` (`trace/weatherRegions.ts`) gives per point the share of each place, clusters, cell size, flatness and the thresholds of the wild kinds. `cloudStack` holds the kinds of each place, then three wild ones.
- `placeShares` exists twice, in TypeScript and GLSL. Keep them equal.
- Links are short (`SHORT_NAMES` in `urlState.ts`): only what differs from the defaults, the view in `v=`. Long links still open. `describeViewState` is the full form, for picture keys.

### How to apply
- The skip over empty air (`EMPTY_REACH_KM`) must allow for the anvil, which reaches below the threshold (`ANVIL_SPREAD`). Too long a skip prints stacked plates on a cloud.
- Skips need a random share, as steps do, or distant storms get horizontal stripes. Sun samples too.
- A long stride that ends inside a cloud goes back to the surface (`CLOUD_RETURNS`). Without it distant towers were dark blue with fine stripes along their outline. More samples per pixel do not cure that.
- A thin mid layer must not switch at its height: its shadow sets in over `MID_SHADOW_ONSET_KM` and `nearerOver` blends the order, or a level line cuts through every tower.
- `earthEast/Up/North` are the axes under the view. A flight moves them (every 50 m above 35 km), so a cloud pattern built on them hangs on the camera. Clouds use `cloudEast/Up/North` (thin layers) or `windAt` (all others); `trace.test.ts` checks it.
- WebGPU accepts a constant defined twice and WebGL 2 does not: `trace.test.ts` checks it. Look at `?renderer=webgl` after shader work.
- In a hidden tab the page does not load on: bring it to the front before a test.

Related: [[cloud-model-and-costs]], [[terrain-patches-in-flight]]
