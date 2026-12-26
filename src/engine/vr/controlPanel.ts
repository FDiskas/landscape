import type { Vec3 } from "../catalog";
import type { PanelControls, RoomPointer } from "./panelControls";
import { PANEL_MARGIN, SLIDERS, TILE_PICTURE_HEIGHT, type PanelBox, type Slider, type Track } from "./panelLayout";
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
const EXIT_COLOR = "rgba(206, 78, 66, 0.9)";
/** Lies over the picture of a scene that is not there yet. */
const VEIL_COLOR = "rgba(14, 17, 24, 0.6)";
const TILE_RADIUS = 14;
const TILE_FRAME = 6;
const NAME_BELOW_PICTURE = 30;
const TITLE_BASELINE = 62;
const LABEL_ABOVE_TRACK = 38;
const HINT_BELOW_TRACK = 52;
const DOT_PIXELS = 64;
const DOT_HALF_SIZE_M = 0.011;

const font = (weight: number, pixels: number) => `${weight} ${pixels}px system-ui, sans-serif`;
const trackX = ({ left, right }: Track, share: number) => left + share * (right - left);

export interface PanelScene {
  readonly id: string;
  readonly name: string;
  /** Address of a small picture; null when there is none. */
  readonly pictureUrl: string | null;
}

/** The scenes to choose from, in the order of the panel's layout. */
export interface SceneChoice {
  readonly scenes: readonly PanelScene[];
  readonly shownId: string;
  /** The scene that was chosen and is not ready yet. */
  readonly openingId: string | null;
  /** The scene that was chosen last and could not be opened. */
  readonly failedId: string | null;
}

function loadPicture(url: string): HTMLImageElement {
  const picture = new Image();
  picture.src = url;
  return picture;
}

const hasArrived = ({ complete, naturalWidth }: HTMLImageElement): boolean => complete && naturalWidth > 0;

function pointAt({ centre, right, up }: PlatePlace, across: number, upward: number): Vec3 {
  const along = (axis: 0 | 1 | 2) => centre[axis] + right[axis] * across + up[axis] * upward;
  return [along(0), along(1), along(2)];
}

function resized(way: Vec3, length: number): Vec3 {
  const factor = length / Math.hypot(...way);
  return [way[0] * factor, way[1] * factor, way[2] * factor];
}

/** Shows the scenes, the depth sliders and the way out, and a dot where each controller or hand points. */
export class ControlPanel {
  private readonly image: PlateImage;
  private readonly dot: PlateImage;
  private dots: readonly PlatePlace[] = [];
  private readonly scenePictures: ReadonlyMap<string, HTMLImageElement>;
  /** The values that the picture of the panel shows. */
  private shown = "";

  constructor(
    gl: WebGL2RenderingContext,
    private readonly painter: PlatePainter,
    private readonly content: { readonly controls: PanelControls; readonly choice: SceneChoice },
  ) {
    this.image = new PlateImage(gl, content.controls.layout);
    this.scenePictures = new Map(
      content.choice.scenes.flatMap(({ id, pictureUrl }) => (pictureUrl === null ? [] : [[id, loadPicture(pictureUrl)] as const])),
    );
    this.dot = new PlateImage(gl, { width: DOT_PIXELS, height: DOT_PIXELS });
    this.paintDot();
  }

  /** Call it once per frame, after the controls and before the eyes are drawn. */
  update(pointers: readonly RoomPointer[]): void {
    const { place } = this.content.controls;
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
    const { place } = this.content.controls;
    if (!place) return;
    this.painter.draw(eye, this.image, place);
    for (const dot of this.dots) this.painter.draw(eye, this.dot, dot);
  }

  dispose(): void {
    this.image.dispose();
    this.dot.dispose();
  }

  private repaint(): void {
    const { controls, choice } = this.content;
    const { settings, mostEyeDistance } = controls;
    const { shownId, openingId, failedId } = choice;
    const picturesArrived = Array.from(this.scenePictures.values()).filter(hasArrived).length;
    const values = JSON.stringify([settings, mostEyeDistance, shownId, openingId, failedId, picturesArrived]);
    if (values === this.shown) return;
    this.shown = values;
    this.paintBackground();
    choice.scenes.forEach((scene, index) => this.paintScene(scene, controls.layout.tiles[index]!));
    for (const slider of Object.values(SLIDERS)) this.paintSlider(slider);
    this.paintButton("Reset depth", controls.layout.resetButton, TRACK_COLOR);
    this.paintButton("Exit VR", controls.layout.exitButton, EXIT_COLOR);
    this.image.upload();
  }

