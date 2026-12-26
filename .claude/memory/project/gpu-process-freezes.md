---
name: gpu-process-freezes
description: Why the page froze ("Page Unresponsive") on a reload or a renderer switch while shaders compile, and the three rules that prevent it
keywords: [freeze, hang, unresponsive, reload, dispose, device.destroy, deleteProgram, getContext, SharedWorker, extendedLifetime, gpu process, shader-worker]
updated: 2026-12-26
---

### Rule / Fact
- To destroy a WebGPU device, or delete a WebGL program, while it compiles stops Chrome's GPU process until the shader is done. The page then freezes at its next call that waits for that process (`getContext("webgl2")`, end of a document).
- `GpuDevice.dispose` destroys the device only after its pipelines have settled. `dispose` of a WebGL program (`gl.ts`) deletes it only after its link.
- A reload destroys the old page's device inside Chrome, so page code cannot delay that. The camera shaders therefore compile first in a shared worker with `extendedLifetime` (`shaderWarmUp.ts`, `shaderWorker.ts`), which survives the reload. The page then gets them from the shader cache in about 20 ms.
- The worker's address `/shader-worker.js?v=<version of package.json>` must stay the same across reloads; a new page finds the old worker only by it. It must change with a new version, or an open old tab keeps the old worker alive for new pages. The site has no service worker. Without the worker (older browser, static build, silence for 8 s) the page compiles by itself.
- Only desktops use the worker (`compilesAhead`).

### Why
- Measured on Windows, Chrome 159, RTX 4080 SUPER, new profile, 10 s after the start: switch to WebGL froze 40 s, reload 43 s; now no stop over 250 ms.
- Ruled out: a normal shared worker. It ends with the page and froze 44 s as well.

### How to apply
- The worker must request the same device features and limits (`requestGpu`) and build the same pipeline (`planPipeline`) as the page, or the cache does not match.
- A freeze shows only with a new browser profile; with cached shaders everything takes a second.
- A JavaScript profile does not show the wait. Use CDP `Tracing` with the categories `toplevel`, `gpu` and `mojom`, and look for tasks of many seconds.

Related: [[shader-compile-time]], [[draft-camera-shader]], [[webgpu-renderer]]
