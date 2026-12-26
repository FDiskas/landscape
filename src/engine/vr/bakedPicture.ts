import { UNIT } from "../bakeLayout";
import { bindTexture, createMeshProgram, type ShaderProgram, type UniformValues } from "../gl";
import { BAKED_MESH_FRAGMENT, BAKED_MESH_VERTEX } from "../shaders/vr";
import { decompress, unpackBaked } from "./bakedFile";
import { CUBE_FACES } from "./cubeFaces";
import { createCube, DISTANCE_FACE_SIZE } from "./cubeTexture";
import { fromHalfFloat, nearestOf } from "./depthScale";
import { DepthSurface } from "./depthSurface";
import type { EyeView, VrPicture } from "./vrPicture";

const COLOR_UNIT = UNIT.image;
const DISTANCE_UNIT = UNIT.history;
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
    private readonly textures: { readonly color: WebGLTexture; readonly distance: WebGLTexture },
    readonly nearestKm: number,
  ) {
    this.surface = new DepthSurface(gl);
    this.program = createMeshProgram(gl, { vertex: BAKED_MESH_VERTEX, fragment: BAKED_MESH_FRAGMENT }, "VR stored eye");
  }

  /** Unpacks a stored picture into the GPU, one face at a time, so that the page stays usable. */
  static async open(gl: WebGL2RenderingContext, file: ArrayBuffer): Promise<BakedPicture> {
    const { faces, distances } = unpackBaked(file);
    const halfFloats = new Uint16Array(await decompress(distances));
    const distance = createDistances(gl, halfFloats);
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
      // The bits of positive half floats have the same order as their values.
      return new BakedPicture(gl, { color, distance }, fromHalfFloat(nearestOf(halfFloats)));
    } catch (problem) {
      gl.deleteTexture(color);
      gl.deleteTexture(distance);
      throw problem;
    }
  }

  progressAt(): number {
    return 1;
  }

  paint(): void {}

  drawEye(view: EyeView): void {
    bindTexture(this.gl, COLOR_UNIT, this.gl.TEXTURE_CUBE_MAP, this.textures.color);
    this.surface.draw(view, {
      program: this.program,
      uniforms: { panoramaTex: COLOR_UNIT, ...this.bindDistances() },
      cornerLods: () => FULL_SHARPNESS,
    });
  }

  bindDistances(): UniformValues {
    bindTexture(this.gl, DISTANCE_UNIT, this.gl.TEXTURE_CUBE_MAP, this.textures.distance);
    return { distanceTex: DISTANCE_UNIT, distanceLod: 0 };
  }

  dispose(): void {
    this.gl.deleteTexture(this.textures.color);
    this.gl.deleteTexture(this.textures.distance);
    this.surface.dispose();
    this.program.dispose();
  }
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
