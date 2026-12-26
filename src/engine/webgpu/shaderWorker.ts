/**
 * A shared worker that compiles the largest shaders into the browser's shader cache. It outlives a reload of the page:
 * a device that is destroyed while it compiles stops the browser's GPU process until the shader is done.
 */
import { planPipeline, type PipelineSource } from "./fullscreenPipeline";
import { requestGpu } from "./gpuDevice";
import { SIGN_OF_LIFE_MS, type ShaderWorkerReply } from "./shaderWarmUp";

const compilations = new Map<string, Promise<void>>();

async function compile(source: PipelineSource): Promise<void> {
  const gpu = await requestGpu();
  if (!gpu) return;
  try {
    await gpu.device.createRenderPipelineAsync(planPipeline(gpu.device, source).descriptor);
  } finally {
    gpu.device.destroy();
  }
}

/** The page compiles the shader again and reports what is wrong with it, so a problem here only ends the wait. */
function compileOnce(source: PipelineSource): Promise<void> {
  const key = [...source.formats, source.shader.code].join();
  const compilation = compilations.get(key) ?? compile(source).catch(() => undefined);
  compilations.set(key, compilation);
  return compilation;
}

function serve(port: MessagePort): void {
  const reply = (message: ShaderWorkerReply) => port.postMessage(message);
  port.onmessage = ({ data }: MessageEvent<PipelineSource>) => {
    reply("compiling");
    const signs = setInterval(() => reply("compiling"), SIGN_OF_LIFE_MS);
    void compileOnce(data).then(() => {
      clearInterval(signs);
      reply("finished");
    });
  };
}

addEventListener("connect", (event) => serve((event as MessageEvent).ports[0]!));
