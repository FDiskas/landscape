import type { HeadPose } from "./roomAnchor";
import {
  ACCENT_COLOR,
  facingOf,
  placeAround,
  PLATE_COLOR,
  PlateImage,
  TEXT_COLOR,
  TRACK_COLOR,
  type Facing,
  type PlatePainter,
  type PlatePlace,
  type RoomEye,
} from "./roomPlate";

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
/** Seconds in which the sign makes up for most of a turn of the head, so that it floats instead of sticking. */
const FOLLOW_SECONDS = 0.35;
const FULL_TURN = 2 * Math.PI;

const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** A ring with a percentage that floats in front of the person while the picture gets sharper. */
export class ProgressSign {
  private readonly image: PlateImage;
  private shownPercent = -1;
  private facing: Facing | null = null;
  private place: PlatePlace | null = null;

  constructor(
    gl: WebGL2RenderingContext,
    private readonly painter: PlatePainter,
  ) {
    this.image = new PlateImage(gl, { width: TEXTURE_SIZE, height: TEXTURE_SIZE });
  }

  /** Call it once per frame, before the eyes are drawn. */
  update(head: HeadPose, { progress, place }: SignState, seconds: number): void {
    this.showPercent(Math.floor(progress * 100));
    this.facing = this.follow(facingOf(head), seconds);
    const { distance, halfSize, drop } = PLACEMENTS[place];
    const { heading, pitch } = this.facing;
    this.place = placeAround(head.position, { heading, pitch: pitch - drop }, { distance, halfWidth: halfSize, halfHeight: halfSize });
  }

  drawEye(eye: RoomEye): void {
    if (this.place) this.painter.draw(eye, this.image, this.place);
  }

  dispose(): void {
    this.image.dispose();
  }

  private follow(head: Facing, seconds: number): Facing {
    const { heading, pitch } = this.facing ?? head;
    const share = 1 - Math.exp(-seconds / FOLLOW_SECONDS);
    return { heading: heading + wrapAngle(head.heading - heading) * share, pitch: pitch + (head.pitch - pitch) * share };
  }

  private showPercent(percent: number): void {
    if (percent === this.shownPercent) return;
    this.shownPercent = percent;
    const { context } = this.image;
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
    context.strokeStyle = ACCENT_COLOR;
    circle(RING_RADIUS, percent / 100);
    context.stroke();
    context.fillStyle = TEXT_COLOR;
    context.font = "600 64px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(`${percent}%`, middle, middle + 4);
    this.image.upload();
  }
}
