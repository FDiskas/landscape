import type { CameraState } from "../engine/camera";
import type { Vec3 } from "../engine/catalog";
import { GpuContextLostError } from "../engine/gl";
import type { LightningFlash } from "../engine/lightning";
import type { ResolvedScene } from "../engine/settings";
import { ComfortPacer, type PaceReport } from "../engine/vr/comfortPacer";
import { ControlPanel } from "../engine/vr/controlPanel";
import { PanelControls } from "../engine/vr/panelControls";
import { PanelLayout } from "../engine/vr/panelLayout";
import { ProgressSign } from "../engine/vr/progressSign";
import { multiply, outlookFor, RoomAnchor, type HeadPose, type Outlook } from "../engine/vr/roomAnchor";
import { PlatePainter, type RoomEye } from "../engine/vr/roomPlate";
import { motionUniforms } from "../engine/vr/viewMotion";
import { ViewStorm } from "../engine/vr/viewStorm";
import { VrLightning } from "../engine/vr/vrLightning";
import type { EyeView, VrPicture } from "../engine/vr/vrPicture";
import { VrRain } from "../engine/vr/vrRain";
import { calmMotion } from "./calmMotion";
import { readDepthPreference, writeDepthPreference } from "./depthPreference";
import { sceneryOfStoredView } from "./storedScene";
import { StoredVrScene } from "./storedVrScene";
import { VrGallery } from "./vrGallery";
import { VrPointers } from "./vrPointers";

/** The calmest rate a Quest offers. */
const TARGET_FRAME_RATE = 72;
/** What surrounds the person until the first picture is there. */
const EMPTY_ROOM = [0.02, 0.026, 0.04] as const;
/** The ring stays until there is a picture: a file that has arrived must still be opened. */
const MOST_LOADING_PROGRESS = 0.99;
/** A pause of the headset must not turn into one long step. */
const LONGEST_STEP_S = 0.1;
const deviceStorage = () => localStorage;

/** The view that a picture shows, for what VR draws and moves by itself. */
export interface VrScenery {
  readonly scene: ResolvedScene;
  readonly camera: Pick<CameraState, "altitude">;
}

/** What a stay in the headset shows. */
export interface VrStage {
  readonly gl: WebGL2RenderingContext;
  /** What lies straight ahead of the person at the start. */
  readonly outlook: Outlook;
  /** The gallery scene that VR starts with; null when the view is none of them. */
  readonly startSceneId: string | null;
  /** Asked in each frame until there is a picture to show or to paint; null until then. */
  readonly findPicture: () => VrPicture | null;
  /** Asked once there is a picture: the light and weather that belong to it. */
  readonly findScenery: () => VrScenery | null;
  /** How far a picture that is still on its way has come, 0 to 1. */
  readonly loadingProgress: () => number;
  /** Told in each frame which step of the picture is being painted (from 1), and how far what is seen has come. */
  readonly onProgress: (step: number, percent: number) => void;
}

export interface VrReport {
  readonly pace: PaceReport;
  /** Seconds in the headset until there was a picture; null when the person left before. */
  readonly pictureAfterSeconds: number | null;
  /** How far the sharpness of what the person saw last had come, 0 to 100. */
  readonly sharpnessPercent: number;
  /** The gallery scene that the person went to and left from; null when that was the view VR started with. */
  readonly chosenSceneId: string | null;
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

const gazeOf = ({ matrix }: HeadPose): Vec3 => [-matrix[8]!, -matrix[9]!, -matrix[10]!];

/**
 * One stay in the headset. Every frame draws the picture as far as it is finished, and uses the time that is left
 * to make it sharper. The page's own frames stop meanwhile, so all work happens here.
 */
class VrSession {
  private anchor: RoomAnchor | null = null;
  /** The picture of the view that VR started with. */
  private startPicture: VrPicture | null = null;
  private isLeaving = false;
  private readonly plates: PlatePainter;
  private readonly sign: ProgressSign;
  private readonly pointers: VrPointers;
  private readonly gallery: VrGallery;
  private readonly controls: PanelControls;
  private readonly panel: ControlPanel;
  private readonly lightning: VrLightning;
  private readonly rain: VrRain;
  private weather: { readonly scene: ResolvedScene; readonly storm: ViewStorm } | null = null;
  private flash: LightningFlash | null = null;
  private readonly isCalm = calmMotion().matches;
  private sharpnessPercent = 0;
  private startedAt = 0;
  private lastFrameAt = 0;
  private pictureAfterSeconds: number | null = null;
  private problem: unknown = null;

