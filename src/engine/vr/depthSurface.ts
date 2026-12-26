import type { ShaderProgram, UniformValues } from "../gl";
import { MESH_PATCHES, patchIndices, visiblePatches } from "./depthMesh";
import { eyePlace } from "./roomAnchor";
import type { EyeView } from "./vrPicture";

const PATCH_ATTRIBUTE = 0;
const LODS_ATTRIBUTE = 1;
const PATCH_FLOATS = 3;
const LODS_FLOATS = 4;
const INSTANCE_FLOATS = PATCH_FLOATS + LODS_FLOATS;

export interface SurfaceLook {
  readonly program: ShaderProgram;
  readonly uniforms: UniformValues;
  /** Mipmap level at the four corners of a patch. */
  readonly cornerLods: (patch: number) => readonly number[];
}

/** The sphere of patches that each eye sees at the distances of the scene. */
export class DepthSurface {
  private readonly vertexArray: WebGLVertexArrayObject | null;
  private readonly instanceBuffer: WebGLBuffer | null;
  private readonly indexBuffer: WebGLBuffer | null;
  private readonly indexCount: number;
  private readonly instances = new Float32Array(MESH_PATCHES.length * INSTANCE_FLOATS);

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.vertexArray = gl.createVertexArray();
    this.instanceBuffer = gl.createBuffer();
    this.indexBuffer = gl.createBuffer();
    this.indexCount = this.upload();
  }

  /** Draws the patches that the eye can see. Bind the textures before. */
  draw({ framebuffer, viewport, clipFromScene, depth, motion }: EyeView, { program, uniforms, cornerLods }: SurfaceLook): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    const patches = visiblePatches(clipFromScene);
    patches.forEach(({ index, face, column, row }, instance) =>
      this.instances.set([face, column, row, ...cornerLods(index)], instance * INSTANCE_FLOATS),
    );
    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.instances, gl.DYNAMIC_DRAW, 0, patches.length * INSTANCE_FLOATS);
    program.use({ ...motion, ...uniforms, clipFromScene: Array.from(clipFromScene), eyePlace: eyePlace(clipFromScene), depthStrength: depth });
    gl.enable(gl.DEPTH_TEST);
    // Depth has no digits left for what is hundreds of kilometres away: it equals the empty background.
    gl.depthFunc(gl.LEQUAL);
    gl.drawElementsInstanced(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0, patches.length);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    this.gl.deleteVertexArray(this.vertexArray);
    this.gl.deleteBuffer(this.instanceBuffer);
    this.gl.deleteBuffer(this.indexBuffer);
  }

  private upload(): number {
    const gl = this.gl;
    const indices = patchIndices();
    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceBuffer);
    const attributes = [
      { location: PATCH_ATTRIBUTE, size: PATCH_FLOATS, offset: 0 },
      { location: LODS_ATTRIBUTE, size: LODS_FLOATS, offset: PATCH_FLOATS },
    ];
    for (const { location, size, offset } of attributes) {
      const bytes = Float32Array.BYTES_PER_ELEMENT;
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, INSTANCE_FLOATS * bytes, offset * bytes);
      gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);
    return indices.length;
  }
}
