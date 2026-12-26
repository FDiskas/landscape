import { UNIT } from "../bakeLayout";
import { bindTexture, createMeshProgram, type ShaderProgram, type UniformValues } from "../gl";
import { BAKED_MESH_FRAGMENT, BAKED_MESH_VERTEX } from "../shaders/vr";
import { decompress, unpackBaked } from "./bakedFile";
import { CUBE_FACES } from "./cubeFaces";
import { createCube, DISTANCE_FACE_SIZE } from "./cubeTexture";
import { fromHalfFloat } from "./depthScale";
import { DepthSurface } from "./depthSurface";
import { EFFECT_CHANNELS, surveyPicture, type Surroundings } from "./surroundings";
import type { EyeView, VrPicture } from "./vrPicture";

const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
const EFFECTS_UNIT = UNIT.refinement;
const FULL_SHARPNESS = [0, 0, 0, 0] as const;

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** A picture that was traced before: nothing is left to do but to look at it. */
export class BakedPicture implements VrPicture {
  readonly finishedStages = 1;
  readonly canBeShown = true;
  readonly isPainting = false;
  private readonly surface: DepthSurface;
  private readonly program: ShaderProgram;

  private constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly textures: { readonly color: WebGLTexture; readonly distance: WebGLTexture; readonly effects: WebGLTexture },
    readonly surroundings: Surroundings,
  ) {
    this.surface = new DepthSurface(gl);
    this.program = createMeshProgram(gl, { vertex: BAKED_MESH_VERTEX, fragment: BAKED_MESH_FRAGMENT }, "VR stored eye");
  }

  /** Unpacks a stored picture into the GPU, one face at a time, so that the page stays usable. */
  static async open(gl: WebGL2RenderingContext, file: ArrayBuffer): Promise<BakedPicture> {
    const { faces, distances, effects: storedEffects } = unpackBaked(file);
    const halfFloats = new Uint16Array(await decompress(distances));
    const shares = storedEffects ? new Uint8Array(await decompress(storedEffects)) : new Uint8Array();
    const distance = createDistances(gl, halfFloats);
    const effects = createEffects(gl, shares);
    let color: WebGLTexture | null = null;
    try {
      for (const [face, image] of faces.entries()) {
        const bitmap = await createImageBitmap(image, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
        color ??= createCube(gl, {
          internalFormat: gl.RGBA8,
          faceSize: bitmap.width,
          levels: 1,
          filters: { min: gl.LINEAR, mag: gl.LINEAR },
        });
        bindTexture(gl, COLOR_UNIT, gl.TEXTURE_CUBE_MAP, color);
        gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        bitmap.close();
        await nextTask();
      }
      if (!color) throw new Error("The stored VR picture has no faces.");
      const surroundings = surveyPicture({ faceSize: DISTANCE_FACE_SIZE, distances: Float32Array.from(halfFloats, fromHalfFloat), effects: shares });
      return new BakedPicture(gl, { color, distance, effects }, surroundings);
    } catch (problem) {
      gl.deleteTexture(color);
      gl.deleteTexture(distance);
      gl.deleteTexture(effects);
      throw problem;
    }
  }

  progressAt(): number {
    return 1;
  }

  paint(): void {}

  drawEye(view: EyeView): void {
    bindTexture(this.gl, COLOR_UNIT, this.gl.TEXTURE_CUBE_MAP, this.textures.color);
    bindTexture(this.gl, EFFECTS_UNIT, this.gl.TEXTURE_CUBE_MAP, this.textures.effects);
    this.surface.draw(view, {
      program: this.program,
      uniforms: { panoramaTex: COLOR_UNIT, effectsTex: EFFECTS_UNIT, waterDropKm: this.surroundings.waterDropKm, ...this.bindDistances() },
      cornerLods: () => FULL_SHARPNESS,
    });
  }

  bindDistances(): UniformValues {
    bindTexture(this.gl, DISTANCE_UNIT, this.gl.TEXTURE_CUBE_MAP, this.textures.distance);
    return { distanceTex: DISTANCE_UNIT, distanceLod: 0 };
  }

  dispose(): void {
    for (const texture of Object.values(this.textures)) this.gl.deleteTexture(texture);
    this.surface.dispose();
    this.program.dispose();
  }
}

/** One empty texel for each face stands for a picture without effects. */
function createEffects(gl: WebGL2RenderingContext, shares: Uint8Array): WebGLTexture {
  const size = shares.length > 0 ? DISTANCE_FACE_SIZE : 1;
  const faceBytes = size * size * EFFECT_CHANNELS;
  const bytes = shares.length > 0 ? shares : new Uint8Array(faceBytes * CUBE_FACES.length);
  const texture = createCube(gl, { internalFormat: gl.RGBA8, faceSize: size, levels: 1, filters: { min: gl.LINEAR, mag: gl.LINEAR } });
  for (const face of CUBE_FACES.keys()) {
    const target = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
    gl.texSubImage2D(target, 0, 0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, bytes.subarray(face * faceBytes, (face + 1) * faceBytes));
  }
  return texture;
}

function createDistances(gl: WebGL2RenderingContext, distances: Uint16Array): WebGLTexture {
  const size = DISTANCE_FACE_SIZE;
  const texture = createCube(gl, { internalFormat: gl.R16F, faceSize: size, levels: 1, filters: { min: gl.NEAREST, mag: gl.NEAREST } });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);
  for (const face of CUBE_FACES.keys()) {
    const target = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
    gl.texSubImage2D(target, 0, 0, 0, size, size, gl.RED, gl.HALF_FLOAT, distances.subarray(face * size * size, (face + 1) * size * size));
  }
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  return texture;
}
