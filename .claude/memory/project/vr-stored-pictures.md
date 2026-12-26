---
name: vr-stored-pictures
description: Finished VR pictures (.vrp) for unchanged gallery scenes and for shares sent to a Meta Quest; who bakes them, where they lie, the light headset page
keywords: [vr, vr-scenes, windows, dxcompiler, headless, prebake, gallery, share, open_url, web launch, landing, vrp, quest]
source: user decisions in the VR task
updated: 2026-12-26
---

### Rule / Fact
- Unchanged gallery scenes show a stored picture (`src/assets/vr/<scene id>.vrp`, found by view hash through `pictures.json`, final sRGB colours, distances and an effects map), loaded by the page before the tap. `bun run vr-scenes` deletes them and makes all again on a computer with a GPU (with scene ids: replaces only those); Docker cannot. No file, or any change of the view: VR paints.
- Share → Send to Meta Quest: the sharer's browser bakes the picture (45 s limit, with the page's own renderer on WebGPU and WebGL), PUTs it to `/s/<id>/picture.vrp` and opens `oculus.com/open_url`. In a headset `/s/<id>` and `/s/<id>/vr` open `VrLanding` (no renderer, no terrain).

### Why
- Rendering the page's 3D view makes the whole headset interface stutter, so a shared link must not start it there.
- The Docker image has no GPU, so somebody's browser must trace the picture.
- User decision (2026-12-26): best quality only in `vr-scenes` (`FINEST_DETAIL` in `bakeDetail.ts`: 2048 px faces, 48 rays, full floats). Shares (`QUICK_DETAIL`) and painting in the headset stay as they were.
- Rejected: mipmaps with automatic levels for stored pictures. They draw grey lines along outlines of the depth mesh, and were further from a supersampled view than plain smoothing.
- Rejected: a second WebGL renderer for the bake beside a WebGPU page. It built every shader and the terrain again: on Windows (RTX 4080 SUPER) the page froze for 13 s and stood at 0 % for over a minute. With the page's WebGPU shader the whole bake takes 12 s.
- User decision (2026-12-26): `vr-scenes` and `previews` always delete and make everything again. No skipping of current pictures, no `--force`.

### How to apply
- `PictureStore.clear()` leaves an empty `pictures.json`: the server imports it and does not start without it.
- WebGPU tiles arrive late: wait for `TileTracer.settle()` before reading the panorama.
- To test the flow without a public address, start the server with `PUBLIC_URL=https://…` and a scratch `DATA_DIR`, and replace `window.open`. For the WebGL path use a tiny stand-in for the camera shader: the real one compiles for minutes.
- A page cannot enter VR without a tap; `window.open` after a long bake is blocked, so the dialog always shows the link too. `open_url` needs an encoded https address.
- After a change of a gallery view or the renderer version, run `bun run vr-scenes` again.
- Long headless work needs a test build from the puppeteer cache; an installed Chrome quits after about 30 s. macOS and Linux use `chrome-headless-shell`. Windows needs the full `chrome` build: the headless shell there has no `dxcompiler.dll`, so WebGPU fails and the page falls back to WebGL.
- After a change of `FINEST_DETAIL` run `bun run vr-scenes`.
- An EPERM error on `pictures.json` means that another program held it open for longer than the retries in `pictureStore.ts` (about 1 s). Run the script again.
- On Windows `vr-scenes` must use WebGPU. VR on WebGL needs the single camera shader, which Direct3D never finishes ([[split-webgl-trace]]): the script then waits for ever with no error.
- Phones and headsets use coarser terrain than desktop, so their page can show other rivers than a stored picture.
- Stored pictures and the Quest link are not verified on a real Quest yet.

Related: [[vr-live-water-rain-rainbow]], [[webxr-vr]], [[stability-tiers-and-previews]]
