# Implementation notes

## Changes

- Cloud shadows now sample the remaining cloud column from the surface, using four midpoint samples and spherical distance correction. This reduces discontinuities where slopes cross fixed sample altitudes.
- Cellular high and middle clouds now cluster into broad banks using existing noise samples. Dense overcast retains its original coverage.
- Conifer terminal shoots are preserved after foliage erosion in the tree atlas bake.
- Wallpaper progress counts the actual number of submitted tiles.
- The tree atlas test now accepts a numeric comparison without a TypeScript literal-type error.

## Verification

The Alpine landing view was compared with clouds disabled and enabled in the live app. Cloud shadows account for much of the visible banding. The revised preview showed softer bands, with some broad shading still visible. The final sky and tree changes need a full set of converged before/after captures.

Type checking, 131 unit tests, a browser-targeted bundle build and whitespace checks passed. The bundle build does not validate GLSL on every GPU.

## Remaining work

Measure GPU frame time and refinement time on desktop and mobile. The shadow integration uses four cloud samples instead of two and may cost more. Consider a reusable shadow texture if profiling shows a bottleneck. Compare the scenes in [validation prompts](validation-prompts.md), including solid and volume trees, night exports and multiple aspect ratios.

The existing terrain and vegetation remain procedural approximations. Photorealism across arbitrary locations and camera positions has not been established.
