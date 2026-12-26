import { UNIT } from "../bakeLayout";
import type { Vec3 } from "../catalog";
import type { Region } from "../frame";
import { bindTexture, createMeshProgram, GpuAllocationError, type ShaderProgram } from "../gl";
import { SIGN_FRAGMENT, SIGN_VERTEX } from "../shaders/vr";
import { dot } from "./cubeFaces";
import type { HeadPose, Matrix4, RoomPoint } from "./roomAnchor";

export const PLATE_COLOR = "rgba(14, 17, 24, 0.72)";
export const TRACK_COLOR = "rgba(255, 255, 255, 0.2)";
export const ACCENT_COLOR = "#f0c27a";
export const TEXT_COLOR = "#ffffff";

/** Where a flat thing floats in the room: its middle, and the way from there to its right and upper edge (m). */
export interface PlatePlace {
  readonly centre: Vec3;
  readonly right: Vec3;
  readonly up: Vec3;
}

export interface RoomEye {
  readonly framebuffer: WebGLFramebuffer | null;
  readonly viewport: Region;
  readonly clipFromRoom: Matrix4;
}

/** Radians: turned to the left, and tilted up. */
export interface Facing {
  readonly heading: number;
  readonly pitch: number;
}

export function facingOf({ matrix }: HeadPose): Facing {
  const [x, y, z] = [-matrix[8]!, -matrix[9]!, -matrix[10]!];
  return { heading: Math.atan2(-x, -z), pitch: Math.asin(Math.min(1, Math.max(-1, y))) };
}

/** A place at this distance (m) from a point, turned towards it. */
export function placeAround(
  { x, y, z }: RoomPoint,
  { heading, pitch }: Facing,
  { distance, halfWidth, halfHeight }: { readonly distance: number; readonly halfWidth: number; readonly halfHeight: number },
): PlatePlace {
  const [sh, ch, sp, cp] = [Math.sin(heading), Math.cos(heading), Math.sin(pitch), Math.cos(pitch)];
  return {
    centre: [x - sh * cp * distance, y + sp * distance, z - ch * cp * distance],
    right: [ch * halfWidth, 0, -sh * halfWidth],
    up: [sh * sp * halfHeight, cp * halfHeight, ch * sp * halfHeight],
  };
}

export interface Ray {
  readonly origin: Vec3;
  readonly direction: Vec3;
}

export interface PlatePoint {
  /** -1 at the left edge, 1 at the right one; beyond them outside the plate. */
  readonly across: number;
  /** -1 at the lower edge, 1 at the upper one. */
  readonly upward: number;
}

/** Where a ray meets the endless plane that a plate lies in; null when it points away from it. */
export function pointOnPlate({ origin, direction }: Ray, { centre, right, up }: PlatePlace): PlatePoint | null {
  const normal: Vec3 = [
    right[1] * up[2] - right[2] * up[1],
    right[2] * up[0] - right[0] * up[2],
    right[0] * up[1] - right[1] * up[0],
  ];
  const toCentre: Vec3 = [centre[0] - origin[0], centre[1] - origin[1], centre[2] - origin[2]];
  const reach = dot(toCentre, normal) / dot(direction, normal);
  if (!Number.isFinite(reach) || reach <= 0) return null;
  const fromCentre: Vec3 = [
    direction[0] * reach - toCentre[0],
    direction[1] * reach - toCentre[1],
    direction[2] * reach - toCentre[2],
  ];
  return { across: dot(fromCentre, right) / dot(right, right), upward: dot(fromCentre, up) / dot(up, up) };
}

/** A picture drawn with canvas commands, for a plate in the room. */
export class PlateImage {
  readonly context: CanvasRenderingContext2D;
  readonly texture: WebGLTexture;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    { width, height }: { readonly width: number; readonly height: number },
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot draw signs in VR.");
    this.context = context;
    const texture = gl.createTexture();
    if (!texture) throw new GpuAllocationError(0, gl.getError());
    this.texture = texture;
  }

  /** Call it after drawing. */
  upload(): void {
    const { gl } = this;
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.context.canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  dispose(): void {
    this.gl.deleteTexture(this.texture);
  }
}

/** Draws plates over what an eye sees, in the order of the calls. */
export class PlatePainter {
  private readonly program: ShaderProgram;
  /** Without attributes of its own; the corners come from their numbers. */
  private readonly vertexArray: WebGLVertexArrayObject | null;

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.program = createMeshProgram(gl, { vertex: SIGN_VERTEX, fragment: SIGN_FRAGMENT }, "VR plate");
    this.vertexArray = gl.createVertexArray();
  }

  draw({ framebuffer, viewport, clipFromRoom }: RoomEye, { texture }: PlateImage, { centre, right, up }: PlatePlace): void {
    if (!this.program.isReady()) return;
    const { gl } = this;
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, texture);
    this.program.use({ clipFromRoom: Array.from(clipFromRoom), signCentre: centre, signRight: right, signUp: up, signTex: UNIT.image });
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
    gl.bindVertexArray(this.vertexArray);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    this.program.dispose();
    this.gl.deleteVertexArray(this.vertexArray);
  }
}
