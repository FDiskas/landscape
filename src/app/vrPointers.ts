import type { RoomPointer } from "../engine/vr/panelControls";

/** Where the standard layout of controllers has the thumbstick's way to the side. */
const STICK_AXIS = 2;

function pointerRay({ transform }: XRPose): RoomPointer["ray"] {
  const { position, matrix } = transform;
  return { origin: [position.x, position.y, position.z], direction: [-matrix[8]!, -matrix[9]!, -matrix[10]!] };
}

function stickOf({ gamepad }: XRInputSource): number {
  return gamepad?.mapping === "xr-standard" ? (gamepad.axes[STICK_AXIS] ?? 0) : 0;
}

/** Follows the controllers and hands of a session. A trigger and a pinch are the same press. */
export class VrPointers {
  private readonly held = new Set<XRInputSource>();
  private readonly pressed = new Set<XRInputSource>();

  constructor(
    private readonly session: XRSession,
    private readonly space: XRReferenceSpace,
  ) {
    session.addEventListener("selectstart", ({ inputSource }) => {
      this.held.add(inputSource);
      this.pressed.add(inputSource);
    });
    session.addEventListener("selectend", ({ inputSource }) => {
      this.held.delete(inputSource);
    });
  }

  /** Call it once per frame: it tells each press only once. */
  read(frame: XRFrame): RoomPointer[] {
    // Some devices list what was pressed only while it is held.
    const sources = new Set([...Array.from(this.session.inputSources), ...this.pressed]);
    const pointers = Array.from(sources).flatMap((source) => {
      const pose = frame.getPose(source.targetRaySpace, this.space);
      if (!pose) return [];
      const ray = pointerRay(pose);
      return [{ source, ray, wasPressed: this.pressed.has(source), isHeld: this.held.has(source), stick: stickOf(source) }];
    });
    this.pressed.clear();
    return pointers;
  }
}