  constructor(
    private readonly session: XRSession,
    private readonly stage: VrStage & {
      readonly layer: XRWebGLLayer;
      readonly space: XRReferenceSpace;
      readonly pacer: ComfortPacer;
    },
  ) {
    this.plates = new PlatePainter(stage.gl);
    this.sign = new ProgressSign(stage.gl, this.plates);
    this.pointers = new VrPointers(session, stage.space);
    this.gallery = new VrGallery({
      startId: stage.startSceneId,
      open: (url) => new StoredVrScene({ gl: stage.gl, urls: [url] }),
    });
    this.controls = new PanelControls(new PanelLayout(this.gallery.scenes.length), readDepthPreference(deviceStorage), {
      onClose: (settings) => writeDepthPreference(deviceStorage, settings),
      onScene: (index) => this.gallery.choose(index),
      onExit: () => this.leave(),
    });
    this.panel = new ControlPanel(stage.gl, this.plates, { controls: this.controls, choice: this.gallery });
    this.lightning = new VrLightning(stage.gl);
    this.rain = new VrRain(stage.gl);
    // After a recentre, the way the person faces is again the way the scene's camera looks.
    stage.space.addEventListener("reset", () => {
      this.anchor = null;
      this.controls.close();
    });
  }

  start(): void {
    this.session.requestAnimationFrame(this.onFrame);
  }

  /** Call it after the session has ended. */
  finish(): VrReport {
    const chosenSceneId = this.gallery.place?.scene.id ?? null;
    this.controls.close();
    this.gallery.dispose();
    this.panel.dispose();
    this.sign.dispose();
    this.plates.dispose();
    this.lightning.dispose();
    this.rain.dispose();
    if (this.problem) throw this.problem;
    if (this.startedAt === 0) throw new Error("the headset did not show any picture.");
    const { pictureAfterSeconds, sharpnessPercent } = this;
    return { pace: this.stage.pacer.report, pictureAfterSeconds, sharpnessPercent, chosenSceneId };
  }

  private leave(): void {
    this.isLeaving = true;
    void this.session.end();
  }

  private get picture(): VrPicture | null {
    const { place } = this.gallery;
    return place ? place.source.picture : this.startPicture;
  }

  private get outlook(): Outlook {
    const { place } = this.gallery;
    return place ? outlookFor(place.scene.view.camera) : this.stage.outlook;
  }

  private readonly onFrame = (now: number, xrFrame: XRFrame): void => {
    this.session.requestAnimationFrame(this.onFrame);
    if (this.problem || this.isLeaving) return;
    try {
      this.drawFrame(now, xrFrame);
    } catch (problem) {
      this.problem = problem;
      void this.session.end();
    }
  };

