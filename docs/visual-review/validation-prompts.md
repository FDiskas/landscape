# Validation prompts

## Baseline and comparison

For each change, capture the same URL before and after at 1600 × 900 with controls hidden. Wait for the preview to finish refining. Record device, browser, resolution, sample count and elapsed time. Compare full frames and 100% crops. Do not compare images while either preview is still refining. Record whether each issue is resolved, unchanged or worse.

## Vegetation

Run the forest edge, dense woodland, backlit and aerial views. Compare solid and volume crowns. Move the camera slowly across the model transition. Look for floating trunks, visible grid patterns, disappearing crowns, shadow mismatch and skyline popping.

[Backlit woods](http://localhost:3000/#landscape=meadows&seed=7&lighting=golden&bearing=10&elevation=7&forest=1.6&clouds=0.22&c.x=0.505&c.z=-3.16&c.altitude=0.0055&c.yaw=0.15&c.pitch=0.09&c.fov=54&c.lat=47.42&c.lon=12.84)

## Terrain and atmosphere

Run Alpine landing, Dolomites, Fjord wall and Highlands storm. Inspect silhouettes, shore contact, slope texture and cloud shadows. Repeat with clouds and fog independently set to zero, then restore them. Check sun-facing and sun-behind-camera views. Verify that water and land fade consistently with distance.

## Export

Save a 1920 × 1080 image and a 3840 × 2160 image at High and Ultra. Also test ultrawide and phone aspect ratios. Inspect JPEG dimensions and compare the central crop against the preview at matching framing. Inspect tile joins at 100%, especially in smooth sky and water. Test cancellation and retry. Record actual output size and any fallback notice. Compare export grain with preview grain.

## Automated checks

Run `bun test` and `bun run typecheck`. Record failures verbatim and distinguish existing failures. Run `bun run build` when build dependencies are available. Confirm that shared URLs restore camera and scene settings after reload. Avoid changing unrelated working-tree files.

## Acceptance

Require a visible improvement in the target scene and no material regression in the other scenes. Record GPU cost and refinement time under identical conditions. If a change fails, revert only that change and document the result. Mark untested hardware or export sizes explicitly.
