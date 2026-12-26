import { DEFAULT_DEPTH_SETTINGS, MOST_EYE_DISTANCE, type DepthSettings } from "../engine/vr/depthScale";
import { readNote, writeNote, type NotesAccess } from "./deviceNotes";

const DEPTH_KEY = "landscape-lab-vr-depth";

const within = (value: unknown, [least, most]: readonly [number, number], otherwise: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(most, Math.max(least, value)) : otherwise;

/** The depth that the person chose in the headset last. */
export function readDepthPreference(notes: NotesAccess): DepthSettings {
  const stored = readNote<Partial<DepthSettings>>(notes, DEPTH_KEY);
  return {
    depth: within(stored?.depth, [0, 1], DEFAULT_DEPTH_SETTINGS.depth),
    eyeDistance: within(stored?.eyeDistance, [1, MOST_EYE_DISTANCE], DEFAULT_DEPTH_SETTINGS.eyeDistance),
  };
}

export function writeDepthPreference(notes: NotesAccess, settings: DepthSettings): void {
  writeNote(notes, DEPTH_KEY, settings);
}