  private paintBackground(): void {
    const { context } = this.image;
    const { width, height } = this.content.controls.layout;
    context.clearRect(0, 0, width, height);
    context.fillStyle = PLATE_COLOR;
    context.beginPath();
    context.roundRect(0, 0, width, height, CORNER_RADIUS);
    context.fill();
    this.write("Scenes", { x: PANEL_MARGIN, y: TITLE_BASELINE, font: font(600, 36) });
    this.write("Press outside to close", { x: width - PANEL_MARGIN, y: TITLE_BASELINE, font: font(400, 24), align: "right", color: HINT_COLOR });
  }

  private paintScene({ id, name }: PanelScene, { left, top, width }: PanelBox): void {
    const { context } = this.image;
    const picture = this.scenePictures.get(id);
    const isShown = id === this.content.choice.shownId;
    context.save();
    context.beginPath();
    context.roundRect(left, top, width, TILE_PICTURE_HEIGHT, TILE_RADIUS);
    context.fillStyle = TRACK_COLOR;
    context.fill();
    context.clip();
    if (picture && hasArrived(picture)) context.drawImage(picture, left, top, width, TILE_PICTURE_HEIGHT);
    this.paintSceneNote(id, { left, top, width, height: TILE_PICTURE_HEIGHT });
    context.restore();
    if (isShown) this.paintFrame({ left, top, width, height: TILE_PICTURE_HEIGHT });
    const color = isShown ? ACCENT_COLOR : TEXT_COLOR;
    this.write(name, { x: left + width / 2, y: top + TILE_PICTURE_HEIGHT + NAME_BELOW_PICTURE, font: font(600, 22), align: "center", color });
  }

  private paintSceneNote(id: string, { left, top, width, height }: PanelBox): void {
    const { openingId, failedId } = this.content.choice;
    if (id !== openingId && id !== failedId) return;
    const { context } = this.image;
    context.fillStyle = VEIL_COLOR;
    context.fillRect(left, top, width, height);
    const note = id === openingId ? "Opening…" : "Not available";
    this.write(note, { x: left + width / 2, y: top + height / 2 + 8, font: font(600, 24), align: "center" });
  }

  private paintFrame({ left, top, width, height }: PanelBox): void {
    const { context } = this.image;
    context.strokeStyle = ACCENT_COLOR;
    context.lineWidth = TILE_FRAME;
    context.beginPath();
    context.roundRect(left, top, width, height, TILE_RADIUS);
    context.stroke();
  }

  private paintSlider({ id, label, hint, shareOf, format }: Slider): void {
    const { settings, mostEyeDistance, layout } = this.content.controls;
    const track = layout.tracks[id];
    const value = settings[id];
    const knobX = trackX(track, shareOf(value));
    const allowedX = id === "eyeDistance" ? trackX(track, shareOf(mostEyeDistance)) : track.right;
    this.write(label, { x: track.left, y: track.y - LABEL_ABOVE_TRACK, font: font(600, 28) });
    this.write(format(value), { x: track.right, y: track.y - LABEL_ABOVE_TRACK, font: font(600, 28), align: "right" });
    this.paintTrack(track, FORBIDDEN_TRACK_COLOR);
    this.paintTrack({ ...track, right: allowedX }, TRACK_COLOR);
    this.paintTrack({ ...track, right: knobX }, ACCENT_COLOR);
    const { context } = this.image;
    context.fillStyle = TEXT_COLOR;
    context.beginPath();
    context.arc(knobX, track.y, KNOB_RADIUS, 0, 2 * Math.PI);
    context.fill();
    this.write(hint, { x: track.left, y: track.y + HINT_BELOW_TRACK, font: font(400, 20), color: HINT_COLOR });
  }

  private paintTrack({ left, right, y }: Track, color: string): void {
    const { context } = this.image;
    context.strokeStyle = color;
    context.lineWidth = TRACK_THICKNESS;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(right, y);
    context.stroke();
  }

  private paintButton(label: string, { left, top, width, height }: PanelBox, color: string): void {
    const { context } = this.image;
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(left, top, width, height, height / 2);
    context.fill();
    this.write(label, { x: left + width / 2, y: top + height / 2 + 10, font: font(600, 28), align: "center" });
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
