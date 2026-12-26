import { describe, expect, test } from "bun:test";
import type { Vec3 } from "../catalog";
import { DepthControls, type RoomPointer } from "./depthControls";
import { PANEL_HEIGHT, PANEL_WIDTH, RESET_BUTTON, sliderOf, TRACK_LEFT, TRACK_RIGHT, type PanelPixel } from "./depthPanelLayout";
import { DEFAULT_DEPTH_SETTINGS, MOST_EYE_DISTANCE, type DepthSettings } from "./depthScale";
import type { HeadPose } from "./roomAnchor";

const HEAD: HeadPose = { position: { x: 0.1, y: 1.6, z: 0.2 }, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.1, 1.6, 0.2, 1] };
const HAND = {};
const START: DepthSettings = { depth: 0.5, eyeDistance: 2 };
const FRAME_S = 1 / 72;

/** A person with one controller in front of the controls. */
class Person {
  readonly saved: DepthSettings[] = [];
  readonly controls = new DepthControls(START, (settings) => this.saved.push(settings));

  /** One frame in which the controller points at a place of the panel. */
  point({ x, y }: PanelPixel, action: Partial<RoomPointer> = {}, seconds = FRAME_S): void {
    const pointer = { source: HAND, ray: this.rayTo(x, y), wasPressed: false, isHeld: false, stick: 0, ...action };
    this.controls.update({ head: HEAD, pointers: [pointer], seconds });
  }

  press(pixel: PanelPixel): void {
    this.point(pixel, { wasPressed: true, isHeld: true });
  }

  open(): this {
    this.press({ x: 0, y: 0 });
    this.point({ x: 0, y: 0 });
    return this;
  }

  private rayTo(x: number, y: number): RoomPointer["ray"] {
    const origin: Vec3 = [0.4, 1.2, 0.1];
    const { place } = this.controls;
    if (!place) return { origin, direction: [0, 0, -1] };
    const [across, upward] = [(2 * x) / PANEL_WIDTH - 1, 1 - (2 * y) / PANEL_HEIGHT];
    const along = (axis: 0 | 1 | 2) => place.centre[axis] + place.right[axis] * across + place.up[axis] * upward - origin[axis];
    return { origin, direction: [along(0), along(1), along(2)] };
  }
}

const onTrack = (id: keyof DepthSettings, share: number): PanelPixel => ({
  x: TRACK_LEFT + share * (TRACK_RIGHT - TRACK_LEFT),
  y: sliderOf(id).trackY,
});
const OUTSIDE = { x: -50, y: 100 };

describe("DepthControls", () => {
  test("stay closed until something is pressed", () => {
    const person = new Person();
    person.point({ x: 0, y: 0 });
    expect(person.controls.place).toBeNull();
  });

  test("open in front of the person", () => {
    expect(new Person().open().controls.place!.centre[2]).toBeLessThan(HEAD.position.z - 1);
  });

  test("change nothing by the press that opens them", () => {
    expect(new Person().open().controls.settings).toEqual(START);
  });

  test("close and save by a press outside", () => {
    const person = new Person().open();
    person.press(OUTSIDE);
    expect([person.controls.place, person.saved]).toEqual([null, [START]]);
  });

  test("stay open when the empty part of the panel is pressed", () => {
    const person = new Person().open();
    person.press({ x: 20, y: 20 });
    expect(person.controls.place).not.toBeNull();
  });

  test("move a slider to where it is pressed", () => {
    const person = new Person().open();
    person.press(onTrack("depth", 0.25));
    expect(person.controls.settings.depth).toBeCloseTo(0.25, 6);
  });

  test("take a very short press that ended before the frame", () => {
    const person = new Person().open();
    person.point(onTrack("depth", 0.9), { wasPressed: true });
    expect(person.controls.settings.depth).toBeCloseTo(0.9, 6);
  });

  test("follow the hand beyond the end of the track, outside the panel too", () => {
    const person = new Person().open();
    person.press(onTrack("depth", 0.5));
    person.point({ x: PANEL_WIDTH + 200, y: -100 }, { isHeld: true });
    expect(person.controls.settings.depth).toBe(1);
  });

  test("let go of the slider with the press", () => {
    const person = new Person().open();
    person.press(onTrack("depth", 0.5));
    person.point(onTrack("depth", 0.5));
    person.point(onTrack("depth", 0.9), { isHeld: true });
    expect(person.controls.settings.depth).toBeCloseTo(0.5, 6);
  });

  test("reach the widest eyes at the end of their track", () => {
    const person = new Person().open();
    person.press(onTrack("eyeDistance", 1));
    expect(person.controls.settings.eyeDistance).toBeCloseTo(MOST_EYE_DISTANCE, 6);
  });

  test("never set the eyes wider than the scene allows", () => {
    const person = new Person().open();
    person.controls.nearestKm = 0.002;
    person.press(onTrack("eyeDistance", 1));
    expect(person.controls.settings.eyeDistance).toBeCloseTo(person.controls.mostEyeDistance, 6);
  });

  test("keep the wish for wide eyes through a scene that does not allow them", () => {
    const person = new Person().open();
    person.controls.nearestKm = 0.0005;
    person.press(OUTSIDE);
    expect(person.saved).toEqual([START]);
  });

  test("go back to the usual values", () => {
    const person = new Person().open();
    person.press({ x: RESET_BUTTON.left + 10, y: RESET_BUTTON.top + 10 });
    expect(person.controls.settings).toEqual(DEFAULT_DEPTH_SETTINGS);
  });

  test("move the slider under the pointer with the thumbstick", () => {
    const person = new Person().open();
    person.point(onTrack("eyeDistance", 0.1), { stick: 1 }, 0.1);
    expect(person.controls.settings.eyeDistance).toBeGreaterThan(START.eyeDistance);
  });

  test("ignore a thumbstick at rest", () => {
    const person = new Person().open();
    person.point(onTrack("depth", 0.1), { stick: 0.05 }, 0.1);
    expect(person.controls.settings).toEqual(START);
  });

  test("ignore the thumbstick while closed", () => {
    const person = new Person();
    person.point({ x: 0, y: 0 }, { stick: 1 }, 0.1);
    expect(person.controls.settings).toEqual(START);
  });
});
