import { join } from "node:path";

const ENTRY = join("src", "engine", "webgpu", "shaderWorker.ts");

let script: Promise<string> | null = null;

async function build(): Promise<string> {
  const { outputs } = await Bun.build({ entrypoints: [ENTRY], target: "browser", minify: true });
  return outputs[0]!.text();
}

/** GET /shader-worker.js: its address may change only with the version, and those of bundled files change with their content. */
export async function getShaderWorker(): Promise<Response> {
  script ??= build();
  return new Response(await script, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" } });
}
