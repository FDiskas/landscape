---
name: renderer-gotchas
description: Non-obvious rules of the WebGL landscape renderer (erosion, trees, clouds, water) and how to test visuals headlessly
keywords: [webgl, glsl, erosion, trees, clouds, water, camera, screenshot, cdp, cloud-lab, attribution]
source: user requests (Cloud Lab-style landscape wallpaper app; realism pass vs. Tatra reference photo)
updated: 2026-12-17
---

### Rule / Fact
- Goal: renders as close to real photos as possible. The look follows Cloud Lab (MIT); README.md credits it. Keep that credit.
- **Do not change the water shading** (`waterNormal`, `traceReflection`, `shadeWater`, its `fogAmount`). The user rated the water the strongest part. Terrain uses `aerialPerspective`; water keeps `fogAmount`.
- The user runs the dev server on port 3000. Do not start a second one.
- `<main data-refined="true">` means the preview has converged. Headless screenshot tests wait for it.
- Top-down debug view: `c.altitude=3&c.pitch=-1.39` (pitch in radians).

### Why
- Stream-power erosion at 2048² took about 17 s per bake. At 1024² with 300 passes, plus the cubic delta added back to 2048², it takes well under 1 s.
- Doubling the gully noise (`shape.erosion`) made Alpine slopes rough everywhere and removed the grass, so that change was reverted.

### How to apply
- GLSL ES `%` on negative ints is undefined: use `wrapCell`. `smooth` is a reserved word.
- Erosion must fade near `baseLevel` (`SHORE_FADE_KM`), or valleys plane into flat shelves at the water level.
- Tree density is sampled at the shading point: trees shrink with `presence` (no hard cut), and the march and the shading must use the same inputs (`groundSample` height, baked normal `.y`).
- Cloud noise mip must follow the pixel footprint, not the march step, or the edge detail blurs away.
- Rock texture uses world-space 3D noise; planar xz noise stretches into "wood grain" on cliffs.
- PowerShell `WriteAllLines` writes CRLF and breaks later multi-line text patches. Write with `WriteAllText` and LF.
