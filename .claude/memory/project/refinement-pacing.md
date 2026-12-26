---
name: refinement-pacing
description: Why the page lagged while the "Refining" bar showed, how a still view is refined in short strips now, and how to measure page lag that the page's own frame rate hides
keywords: [refining, progress bar, lag, strips, StripSize, GpuPacer, AnswerDelay, drawStrip, compositor, headset, webgpu, webgl]
updated: 2026-12-26
---

### Rule / Fact
- A still view is refined one strip per animation frame, and none while the GPU is busy (`drawStrip` in `viewport.ts`, both renderers). The browser draws its page with the same GPU and needs the time between two strips.
- A strip aims for 8 ms, 5 ms in a headset's browser (`STRIP_LIMITS`). `StripSize` keeps the cost per band of the image: ground costs up to ten times more than sky.
- `AnswerDelay` takes the browser's late "GPU is done" out of the measured time.
- `QualityGovernor.judgesWholeSamples`: whole samples get six times the patience, because strips never block. A phone on WebGL is still judged by its last strip.

### Why
Measured in headless Chrome, 2544x1289, RTX 4080 SUPER, slowest 10 % of frame gaps while refining:
- WebGPU: 100 ms with two 20 ms strips always queued, 17 ms now. A refinement takes 18 s instead of 10 s.
- WebGL desktop: 67 ms with a whole sample per piece, 17 ms now; 8 to 9 s instead of 3 s.
- Rejected: sizing a strip by the last one only. After cheap sky it sent up to 994 rows of ground.
- Rejected: counting the answer's delay as work. Strips shrank to the minimum, WebGL took 21 s, and the tier fell to Medium.
- Not solved: about once per refinement one ordinary strip takes 0.5 to 1.2 s on that machine. It was there before, on both renderers. Not lightning, not strip size; not seen in 5 s at rest. The GPU load read 0 % during one of them, so the wait seems to be in Chrome or the driver.

### How to apply
- The page's own `requestAnimationFrame` stays at 60 fps in a headless test, also when a person sees lag. Add a tiny WebGL job (clear, fence, poll) to each frame and time it: about 1 ms at rest.
- Not checked on a real Quest; `?device=headset` on a desktop shows only the logic.

Related: [[webgpu-renderer]], [[stability-tiers-and-previews]], [[webxr-vr]]
