---
name: export-gpu-memory
description: Why wallpaper export failed on phones ("cannot render to a float texture"), how still targets are now reserved and shrunk, and how to test it headlessly
keywords: [export, still, phone, android, framebuffer, out of memory, RGBA16F, texStorage2D, GpuAllocationError]
updated: 2026-12-17
---

### Rule / Fact
- The accumulation pair was always RGBA16F with mipmaps; erosion and the height probe need RGBA32F/RG32F render targets. So a device that runs the app at all can render RGBA32F, and a float-format fallback for accumulation only matters when RGBA16F alone fails.
- `src/engine/capabilities.ts` probes by drawing into a 16 px mipmapped texture (status, clear to 3.5, mip generation, read-back >= 3.15). Enable `OES_texture_float_linear` BEFORE probing: generateMipmap on RG32F fails without it and a strict probe then rejects a working GPU. Chain: RGBA16F, RGBA32F, RGBA8 (log-encoded fourth root, 0..64, stochastic rounding, in `ACCUMULATION_CODEC`). The surface bake follows the working half-float format. RGBA8 is reachable only through `?accum=u8` or a driver whose 16F and 32F both fail the probe.
- Debug flags: `?accum=f16|f32|u8`, `?device=mobile|desktop`, `?stillfail=1`. Mobile profile: 256 px tiles, save panel on Draft. The panel runs `checkStillSupport` (a 640x360 still) on open; failure disables Render and offers the on-screen view.
- Measured on the Mac (Metal): f16 vs f32 are equal in frame time (41.5 vs 41.9 ms); f16 vs f32 exports 45 dB PSNR (mean abs diff 1/255, f32 +0.2% brighter); u8 37 dB, +0.2% brighter, slightly grainier, sun in frame untested.
- The old error string came from `createFramebuffer` on ANY incomplete framebuffer. Real cause on phones: the export-size pair plus the readback were allocated while the preview target was still alive, and the RGBA8 readback only after the last sample.
- Stills now go through `createStillTarget` (pair + readback, cleared to commit memory). `ViewportController` frees the preview target first and retries at 85% per side down to a 640 px long edge (`StillMemoryError` below that). Spp does not change memory, only time.

### Why
The phone failure could not be reproduced on a device. It was reproduced by wrapping `texStorage2D` to skip allocations above a pixel count (the framebuffer then reports 0x8cd6, the same error). The phone's own status code is still unknown; the error text now carries it.

### How to apply
- Test harness: headless Chrome over CDP, click Save wallpaper, pick size and quality, hook `URL.createObjectURL` to catch the JPG. Refuse only non-square textures (2048² terrain bakes must succeed). Emulate a phone with `Emulation.setDeviceMetricsOverride` (412x915, DPR 2.625).
- Substituting RGBA8 for the mipmapped RGBA16F pair (hook, no code) costs about 39-42 dB PSNR on the landing scene: slightly grainier water, not tested with the sun in frame (HDR clips before the lens pass).

Related: [[renderer-gotchas]]
