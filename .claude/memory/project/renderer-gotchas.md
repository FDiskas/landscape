---
name: renderer-gotchas
description: Non-obvious rules of the WebGL landscape renderer and how to test visuals headlessly
keywords: [webgl, glsl, trees, camera, screenshot, cdp, cloud-lab, attribution]
source: user request (Cloud Lab-style landscape wallpaper app)
updated: 2026-12-17
---

### Rule / Fact
- The goal is to match the look of Cloud Lab (https://cloud-lab-lovis.vercel.app/, MIT). Its scattering model and lighting rigs are adapted, and README.md credits it. Keep that credit.
- `<main data-refined="true">` means the preview has converged. Headless screenshot tests wait for it; a plain `--screenshot` captures too early.
- The URL hash holds the full view. A top-down debug view uses `c.altitude=3&c.pitch=-1.39` (pitch is in radians).

### Why
- Presets failed when the camera recipe put the camera in open water or inside the forest. A top-down render shows the basin layout quickly.

### How to apply
- GLSL ES `%` on negative ints is undefined: wrap cells with floor (`wrapCell`).
- Tree density is sampled at the shading point, not the trunk. A hard `r.z>density` cut slices crowns into vertical "fins", so trees shrink with `presence` instead.
- The camera must be above tree height (21 m). Trees within `TREE_CLEARING` of the eye are removed, because close-up crowns look like cones.
- A single planar noise tile repeats (for example 1.9 km). Mix in a second scale with an unrelated period to hide the tiling.
