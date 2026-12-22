import type { VrRun } from "./vrSafety";
import type { VrReport } from "./vrSession";

export function describeVisit({ pace, pictureAfterSeconds, sharpnessPercent }: VrReport): string {
  if (pictureAfterSeconds === null) return "VR closed before the first picture was finished.";
  const { framesPerSecond, displayRate, lateFrames, frames, eyeDetail } = pace;
  const rate = displayRate === null ? "too short a visit to measure" : `${framesPerSecond.toFixed(1)} of ${displayRate} frames per second`;
  return `VR: ${rate}, ${lateFrames} late of ${frames}. First picture after ${pictureAfterSeconds.toFixed(1)} s, ${sharpnessPercent}% sharp at the end. Eye pictures at ${Math.round(eyeDetail.scale * 100)}%.`;
}

export const describeCrash = ({ step, percent }: VrRun) =>
  `The page closed unexpectedly in VR, in step ${step} at ${percent}%. VR now stops at a softer picture.`;

export const reasonOf = (problem: unknown) => (problem instanceof Error ? problem.message : String(problem));
