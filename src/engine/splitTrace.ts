import { SPLIT_UNIT, UNIT } from "./bakeLayout";
import { drawShot, type CameraShot, type CameraTrace } from "./cameraTrace";
import type { GpuCapabilities } from "./capabilities";
import type { Frame } from "./frame";
import { bindTexture, createFramebuffer, createProgram, createTexture2D, type ShaderProgram, type UniformValues } from "./gl";
import { splitTraceShader } from "./shaders/trace";
import { ORBITAL_BLEND_KM } from "./shaders/trace/globe";
import type { SplitPass } from "./shaders/trace/splitFrame";

type Layer = keyof typeof SPLIT_UNIT;

const PASS_NAMES: readonly SplitPass[] = ["hit", "ground", "water", "globe", "air", "mirror", "picture"];
/** Most views never show the planet's own picture, so that layer takes no memory until one does. */
const LAND_LAYERS = ["hitTex", "landTex", "globeTex", "airTex", "mirrorTex", "mirrorAirTex"] as const satisfies readonly Layer[];
const DIRECT3D = /Direct3D/i;

/** What a pass writes for the later ones. */
interface LayerTarget {
  readonly texture: WebGLTexture;
  readonly framebuffer: WebGLFramebuffer;
}

/** What the passes hand over for a picture of one size. */
interface Layers {
  readonly width: number;
  readonly height: number;
  readonly targets: Map<Layer, LayerTarget>;
}

/**
 * Whether the camera pass must be split here. Direct3D copies every called function into the shader and then works on
 * the whole for longer than anybody waits. Other drivers compile the single shader well.
 */
export function needsSplitTrace({ gpu, deviceClass, accumulation }: Pick<GpuCapabilities, "gpu" | "deviceClass" | "accumulation">): boolean {
  return deviceClass === "desktop" && accumulation !== "rgba8" && DIRECT3D.test(gpu);
}

/** Share (0 to 1) of the planet's own view in the picture; the shader's `orbitalBlend` is the same. */
export function planetShare({ camera, patchShare = 1 }: Pick<Frame, "camera" | "patchShare">): number {
  const { start, end } = ORBITAL_BLEND_KM;
  const t = Math.min(1, Math.max(0, (camera.altitude - start) / (end - start)));
  return Math.max(t * t * (3 - 2 * t), 1 - patchShare);
}

/**
 * The camera pass as several small shaders that hand over what they found per pixel. They compile side by side in a
 * fraction of the time of the single one, and draw the same picture.
 */
export class SplitTrace implements CameraTrace {
  private readonly passes: ReadonlyMap<SplitPass, ShaderProgram>;
  private layers: Layers | null = null;

  /** `planet` belongs to the caller: views from space use it as well. */
  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly planet: () => CameraTrace,
  ) {
    this.passes = new Map(PASS_NAMES.map((name) => [name, createProgram(gl, splitTraceShader(name), `Trace (${name})`)]));
    for (const program of this.passes.values()) program.start();
  }

  isReady(): boolean {
    return [...this.passes.values()].every((program) => program.isReady());
  }

  isReadyFor(frame: Frame): boolean {
    if (!this.isReady()) return false;
    // Asked for in any case: a flight needs it soon, and by now it no longer slows down the other shaders.
    const isPlanetReady = this.planet().isReady();
    return isPlanetReady || planetShare(frame) === 0;
  }

  draw(shot: CameraShot): void {
    const share = planetShare(shot.frame);
    this.useLayers(shot);
    if (share > 0) this.drawPlanet(shot);
    if (share < 1) this.drawLand(shot);
    this.drawPass("picture", shot, shot.framebuffer);
  }

  releaseTextures(): void {
    if (!this.layers) return;
    for (const { framebuffer, texture } of this.layers.targets.values()) {
      this.gl.deleteFramebuffer(framebuffer);
      this.gl.deleteTexture(texture);
    }
    this.layers = null;
  }

  dispose(): void {
    this.releaseTextures();
    for (const program of this.passes.values()) program.dispose();
  }

  /** The camera's rays first, then those that water and wet rock mirror. */
  private drawLand(shot: CameraShot): void {
    this.drawRays(shot, "airTex");
    this.drawPass("mirror", shot, this.framebuffer("mirrorTex"));
    this.drawRays({ ...shot, uniforms: { ...shot.uniforms, isMirrorPass: 1 } }, "mirrorAirTex");
  }

  private drawRays(shot: CameraShot, result: "airTex" | "mirrorAirTex"): void {
    this.drawPass("hit", shot, this.framebuffer("hitTex"));
    this.drawPass("ground", shot, this.framebuffer("landTex"));
    this.drawPass("water", shot, this.framebuffer("landTex"));
    this.drawPass("globe", shot, this.framebuffer("globeTex"));
    this.drawPass("air", shot, this.framebuffer(result));
  }

  private drawPlanet(shot: CameraShot): void {
    const uniforms = { ...shot.uniforms, adaptive: 0, blend: 0 };
    this.planet().draw({ ...shot, framebuffer: this.framebuffer("planetTex"), uniforms });
  }

  private drawPass(name: SplitPass, shot: CameraShot, framebuffer: WebGLFramebuffer): void {
    const program = this.passes.get(name);
    if (!program) throw new Error(`Unknown pass ${name}`);
    const uniforms: UniformValues = { isMirrorPass: 0, ...shot.uniforms, ...SPLIT_UNIT, ...this.standIns(name) };
    drawShot(this.gl, program, { ...shot, framebuffer, uniforms });
  }

  /** WebGL refuses to draw when an input is also the output, or is missing, even if the shader never reads it. */
  private standIns(name: SplitPass): UniformValues {
    if (name === "mirror") return { mirrorTex: SPLIT_UNIT.hitTex };
    if (name === "picture" && !this.layers?.targets.has("planetTex")) return { planetTex: UNIT.blueNoise };
    return {};
  }

  /** Makes the layers for a picture of this size, unless they are there, and binds them. */
  private useLayers({ width, height }: CameraShot): void {
    if (this.layers?.width !== width || this.layers.height !== height) {
      this.releaseTextures();
      this.layers = { width, height, targets: new Map() };
    }
    for (const layer of LAND_LAYERS) this.framebuffer(layer);
    for (const [layer, { texture }] of this.layers.targets) bindTexture(this.gl, SPLIT_UNIT[layer], this.gl.TEXTURE_2D, texture);
  }

  private framebuffer(layer: Layer): WebGLFramebuffer {
    if (!this.layers) throw new Error("The layers of the split trace are missing");
    const { width, height, targets } = this.layers;
    const known = targets.get(layer);
    if (known) return known.framebuffer;
    const { gl } = this;
    // A new texture is bound to the active unit, which must not be one that holds the scene.
    gl.activeTexture(gl.TEXTURE0 + SPLIT_UNIT[layer]);
    const isPicture = layer === "planetTex";
    const texture = createTexture2D(gl, { width, height, internalFormat: isPicture ? gl.RGBA16F : gl.RGBA32UI, nearest: !isPicture });
    const framebuffer = createFramebuffer(gl, texture);
    targets.set(layer, { texture, framebuffer });
    return framebuffer;
  }
}
