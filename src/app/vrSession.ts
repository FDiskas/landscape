import { ComfortPacer, type PaceReport } from "../engine/vr/comfortPacer";
import type { Panorama } from "../engine/vr/panorama";
import { multiply, RoomAnchor, type Outlook } from "../engine/vr/roomAnchor";

/** The calmest rate a Quest offers. */
const TARGET_FRAME_RATE = 72;

/** A finished panorama, and what is needed to show it. */
export interface VrStage {
  readonly gl: WebGL2RenderingContext;
  readonly panorama: Panorama;
  /** What lies straight ahead of the person at the start. */
  readonly outlook: Outlook;
}

/** Asks for the target rate where the headset lets a page choose. Never wait for it: some headsets do not answer. */
async function requestTargetRate(session: XRSession, pacer: ComfortPacer): Promise<void> {
  if (!session.supportedFrameRates?.includes(TARGET_FRAME_RATE)) return;
  try {
    await session.updateTargetFrameRate(TARGET_FRAME_RATE);
    pacer.changeRate(session.frameRate ?? TARGET_FRAME_RATE);
  } catch {
    // The headset keeps its own rate, and the pacer learns it.
  }
}

/** One stay in the headset. Nothing is traced here: each frame only looks at the finished panorama. */
class VrSession {
  private anchor: RoomAnchor | null = null;
  private lastFrameAt = 0;
  private problem: unknown = null;
  private drawnFrames = 0;

  constructor(
    private readonly session: XRSession,
    private readonly stage: VrStage & {
      readonly layer: XRWebGLLayer;
      readonly space: XRReferenceSpace;
      readonly pacer: ComfortPacer;
    },
  ) {
    // After a recentre, the way the person faces is again the way the scene's camera looks.
    stage.space.addEventListener("reset", () => {
      this.anchor = null;
    });
  }

  start(): void {
    this.session.requestAnimationFrame(this.onFrame);
  }

  /** Call it after the session has ended. */
  assertPictureWasShown(): void {
    if (this.problem) throw this.problem;
    if (this.drawnFrames === 0) throw new Error("the headset did not show any picture.");
  }

  private readonly onFrame = (now: number, xrFrame: XRFrame): void => {
    this.session.requestAnimationFrame(this.onFrame);
    if (this.problem) return;
    try {
      this.drawFrame(now, xrFrame);
    } catch (problem) {
      this.problem = problem;
      void this.session.end();
    }
  };

  private drawFrame(now: number, xrFrame: XRFrame): void {
    const { gl, layer, space, pacer, outlook } = this.stage;
    if (this.lastFrameAt > 0) pacer.record(now - this.lastFrameAt);
    this.lastFrameAt = now;
    const pose = xrFrame.getViewerPose(space);
    if (!pose) return;
    this.anchor ??= new RoomAnchor(pose.transform, outlook);
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.drawEyes(pose, this.anchor);
    this.drawnFrames += 1;
  }

  private drawEyes(pose: XRViewerPose, anchor: RoomAnchor): void {
    const { layer, panorama, pacer } = this.stage;
    const { scale, foveation } = pacer.eyeDetail;
    if (layer.fixedFoveation !== undefined && layer.fixedFoveation !== null) layer.fixedFoveation = foveation;
    for (const eye of pose.views) {
      eye.requestViewportScale?.(scale);
      const viewport = layer.getViewport(eye);
      if (!viewport) continue;
      const eyeFromScene = multiply(eye.transform.inverse.matrix, anchor.roomFromScene);
      panorama.drawEye({ framebuffer: layer.framebuffer, viewport, clipFromScene: multiply(eye.projectionMatrix, eyeFromScene) });
    }
  }
}

/** Shows a finished panorama in the headset until the person leaves. Browsers allow it only shortly after a click. */
export async function runVrSession(xr: XRSystem, stage: VrStage): Promise<PaceReport> {
  const { gl } = stage;
  const session = await xr.requestSession("immersive-vr");
  // From the start, so that leaving VR always gives the page back, whatever the headset still owes an answer.
  const ended = new Promise<void>((resolve) => session.addEventListener("end", () => resolve(), { once: true }));
  const unlessEnded = <T>(step: Promise<T>): Promise<T> =>
    Promise.race([
      step,
      ended.then(() => {
        throw new Error("the session ended before it could show a picture.");
      }),
    ]);
  try {
    const layer = new XRWebGLLayer(session, gl, { alpha: false, antialias: false, depth: true, stencil: false });
    await unlessEnded(Promise.resolve(session.updateRenderState({ baseLayer: layer })));
    const space = await unlessEnded(session.requestReferenceSpace("local"));
    const pacer = new ComfortPacer(session.frameRate ?? null);
    const visit = new VrSession(session, { ...stage, layer, space, pacer });
    visit.start();
    void requestTargetRate(session, pacer);
    await ended;
    visit.assertPictureWasShown();
    return pacer.report;
  } catch (problem) {
    // Never leave the person in an empty headset. The session may have ended by itself already.
    await session.end().catch(() => undefined);
    throw problem;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
