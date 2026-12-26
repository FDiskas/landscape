import { describe, expect, test } from "bun:test";
import { VrPointers } from "./vrPointers";

/** Points straight ahead from (1, 2, 3). */
const POSE = { transform: { position: { x: 1, y: 2, z: 3 }, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 3, 1] } };

function createHeadset(source: object = { targetRaySpace: {} }) {
  const listeners = new Map<string, (event: { inputSource: object }) => void>();
  const session = {
    inputSources: [source],
    addEventListener: (type: string, listener: (event: { inputSource: object }) => void) => void listeners.set(type, listener),
  };
  const pointers = new VrPointers(session as unknown as XRSession, {} as XRReferenceSpace);
  const read = (pose: object | null = POSE) => pointers.read({ getPose: () => pose } as unknown as XRFrame);
  return { read, send: (type: "selectstart" | "selectend") => listeners.get(type)!({ inputSource: source }) };
}

describe("VrPointers", () => {
  test("point along the controller", () => {
    const [pointer] = createHeadset().read();
    expect(pointer!.ray).toEqual({ origin: [1, 2, 3], direction: [-0, -0, -1] });
  });

  test("tell a press only once", () => {
    const { read, send } = createHeadset();
    send("selectstart");
    expect([read()[0]!.wasPressed, read()[0]!.wasPressed]).toEqual([true, false]);
  });

  test("notice a press that ended before the frame", () => {
    const { read, send } = createHeadset();
    send("selectstart");
    send("selectend");
    expect(read()[0]).toMatchObject({ wasPressed: true, isHeld: false });
  });

  test("leave out a controller that the headset cannot see", () => {
    expect(createHeadset().read(null)).toEqual([]);
  });

  test("read the thumbstick of a standard controller", () => {
    const { read } = createHeadset({ targetRaySpace: {}, gamepad: { mapping: "xr-standard", axes: [0, 0, 0.6, 0] } });
    expect(read()[0]!.stick).toBe(0.6);
  });
});
