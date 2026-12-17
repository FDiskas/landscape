---
name: export-gpu-memory
description: Why wallpaper export failed on phones ("cannot render to a float texture"), how still targets are now reserved and shrunk, and how to test it headlessly
keywords: [export, still, phone, android, framebuffer, out of memory, RGBA16F, texStorage2D, GpuAllocationError]
updated: 2026-12-17
---

### Rule / Fact
- The accumulation pair is RGBA16F with mipmaps; erosion uses RGBA32F/RG32F. `requireExtensions` (renderer.ts) already demands EXT_color_buffer_float and OES_texture_float_linear at startup, so a device that shows the live view can render RGBA16F. A float-format fallback chain (RGBA32F, RGBA16F, RGBA8) cannot be reached.
- The old error string came from `createFramebuffer` on ANY incomplete framebuffer. Real cause on phones: the export-size pair plus the readback were allocated while the preview target was still alive, and the RGBA8 readback only after the last sample.
- Stills now go through `createStillTarget` (pair + readback, cleared to commit memory). `ViewportController` frees the preview target first and retries at 85% per side down to a 640 px long edge (`StillMemoryError` below that). Spp does not change memory, only time.

### Why
The phone failure could not be reproduced on a device. It was reproduced by wrapping `texStorage2D` to skip allocations above a pixel count (the framebuffer then reports 0x8cd6, the same error). The phone's own status code is still unknown; the error text now carries it.

### How to apply
- Test harness: headless Chrome over CDP, click Save wallpaper, pick size and quality, hook `URL.createObjectURL` to catch the JPG. Refuse only non-square textures (2048² terrain bakes must succeed). Emulate a phone with `Emulation.setDeviceMetricsOverride` (412x915, DPR 2.625).
- Substituting RGBA8 for the mipmapped RGBA16F pair (hook, no code) costs about 39-42 dB PSNR on the landing scene: slightly grainier water, not tested with the sun in frame (HDR clips before the lens pass).

Related: [[renderer-gotchas]]
