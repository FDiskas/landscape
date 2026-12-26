---
name: vr-lightning
description: Live lightning over the still VR picture (stored, shared and painted); the picture's distances hide the bolt; softer glow, off with reduced motion; test recipe
keywords: [vr, lightning, storm, ViewStorm, VrLightning, flash, reduced motion, photosensitive, distanceTex, quest]
source: user request, 2026-12-26 (live flashes in the VR view)
updated: 2026-12-26
---

### Rule / Fact
- VR draws lightning live over the picture, never into it. `.vrp` files hold none, so old shared links flash too.
- `ViewStorm` decides when and where, `VrLightning` draws, `VrSession` runs both. `sceneryOfStoredView` (`src/app/storedScene.ts`) finds the storm for a stored picture from the settings in the link.
- No terrain is needed: the bolt reaches too far into cloud and ground on purpose, and the depth of the picture hides the surplus.
- The page and VR share the bolt's shape (`BOLT` in `shaders/lightning.ts`).
- The glow brightens the view by at most 35 % (`MOST_VR_GLOW`). With `prefers-reduced-motion` there is no lightning (`calmMotion`).

### Why
- A bolt frozen in the picture was rejected: it never goes away.
- The headset page for a shared link must stay light, so it may not load the elevation map.
- A headset fills the whole view, so flashes there are harder on the eyes than on a page.

### How to apply
- A flat cloud base cuts the bolt along a straight line, with branches that hang loose. `outOfCloud` fades the bolt before that edge; keep it.
- Clear sky is stored as 110 km (4000 km in orbit). A distance under 105 km over the bolt means cloud; without cloud nothing is drawn.
- Test without a headset: fake `navigator.xr` and `XRWebGLLayer`, step the frames by hand, fix `Math.random`, and jump 14 s ahead to land on a strike. Storm fjord and Storm sea have storms, Moraine lake has none.
- Checked with stored gallery pictures and a fake headset only. Not checked: a scene painted in the headset, and comfort and speed on a real Quest.

Related: [[vr-live-water-rain-rainbow]], [[vr-stored-pictures]], [[webxr-vr]], [[cloud-model-and-costs]]