  private drawFrame(now: number, xrFrame: XRFrame): void {
    const { gl, layer, space, pacer } = this.stage;
    if (gl.isContextLost()) throw new GpuContextLostError();
    const frameMs = this.lastFrameAt > 0 ? now - this.lastFrameAt : 0;
    this.lastFrameAt = now;
    if (this.pictureAfterSeconds !== null) pacer.record({ frameMs, isPainting: this.isPreparing });
    const pose = xrFrame.getViewerPose(space);
    if (!pose) return;
    this.startedAt ||= now;
    if (this.gallery.advance()) this.enterScene();
    this.anchor ??= new RoomAnchor(pose.transform, this.outlook);
    this.startPicture ??= this.stage.findPicture();
    const gaze = this.anchor.sceneDirection(gazeOf(pose.transform));
    const seconds = Math.min(LONGEST_STEP_S, frameMs / 1000);
    this.updateSign(pose.transform, gaze, seconds);
    this.updateControls(xrFrame, pose.transform, seconds);
    if (this.isLeaving) return;
    if (this.picture?.canBeShown) this.weather ??= this.findWeather();
    if (this.weather && !this.isCalm) this.followStorm(this.weather.storm, { seconds: now / 1000, gaze });
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    gl.clearColor(...EMPTY_ROOM, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.drawEyes(pose, this.anchor);
    this.picture?.paint({ gaze, frameMs, displayMs: pacer.displayMs });
    if (!this.picture?.canBeShown) return;
    this.pictureAfterSeconds ??= (now - this.startedAt) / 1000;
    this.gallery.preload();
  }

  /** Work beside the eye pictures makes frames late, which says nothing about how long the eye pictures take. */
  private get isPreparing(): boolean {
    return this.gallery.openingId !== null || (this.picture?.isPainting ?? false);
  }

  /** The way the person faces becomes the way the new scene's camera looks. */
  private enterScene(): void {
    this.anchor = null;
    this.weather = null;
    this.flash = null;
  }

  private findWeather(): VrSession["weather"] {
    const { place } = this.gallery;
    const scenery = place ? sceneryOfStoredView(place.scene.view) : this.stage.findScenery();
    return scenery && { scene: scenery.scene, storm: new ViewStorm(scenery.scene, scenery.camera) };
  }

  private followStorm(storm: ViewStorm, { seconds, gaze }: { readonly seconds: number; readonly gaze: Vec3 }): void {
    this.flash = storm.flashAt(seconds, gaze);
    if (storm.isBrewing(seconds)) this.lightning.prepare();
  }

  /** What was pressed before there is a picture must not open the panel later, so the pointers are read in any case. */
  private updateControls(xrFrame: XRFrame, head: HeadPose, seconds: number): void {
    const pointers = this.pointers.read(xrFrame);
    if (!this.picture?.canBeShown) return;
    this.controls.nearestKm = this.picture.surroundings.nearestKm;
    this.controls.update({ head, pointers, seconds });
    this.panel.update(pointers);
  }

  private updateSign(head: HeadPose, gaze: Vec3, seconds: number): void {
    const { picture } = this;
    const progress = picture?.progressAt(gaze) ?? Math.min(MOST_LOADING_PROGRESS, this.stage.loadingProgress());
    this.sharpnessPercent = Math.floor(progress * 100);
    this.stage.onProgress((picture?.finishedStages ?? 0) + 1, this.sharpnessPercent);
    if (this.isSignShown) this.sign.update(head, { progress, place: picture?.canBeShown ? "below" : "ahead" }, seconds);
  }

  private get isSignShown(): boolean {
    return this.sharpnessPercent < 100;
  }

  private drawEyes(pose: XRViewerPose, anchor: RoomAnchor): void {
    const { layer, pacer } = this.stage;
    const { scale, foveation } = pacer.eyeDetail;
    if (layer.fixedFoveation !== undefined && layer.fixedFoveation !== null) layer.fixedFoveation = foveation;
    const { depth, eyeDistance } = this.controls.settings;
    const { framebuffer } = layer;
    const seconds = (this.lastFrameAt - this.startedAt) / 1000;
    const motion = this.weather && motionUniforms(this.weather.scene, { seconds, isCalm: this.isCalm });
    for (const eye of pose.views) {
      eye.requestViewportScale?.(scale);
      const viewport = layer.getViewport(eye);
      if (!viewport) continue;
      const clipFromRoom = multiply(eye.projectionMatrix, eye.transform.inverse.matrix);
      const roomFromScene = anchor.roomFromSceneFor(eye.transform.position, pose.transform.position, eyeDistance);
      if (this.picture?.canBeShown && motion) {
        this.drawScene(this.picture, { framebuffer, viewport, clipFromScene: multiply(clipFromRoom, roomFromScene), depth, motion });
      }
      this.drawPlates({ framebuffer, viewport, clipFromRoom });
    }
  }

  private drawPlates(eye: RoomEye): void {
    // The ring would lie behind the buttons of the panel.
    if (this.isSignShown && !this.controls.place) this.sign.drawEye(eye);
    this.panel.drawEye(eye);
  }

  private drawScene(picture: VrPicture, eye: EyeView): void {
    picture.drawEye(eye);
    if (!this.isCalm) this.rain.drawEye(eye, picture.surroundings.rainOverhead);
    if (this.flash) this.lightning.drawEye(eye, picture, this.flash);
  }
}

/** Shows the stage in the headset until the person leaves. Browsers allow it only right after a click. */
export async function runVrSession(xr: XRSystem, stage: VrStage): Promise<VrReport> {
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
    await unlessEnded(gl.makeXRCompatible());
    const layer = new XRWebGLLayer(session, gl, { alpha: false, antialias: false, depth: true, stencil: false });
    await unlessEnded(Promise.resolve(session.updateRenderState({ baseLayer: layer })));
    const space = await unlessEnded(session.requestReferenceSpace("local"));
    const pacer = new ComfortPacer(session.frameRate ?? null);
    const visit = new VrSession(session, { ...stage, layer, space, pacer });
    visit.start();
    void requestTargetRate(session, pacer);
    await ended;
    return visit.finish();
  } catch (problem) {
    // Never leave the person in an empty headset. The session may have ended by itself already.
    await session.end().catch(() => undefined);
    throw problem;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
