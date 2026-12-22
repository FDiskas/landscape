import { UNIT } from "../bakeLayout";
import type { Region } from "../frame";
import { bindTexture, createMeshProgram, GpuAllocationError, type ShaderProgram } from "../gl";
import { SIGN_FRAGMENT, SIGN_VERTEX } from "../shaders/vr";
import type { HeadPose, Matrix4 } from "./roomAnchor";

export interface SignState {
  /** 0 to 1. */
  readonly progress: number;
  /** Large and in front while there is nothing else to see; small and low afterwards. */
  readonly place: "ahead" | "below";
}

interface Placement {
  readonly distance: number;
  readonly halfSize: number;
  /** Radians below the way the person looks. */
  readonly drop: number;
}

const PLACEMENTS: Readonly<Record<SignState["place"], Placement>> = {
  ahead: { distance: 1.8, halfSize: 0.2, drop: 0.05 },
  below: { distance: 1.8, halfSize: 0.1, drop: 0.42 },
};
const TEXTURE_SIZE = 256;
const RING_RADIUS = 104;
const RING_WIDTH = 14;
const PLATE_COLOR = "rgba(14, 17, 24, 0.72)";
const TRACK_COLOR = "rgba(255, 255, 255, 0.2)";
const RING_COLOR = "#f0c27a";
const TEXT_COLOR = "#ffffff";
/** Seconds in which the sign makes up for most of a turn of the head, so that it floats instead of sticking. */
const FOLLOW_SECONDS = 0.35;
const FULL_TURN = 2 * Math.PI;

const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** A ring with a percentage that floats in front of the person while the picture gets sharper. */
export class ProgressSign {
  private readonly context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  private readonly program: ShaderProgram;
  private readonly texture: WebGLTexture;
  /** Without attributes of its own; the corners come from their numbers. */
  private readonly vertexArray: WebGLVertexArrayObject | null;
  private shownPercent = -1;
  private direction: { heading: number; pitch: number } | null = null;
  private placement: { readonly centre: number[]; readonly right: number[]; readonly up: number[] } | null = null;

  constructor(private readonly gl: WebGL2RenderingContext) {
    const canvas = document.createElement("canvas");
    canvas.width = TEXTURE_SIZE;
    canvas.height = TEXTURE_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot draw the progress of VR.");
    this.context = context;
    this.program = createMeshProgram(gl, { vertex: SIGN_VERTEX, fragment: SIGN_FRAGMENT }, "VR progress");
    const texture = gl.createTexture();
    if (!texture) throw new GpuAllocationError(0, gl.getError());
    this.texture = texture;
    this.vertexArray = gl.createVertexArray();
  }

  /** Call it once per frame, before the eyes are drawn. */
  update(head: HeadPose, { progress, place }: SignState, seconds: number): void {
    this.showPercent(Math.floor(progress * 100));
    this.follow(head, seconds);
    this.placement = this.placeAt(head, PLACEMENTS[place]);
  }

  drawEye({ framebuffer, viewport, clipFromRoom }: { framebuffer: WebGLFramebuffer | null; viewport: Region; clipFromRoom: Matrix4 }): void {
    if (!this.placement || !this.program.isReady()) return;
    const gl = this.gl;
    const { centre, right, up } = this.placement;
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, this.texture);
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
    this.gl.deleteTexture(this.texture);
    this.gl.deleteVertexArray(this.vertexArray);
  }

  private follow({ matrix }: HeadPose, seconds: number): void {
    const [x, y, z] = [-matrix[8]!, -matrix[9]!, -matrix[10]!];
    const heading = Math.atan2(-x, -z);
    const pitch = Math.asin(Math.min(1, Math.max(-1, y)));
    this.direction ??= { heading, pitch };
    const share = 1 - Math.exp(-seconds / FOLLOW_SECONDS);
    this.direction.heading += wrapAngle(heading - this.direction.heading) * share;
    this.direction.pitch += (pitch - this.direction.pitch) * share;
  }

  private placeAt({ position }: HeadPose, { distance, halfSize, drop }: Placement) {
    const { heading, pitch } = this.direction!;
    const [sh, ch, sp, cp] = [Math.sin(heading), Math.cos(heading), Math.sin(pitch - drop), Math.cos(pitch - drop)];
    return {
      centre: [position.x - sh * cp * distance, position.y + sp * distance, position.z - ch * cp * distance],
      right: [ch * halfSize, 0, -sh * halfSize],
      up: [sh * sp * halfSize, cp * halfSize, ch * sp * halfSize],
    };
  }

  private showPercent(percent: number): void {
    if (percent === this.shownPercent) return;
    this.shownPercent = percent;
    const { context, gl } = this;
    const middle = TEXTURE_SIZE / 2;
    const circle = (radius: number, share: number) => {
      context.beginPath();
      context.arc(middle, middle, radius, -FULL_TURN / 4, FULL_TURN * (share - 0.25));
    };
    context.clearRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    context.fillStyle = PLATE_COLOR;
    circle(middle - 2, 1);
    context.fill();
    context.lineWidth = RING_WIDTH;
    context.lineCap = "round";
    context.strokeStyle = TRACK_COLOR;
    circle(RING_RADIUS, 1);
    context.stroke();
    context.strokeStyle = RING_COLOR;
    circle(RING_RADIUS, percent / 100);
    context.stroke();
    context.fillStyle = TEXT_COLOR;
    context.font = "600 64px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(`${percent}%`, middle, middle + 4);
    bindTexture(gl, UNIT.image, gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, context.canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
}
