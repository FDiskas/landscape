---
name: vr-stored-pictures
description: Finished VR pictures (.vrp) for unchanged gallery scenes and for shares sent to a Meta Quest; who bakes them, where they lie, the light headset page
keywords: [vr, vr-scenes, prebake, gallery, share, open_url, web launch, landing, vrp, quest]
source: user decisions in the VR task
updated: 2026-12-22
---

### Rule / Fact
- Unchanged gallery scenes show a stored picture (`src/assets/vr/<PREVIEW_RENDERER_VERSION>/<view hash>.vrp`, final sRGB colours and distances), loaded by the page before the tap. `bun run vr-scenes` makes them on a computer with a GPU; Docker cannot. No file, or any change of the view: VR paints.
- Share → Send to Meta Quest: the sharer's browser bakes the picture (45 s limit, a borrowed WebGL renderer beside WebGPU), PUTs it to `/s/<id>/picture.vrp` and opens `oculus.com/open_url`. In a headset `/s/<id>` and `/s/<id>/vr` open `VrLanding` (no renderer, no terrain).

### Why
- Rendering the page's 3D view makes the whole headset interface stutter, so a shared link must not start it there.
- The Docker image has no GPU, so somebody's browser must trace the picture.

### How to apply
- A page cannot enter VR without a tap; `window.open` after a long bake is blocked, so the dialog always shows the link too. `open_url` needs an encoded https address.
- Files are named by the view hash: after a change of a gallery view or the renderer version, run `bun run vr-scenes` again.
- Long headless work needs `chrome-headless-shell` from the puppeteer cache; an installed Chrome quits after about 30 s.
- Phones and headsets use coarser terrain than desktop, so their page can show other rivers than a stored picture.
- Stored pictures and the Quest link are not verified on a real Quest yet.

Related: [[webxr-vr]], [[stability-tiers-and-previews]]
