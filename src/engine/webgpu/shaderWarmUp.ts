import type { PipelineSource } from "./fullscreenPipeline";

/** Fixed, because a page finds the worker of the page before it by this address. `src/server/shaderWorker.ts` serves it. */
export const SHADER_WORKER_URL = "/shader-worker.js";
export type ShaderWorkerReply = "compiling" | "finished";
/** How often the worker tells that it still compiles. */
export const SIGN_OF_LIFE_MS = 2_000;
/** After this silence the page stops waiting for the worker. */
const LONGEST_SILENCE_MS = 8_000;

/** Null where a worker cannot outlive the page: it would be no better than to compile on the page. */
function connect(): SharedWorker | null {
  if (typeof SharedWorker === "undefined") return null;
  let isLasting = false;
  const options = {
    name: "shaders",
    // Only a browser that knows this option reads it.
    get extendedLifetime() {
      isLasting = true;
      return true;
    },
  };
  const worker = new SharedWorker(SHADER_WORKER_URL, options);
  if (isLasting) return worker;
  worker.port.close();
  return null;
}

/**
 * Has a shader compiled by a worker that survives a reload of the page. Then the page gets it from the browser's shader
 * cache at once. Never rejects: without the worker the page just compiles the shader itself.
 */
export async function warmUpShader(source: PipelineSource, longestSilenceMs = LONGEST_SILENCE_MS): Promise<void> {
  const worker = connect();
  if (!worker) return;
  await new Promise<void>((resolve) => {
    let silence = setTimeout(resolve, longestSilenceMs);
    worker.onerror = () => resolve();
    worker.port.onmessage = ({ data }: MessageEvent<ShaderWorkerReply>) => {
      clearTimeout(silence);
      if (data === "finished") resolve();
      else silence = setTimeout(resolve, longestSilenceMs);
    };
    worker.port.postMessage(source);
  });
  worker.port.close();
}
