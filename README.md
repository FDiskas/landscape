# Landscape Lab

Procedural landscape wallpapers in the browser. Pick a place and a light, move the camera, and save a JPG up to 5K for your desktop or phone.

Everything is rendered live on the GPU, with WebGPU where the browser has it and WebGL 2 everywhere else: a heightfield shaped by stream-power erosion (drainage-area incision run on the GPU), ray-marched with cubic filtering and near-field detail (rock ledges along tilted beds, hummocks, boulders); lakes, forests with self-shadowing crowns, flower meadows with individual grass blades up close, scree and snow that keeps to ledges; a volumetric cumulus layer (flat bases, towering tops, billowed rims) with cloud shadows and reflections; aerial perspective from molecular and aerosol scattering; and a film finish (ACES, bloom, light shafts, grain).

## Run

```bash
bun install
bun dev        # http://localhost:3000
```

Type check: `bunx tsc --noEmit -p .` · Production build: `bun run build`

The page starts with WebGPU and several small camera shaders. If a shader fails or the device is lost twice, it goes on with a single large camera shader. If that fails too, or when the browser has no WebGPU or the graphics device lacks a needed feature, it changes to WebGL 2 by itself. Both draw the same scenes from the same shader sources. WebGPU gives smoother and steadier pictures while the camera moves, and a more exact average when it rests. The quality menu names the one in use.

WebGL 2 needs the `EXT_color_buffer_float` and `OES_texture_float_linear` extensions (any current desktop Chrome, Edge, Firefox or Safari). At start-up that renderer draws into each float format it relies on, because a listed extension does not prove the format works (`src/engine/capabilities.ts`). Its running image average is half-float (RGBA16F); it falls back to RGBA32F, then to RGBA8 with a log-encoded, randomly rounded average (the save panel says when precision is reduced).

Test switches in the page address: `?renderer=webgpu|webgl` picks the graphics interface (`webgpu` still falls back; the preview quality menu sets the same switch), `?accum=f16|f32|u8` forces the WebGL accumulation format, `?device=mobile|desktop|headset` forces the device class (headset: the page as a Quest shows it; mobile: 256 px tiles, save panel starts on Draft), `?trace=single` makes WebGPU draw the camera pass with one large shader instead of several small ones (the switch "Fast shaders" in the preview quality menu sets it), `?stillfail=1` makes every still fail to reserve memory (the Render button is then disabled and the view on screen can be saved instead).

## VR on a Meta Quest

Open the page in the Quest browser, choose a view and press the headset icon. VR opens at once. A ring in front of you shows how far the first, soft picture is. Then the picture gets sharper while you look around, first where you look; a small ring below shows how far that part is. When everything you see is sharp the ring disappears and the headset rests, until you turn to a part that is still soft.

A gallery scene that you have not changed needs no waiting: its finished picture comes with the site, and the headset only shows it. Turn the camera, move the sun or change any setting, and the headset paints the new view itself as described above.

The work is cut into pieces that fit beside each frame, so a slow headset sharpens the picture more slowly instead of stuttering. If you leave and return without changing the view, the picture goes on where it stopped.

In a headset's browser the page itself stays at a light quality. If the page crashes in VR, it says where on the next start, and stops at a softer picture for a day.

You stand where the page's camera stands, facing the same way, and can look around. The horizon is level; only in space, where it lies far below, the middle of the page's view is straight ahead. The land and the clouds stand still in VR. Leave with **Exit VR** on the panel or with the headset's own menu; the page then says which frame rate it held.

Press the trigger, or pinch, to open the panel; press beside it to close it. It has the gallery, the two depth sliders and **Exit VR**. A press on a scene opens its finished picture without leaving VR: the old scene stays until the new one is ready. The files of all gallery scenes (about 33 MB together) are downloaded once the first picture is there, so that a press only has to open one. **Starting view** leads back to a view of your own. When you leave, the page shows the scene that you saw last.

