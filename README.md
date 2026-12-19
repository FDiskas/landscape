# Landscape Lab

Procedural landscape wallpapers in the browser. Pick a place and a light, move the camera, and save a JPG up to 5K for your desktop or phone.

Everything is rendered live on the GPU with WebGL2: a heightfield shaped by stream-power erosion (drainage-area incision run on the GPU), ray-marched with cubic filtering and near-field detail (rock ledges along tilted beds, hummocks, boulders); lakes, forests with self-shadowing crowns, flower meadows with individual grass blades up close, scree and snow that keeps to ledges; a volumetric cumulus layer (flat bases, towering tops, billowed rims) with cloud shadows and reflections; aerial perspective from molecular and aerosol scattering; and a film finish (ACES, bloom, light shafts, grain).

## Run

```bash
bun install
bun dev        # http://localhost:3000
```

Type check: `bunx tsc --noEmit -p .` · Production build: `bun run build`

Needs a browser with WebGL2 and the `EXT_color_buffer_float` and `OES_texture_float_linear` extensions (any current desktop Chrome, Edge, Firefox or Safari). At start-up the renderer draws into each float format it relies on, because a listed extension does not prove the format works (`src/engine/capabilities.ts`). The running image average is half-float (RGBA16F); it falls back to RGBA32F, then to RGBA8 with a log-encoded, randomly rounded average (the save panel says when precision is reduced).

Test switches in the page address: `?accum=f16|f32|u8` forces the accumulation format, `?device=mobile|desktop` forces the device class (mobile: 256 px tiles, save panel starts on Draft), `?stillfail=1` makes every still fail to reserve memory (the Render button is then disabled and the view on screen can be saved instead).

## Use

| Action | How |
| --- | --- |
| Look around | Drag in **Look** mode |
| Move | Mouse wheel, or `W A S D` (3D flight steering toward cursor) / arrows, `Q` `E` for height, `Shift` for speed |
| Move the sun | Drag in **Sun** mode, or right-drag |
| New landscape | Dice button or `N` (new seed) |
| Fine-tune | **Adjust**: relief, erosion, water level, forest, flowers, snow, clouds, haze, film look, camera |
| Save | Camera button in the top bar (or `P`): pick resolution and quality; the frame on screen shows the crop |
| Other keys | `H` hide UI · `F` fullscreen · `P` save panel · `R` reset view · `Esc` close panels |

The whole view is stored in the URL hash, so you can bookmark or share a scene.

## Code map

- `src/engine/` — renderer. `renderer.ts` runs the progressive accumulation, with `terrainBake.ts` and `heightfieldBake.ts` (terrain bake and erosion), `noiseTextures.ts`, `accumulationTarget.ts` and `frameUniforms.ts` beside it; `shaders/bake.ts` (terrain, stream-power erosion, surface, shadow, noise volume), `shaders/trace.ts` joins the camera pass from the chunks in `shaders/trace/` (terrain, trees, water, clouds, sky), `shaders/finish.ts` (tone map and lens). `catalog.ts` holds the landscape recipes and lighting rigs.
- `scripts/generate-blue-noise.ts` — writes the blue-noise sampling table `src/engine/shaders/blueNoiseTable.ts` (run with `bun`).
- `scripts/build-star-map.ts` — downloads the pinned 16K NASA Deep Star Maps 2020 EXR (verified by SHA-256, cached in `.cache/star-map/`), writes the 8K runtime cube bundle `src/assets/stars-8k.bin`, and generates optional 16K detail faces during `bun run build`.
- `src/app/` — viewport controller (input, progressive refinement, tiled still export), URL state, JPEG export.
- `src/ui/` — React UI.

## Credits

The look and the UI follow [Cloud Lab](https://cloud-lab-lovis.vercel.app/) by Lovis Odin ([source](https://github.com/lovisdotio/cloud-lab), MIT License, © 2026 Lovis Odin). The cloud scattering model in `src/engine/shaders/trace.ts` (Henyey-Greenstein phase lobes and multiple-scattering orders), the lighting-rig structure in `src/engine/catalog.ts` and the sky gradient and halo formulas are adapted from that project. The cloud shape follows the Nubis approach (weather map, height gradient, billow and wisp erosion) described by Schneider and Vos (Guerrilla Games, SIGGRAPH 2015).

The night-sky star map is derived from [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851): NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC.
