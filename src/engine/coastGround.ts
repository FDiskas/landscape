import { TILE_KM } from "./bakeLayout";
import { CpuShader } from "./cpuShader/cpuShader";
import { createNoiseLattice } from "./cpuShader/noiseVolume";
import { latticeOf, TexelLattice, type Texel } from "./cpuShader/texelLattice";
import type { Frame } from "./frame";
import { environmentUniforms } from "./frameUniforms";
import type { WaterFields } from "./hydrology";
import { BAKE_SURFACE } from "./shaders/bake";
import { EYE_GROUND_FUNCTIONS } from "./shaders/trace";

const HEIGHT_CHANNELS = 2;
const FLOW_CHANNELS = 4;
/** An eye at least this far (km) above the ground stands in the open and stays where it is. */
const OPEN_AIR_KM = 0.0003;
/** Height (km) above the ground of an eye that stood deep inside it. */
const STANDING_KM = 0.0017;

/**
 * Where an eye at this height has to be so that it sees the land: unchanged in the open, and up to a walker's height
 * over the ground otherwise. Runs on without a jump, so that a flight into a cliff climbs over it.
 */
export function eyeOutOfGround(eyeKm: number, groundKm: number): number {
  const missing = OPEN_AIR_KM - (eyeKm - groundKm);
  return missing <= 0 ? eyeKm : groundKm + Math.min(OPEN_AIR_KM + missing, STANDING_KM);
}

function texturesOf({ heights, flow }: WaterFields) {
  const size = Math.sqrt(heights.length / HEIGHT_CHANNELS);
  const heightTex = latticeOf(heights, { size, channels: HEIGHT_CHANNELS });
  const surface = new CpuShader(BAKE_SURFACE);
  surface.bind({ heightTex, texelKm: TILE_KM / size });
  return {
    heightTex,
    flowTex: latticeOf(flow, { size: Math.sqrt(flow.length / FLOW_CHANNELS), channels: FLOW_CHANNELS }),
    surfaceTex: new TexelLattice({ size, dimensions: 2, isCostly: true, read: (cell) => surface.drawPixel(cell, "frag") as Texel }),
  };
}

interface Answer {
  readonly key: string;
  readonly scene: Frame["scene"];
  readonly fields: WaterFields;
  readonly heightKm: number;
}

/**
 * The ground of open coasts as the camera pass draws it. The heightfield has only a ramp there; cliffs, stacks and rocks
 * are made in the shader. The same GLSL runs here on the CPU for the one point under the eye, so there is no second
 * description of a cliff that could differ, and no wait for the graphics card.
 */
export class CoastGround {
  private shader?: CpuShader;
  private readonly noiseTex = createNoiseLattice();
  private baked?: { readonly fields: WaterFields; readonly textures: ReturnType<typeof texturesOf> };
  private last?: Answer;

  /** Height (km) of the ground below the eye at `eyeKm`, far below it where no coast can reach the eye. */
  heightUnder(frame: Frame, eyeKm: number, fields: WaterFields): number {
    const { scene, camera } = frame;
    if (!scene.shading.isOcean) return -Infinity;
    const key = [camera.x, camera.z, eyeKm, camera.offsetX, camera.offsetZ, camera.lat, camera.lon].join();
    const { last } = this;
    if (last && last.key === key && last.scene === scene && last.fields === fields) return last.heightKm;
    if (this.baked?.fields !== fields) this.baked = { fields, textures: texturesOf(fields) };
    this.shader ??= new CpuShader(EYE_GROUND_FUNCTIONS);
    this.shader.bind({ ...environmentUniforms(frame, fields.peak), ...this.baked.textures, noiseTex: this.noiseTex });
    const heightKm = this.shader.call("eyeGround", [[camera.x, eyeKm, camera.z]]) as number;
    this.last = { key, scene, fields, heightKm };
    return heightKm;
  }
}
