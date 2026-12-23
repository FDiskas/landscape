# Landscape realism review

## Scope and evidence

Landscape Lab renders procedural scenes with WebGL2 and exports tiled JPEG wallpapers. The review covers terrain, vegetation, atmosphere, framing and export fidelity. The live server was checked on the Alpine landing view and the Meadows forest edge. Additional observations come from saved 1600 × 900 renders in `.tmp/tree-upgrade/new-renders/`. Those images may predate current edits. Reproduce each issue on the current tree before changing code.

## Work order

1. Read [scene prompts](scene-prompts.md) and reproduce the visible issues.
2. Address the highest-impact confirmed issue one at a time.
3. Run [validation prompts](validation-prompts.md) after each change.
4. Keep a before/after record and reject changes that regress other scenes.

## Baseline

Use the same viewport, device pixel ratio, browser, GPU, URL and refinement count for both images. Hide controls with H and wait for refinement to finish. Freeze animation. Capture the full frame and 100% crops. Record the commit and any existing working-tree changes. Keep the Cloud Lab attribution. Preserve the water surface shading unless a separate test establishes a regression.

The URLs use the local server and contain complete or default-backed scene parameters. Copy the full link into the same running app. If defaults change, use the app's share-state URL to freeze all settings.

## Priorities

- P1 — Forest silhouettes and distant canopy continuity.
- P1 — Repeated cloud texture and dark foreground exposure.
- P1 — Mountain shape and light/shadow coherence.
- P2 — Ground cover and shoreline detail at wallpaper scale.
- P2 — Export framing and tile consistency.
