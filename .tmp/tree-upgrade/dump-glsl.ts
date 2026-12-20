import { traceShader } from "../../src/engine/shaders/trace";
import { writeFileSync } from "node:fs";

const prefix = process.argv[2] ?? ".tmp/tree-upgrade/base";
const solid = traceShader("solid");
const volume = traceShader("volume");

writeFileSync(`${prefix}-solid.glsl`, `#version 300 es\n${solid}`, "utf8");
writeFileSync(`${prefix}-volume.glsl`, `#version 300 es\n${volume}`, "utf8");

const stats = (src: string) => ({
  chars: src.length,
  nonBlankLines: src.split("\n").filter((l) => l.trim().length > 0).length,
});
console.log(JSON.stringify({ solid: stats(solid), volume: stats(volume) }));