WebXR needs an `https://` address. To reach your computer through [ngrok](https://ngrok.com), run `bun start` and then `ngrok http 3000`. The development server (`bun dev`) refuses unknown host names; with it, use `ngrok http 3000 --host-header=rewrite`.

VR works with either renderer. WebXR draws through WebGL, so a page that runs on WebGPU traces the surroundings with WebGPU and hands them to a small WebGL context, which only shows them.

Water, rain and the rainbow are drawn live over that still picture: ripples run over the water, far rain falls in threads, drops fall around you where it rains overhead, and the rainbow is light that is added for each eye. A small map in the picture says where water, rain and sunlit drops are, so this costs one more texture read for each pixel. With reduced motion switched on, only the rainbow is drawn. Pictures made before this map existed still open, with their rainbow painted in.

### Sending a scene to a Quest

**Share**, then **Send to Meta Quest**: the browser of the person who shares traces the VR picture (up to about a minute; keep the tab open), stores it with the share and opens Meta's [Web Launch](https://developers.meta.com/horizon/documentation/web/web-launch/) page, which sends the link to the headset of the same Meta account. Browsers block that new tab after a long wait; the dialog then has a button for it. The site needs a public `https://` address.

In a headset a shared link opens a light page with **Enter VR** and **Render in the browser instead**; nothing is rendered in 3D there. `/s/<id>/vr` opens that page in any browser that has a headset. The pictures lie beside the shares in `DATA_DIR` (`<id>.vrp`, usually 1 to 3 MB, at most 12 MB, 20 uploads an hour for each client). Nothing deletes them.

### The page in a headset's browser

It starts without live 3D: a gallery scene shows its finished picture, and **Enter VR** its finished VR picture. **Start live 3D** loads the renderer, WebGPU first. Compiling the shaders can take minutes there and stall the whole browser, so it never happens unasked. **Enter VR** on a view without a finished picture opens the headset at once and starts the renderer behind the ring. A headset's browser that has WebGPU never uses WebGL for live 3D, whatever the address says: compiling those shaders freezes the whole browser.

### Finished VR pictures

`bun run vr-scenes` deletes the pictures in `src/assets/vr/` and traces every gallery scene again in the best quality (about 2 to 6 MB each, one to two minutes each on an RTX 4080 SUPER). `bun run vr-scenes <scene id>` replaces only that one. It needs a GPU, so run it on your computer and commit the files; the Docker build cannot make them. A changed gallery view or a new `version` in `package.json` makes the stored pictures outdated: run the command again. Until then VR paints those scenes itself.

### Finished opening pictures

A gallery scene, the opening one included, shows a finished picture (`src/assets/posters/<scene id>.webp`, 3440×1440, 0.15 to 0.6 MB) until the live view under it is just as good. `index.html` asks for the opening one before any code has loaded. The first change of the view removes the picture. `bun run previews` deletes the pictures and the small previews and makes all of them again. Without a picture, the page shows the live view while it refines.

## Deploy

A push to `main` makes Dokploy build the `Dockerfile` and start it. The server does more than serve files, so the site needs it: it stores shared scenes with their link previews, the VR pictures of shares, and previews that browsers upload. All of these lie in `/data`. Mount a persistent volume there, or a new deployment deletes them.

Raise `version` in `package.json` before a deployment that changes the shared worker (`shaderWorker.ts` and the code it imports). The version is part of the worker's address, so new pages then start the new worker, even while an old tab keeps the old one alive. The site has no service worker.

The server bundles the page itself when it starts. `bun run build` is not part of the deployment; it writes a static copy of the page to `dist/`, without sharing, stored previews and 16K stars.

Everything that needs a GPU or much memory is made on your computer (Windows, macOS or Linux) and committed:

| Files | Made by | When |
| --- | --- | --- |
| `src/assets/previews/`, `src/assets/posters/` | `bun run previews` | after a new `version` in `package.json`, or a changed preset or gallery view |
| `src/assets/vr/` | `bun run vr-scenes` | the same |
| `src/assets/stars-8k/`, `src/assets/stars-16k/` | `bun run stars` | only after a change of `scripts/build-star-map.ts` |

The renderer version is the `version` in `package.json`. Raise it when shaders, colours or lighting change. Each new version makes all previews, opening pictures and VR pictures outdated. `bun run update` makes all of them again: it runs `previews`, then `vr-scenes`. Raise the version first, or browsers keep the old pictures. Do not leave out `run`: `bun update` updates the packages instead.

File names stay the same. `pictures.json` in the first two folders records which view and renderer version each picture shows; the server does not serve an outdated one, and the browser draws the picture itself until you make it again.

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

The cloud settings are for the place in view. Fly on and change them there: the last four places keep clouds of their own, and every other region has its own weather.

## Code map

- `src/engine/` — renderer. `rendererChoice.ts` picks the graphics interface behind `landscapeRenderer.ts`. `webglRenderer.ts` runs the progressive accumulation on WebGL 2, with `glTerrain.ts` and `heightfieldBake.ts` (terrain bake and erosion), `noiseTextures.ts` and `accumulationTarget.ts` beside it. `webgpu/` holds the same for WebGPU: `webgpuRenderer.ts`, its bakes, `liveView.ts` (rebuilds moving views from few rays) and `glsl/`, which translates the shared GLSL to WGSL at start-up; `shaderWorker.ts` compiles the camera shaders in a shared worker, so that a reload of the page does not freeze it. `terrainBake.ts`, `sceneRenderer.ts` and `frameUniforms.ts` serve both; `shaders/bake.ts` (terrain, stream-power erosion, surface, shadow, noise volume), `shaders/trace.ts` joins the camera pass from the chunks in `shaders/trace/` (terrain, trees, water, clouds, sky), `shaders/finish.ts` (tone map and lens). `cloudLayers.ts` decides which clouds are in the sky, `cloudStack.ts` packs them for the shader, and `lightning.ts` decides when and where a storm strikes. `catalog.ts` holds the landscape recipes and lighting rigs.
- `scripts/generate-blue-noise.ts` — writes the blue-noise sampling table `src/engine/shaders/blueNoiseTable.ts` (run with `bun`).
- `scripts/build-star-map.ts` — `bun run stars`: downloads the pinned 16K NASA Deep Star Maps 2020 EXR once (verified by SHA-256, cached in `.cache/star-map/`, never committed) and writes the 8K and 16K cube faces `src/assets/stars-8k/` and `src/assets/stars-16k/`.
- `src/engine/vr/` — VR. `refinement.ts` decides which part gets sharper next, `rayBudget.ts` and `panoramaPainter.ts` fit the work beside the frames, `glTileTracer.ts` and `webgpu/gpuTileTracer.ts` trace it, `panorama.ts` keeps the light and distance of everything around the viewer and draws it for each eye, `progressSign.ts` draws the ring, `comfortPacer.ts` protects the frame rate. `surroundings.ts` reads from the maps where water and rain are, `viewMotion.ts` and `vrRain.ts` move them. `panoramaBaker.ts` stores a finished picture, `bakedPicture.ts` shows it. `src/app/vrVisit.ts` opens a view in the headset, `src/app/vrSession.ts` runs the WebXR session, `src/app/vrGallery.ts` changes the scene in it, `controlPanel.ts`, `panelControls.ts` and `panelLayout.ts` make the panel, `src/app/vrSafety.ts` remembers crashes. `bakePace.ts` decides how many rays a bake can afford. `src/app/useQuestShare.ts` sends a shared scene to a Quest, `src/app/useVrLanding.ts` opens it there.
- `scripts/prerender-previews.ts`, `scripts/prerender-vr-scenes.ts` — make the preview images and the finished VR pictures with the page itself, in a headless Chrome (`scripts/prerenderPage.ts`). `scripts/pictureStore.ts` keeps the files and their record together.
- `src/app/` — viewport controller (input, progressive refinement, tiled still export), URL state, JPEG export.
- `src/ui/` — React UI.

## Credits

The look and the UI follow [Cloud Lab](https://cloud-lab-lovis.vercel.app/) by Lovis Odin ([source](https://github.com/lovisdotio/cloud-lab), MIT License, © 2026 Lovis Odin). The cloud scattering model in `src/engine/shaders/trace.ts` (Henyey-Greenstein phase lobes and multiple-scattering orders), the lighting-rig structure in `src/engine/catalog.ts` and the sky gradient and halo formulas are adapted from that project. The clouds are lit with the directional-derivative method from Inigo Quilez's [article](https://iquilezles.org/articles/derivative/). The cloud shape follows the Nubis approach (weather map, height gradient, billow and wisp erosion) described by Schneider and Vos (Guerrilla Games, SIGGRAPH 2015).

The night-sky star map is derived from [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851): NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC.
