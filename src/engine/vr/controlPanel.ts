import type { Vec3 } from "../catalog";
import type { DepthControls, RoomPointer } from "./depthControls";
import { PANEL_HEIGHT, PANEL_WIDTH, RESET_BUTTON, SLIDERS, TRACK_LEFT, TRACK_RIGHT, type Slider } from "./depthPanelLayout";
import {
  ACCENT_COLOR,
  PLATE_COLOR,
  PlateImage,
  pointOnPlate,
  TEXT_COLOR,
  TRACK_COLOR,
  type PlatePainter,
  type PlatePlace,
  type RoomEye,
} from "./roomPlate";

const CORNER_RADIUS = 36;
const TRACK_THICKNESS = 12;
const KNOB_RADIUS = 22;
/** The part of a track that this scene does not allow. */
const FORBIDDEN_TRACK_COLOR = "rgba(255, 255, 255, 0.07)";
const HINT_COLOR = "rgba(255, 255, 255, 0.65)";
const TITLE_BASELINE = 62;
const LABEL_ABOVE_TRACK = 38;
const HINT_BELOW_TRACK = 48;
const DOT_PIXELS = 64;
const DOT_HALF_SIZE_M = 0.011;

const font = (weight: number, pixels: number) => `${weight} ${pixels}px system-ui, sans-serif`;
const trackX = (share: number) => TRACK_LEFT + share * (TRACK_RIGHT - TRACK_LEFT);

function pointAt({ centre, right, up }: PlatePlace, across: number, upward: number): Vec3 {
  const along = (axis: 0 | 1 | 2) => centre[axis] + right[axis] * across + up[axis] * upward;
  return [along(0), along(1), along(2)];
}

function resized(way: Vec3, length: number): Vec3 {
  const factor = length / Math.hypot(...way);
  return [way[0] * factor, way[1] * factor, way[2] * factor];
}

/** Shows the sliders of the depth controls, and a dot where each controller or hand points. */
export class DepthPanel {
  private readonly image: PlateImage;
  private readonly dot: PlateImage;
  private dots: readonly PlatePlace[] = [];
  /** The values that the picture of the panel shows. */
  private shown = "";

  constructor(
    gl: WebGL2RenderingContext,
    private readonly painter: PlatePainter,
    private readonly controls: DepthControls,
  ) {
    this.image = new PlateImage(gl, { width: PANEL_WIDTH, height: PANEL_HEIGHT });
    this.dot = new PlateImage(gl, { width: DOT_PIXELS, height: DOT_PIXELS });
    this.paintDot();
  }

  /** Call it once per frame, after the controls and before the eyes are drawn. */
  update(pointers: readonly RoomPointer[]): void {
    const { place } = this.controls;
    if (!place) return;
    this.dots = pointers.flatMap(({ ray }) => {
      const point = pointOnPlate(ray, place);
      if (!point) return [];
      const centre = pointAt(place, point.across, point.upward);
      return [{ centre, right: resized(place.right, DOT_HALF_SIZE_M), up: resized(place.up, DOT_HALF_SIZE_M) }];
    });
    this.repaint();
  }

  drawEye(eye: RoomEye): void {
    const { place } = this.controls;
    if (!place) return;
    this.painter.draw(eye, this.image, place);
    for (const dot of this.dots) this.painter.draw(eye, this.dot, dot);
  }

  dispose(): void {
    this.image.dispose();
    this.dot.dispose();
  }

  private repaint(): void {
    const { settings, mostEyeDistance } = this.controls;
    const values = JSON.stringify([settings, mostEyeDistance]);
    if (values === this.shown) return;
    this.shown = values;
    this.paintBackground();
    for (const slider of SLIDERS) this.paintSlider(slider);
    this.paintReset();
    this.image.upload();
  }

  private paintBackground(): void {
    const { context } = this.image;
    context.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
    context.fillStyle = PLATE_COLOR;
    context.beginPath();
    context.roundRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT, CORNER_RADIUS);
    context.fill();
    this.write("3D depth", { x: TRACK_LEFT, y: TITLE_BASELINE, font: font(600, 36) });
    this.write("Press outside to close", { x: TRACK_RIGHT, y: TITLE_BASELINE, font: font(400, 24), align: "right", color: HINT_COLOR });
  }

  private paintSlider({ id, label, hint, trackY, shareOf, format }: Slider): void {
    const { settings, mostEyeDistance } = this.controls;
    const value = settings[id];
    const knobX = trackX(shareOf(value));
    const allowedX = id === "eyeDistance" ? trackX(shareOf(mostEyeDistance)) : TRACK_RIGHT;
    this.write(label, { x: TRACK_LEFT, y: trackY - LABEL_ABOVE_TRACK, font: font(600, 30) });
    this.write(format(value), { x: TRACK_RIGHT, y: trackY - LABEL_ABOVE_TRACK, font: font(600, 30), align: "right" });
    this.paintTrack(trackY, TRACK_RIGHT, FORBIDDEN_TRACK_COLOR);
    this.paintTrack(trackY, allowedX, TRACK_COLOR);
    this.paintTrack(trackY, knobX, ACCENT_COLOR);
    const { context } = this.image;
    context.fillStyle = TEXT_COLOR;
    context.beginPath();
    context.arc(knobX, trackY, KNOB_RADIUS, 0, 2 * Math.PI);
    context.fill();
    this.write(hint, { x: TRACK_LEFT, y: trackY + HINT_BELOW_TRACK, font: font(400, 24), color: HINT_COLOR });
  }

  private paintTrack(y: number, right: number, color: string): void {
    const { context } = this.image;
    context.strokeStyle = color;
    context.lineWidth = TRACK_THICKNESS;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(TRACK_LEFT, y);
    context.lineTo(right, y);
    context.stroke();
  }

  private paintReset(): void {
    const { context } = this.image;
    const { left, top, width, height } = RESET_BUTTON;
    context.fillStyle = TRACK_COLOR;
    context.beginPath();
    context.roundRect(left, top, width, height, height / 2);
    context.fill();
    this.write("Reset", { x: left + width / 2, y: top + height / 2 + 10, font: font(600, 28), align: "center" });
  }

  private write(
    text: string,
    look: { readonly x: number; readonly y: number; readonly font: string; readonly align?: CanvasTextAlign; readonly color?: string },
  ): void {
    const { context } = this.image;
    context.font = look.font;
    context.textAlign = look.align ?? "left";
    context.textBaseline = "alphabetic";
    context.fillStyle = look.color ?? TEXT_COLOR;
    context.fillText(text, look.x, look.y);
  }

  private paintDot(): void {
    const { context } = this.dot;
    const middle = DOT_PIXELS / 2;
    context.fillStyle = TEXT_COLOR;
    context.strokeStyle = PLATE_COLOR;
    context.lineWidth = DOT_PIXELS / 8;
    context.beginPath();
    context.arc(middle, middle, middle - context.lineWidth, 0, 2 * Math.PI);
    context.fill();
    context.stroke();
    this.dot.upload();
  }
}
