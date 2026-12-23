import { useEffect, useState } from "react";
import { startUpProgress } from "../app/startUpProgress";
import type { Readiness } from "../engine/landscapeRenderer";

const TICK_MS = 1000;
const VIEW_BOX_SIZE = 100;
const RING_CENTRE = VIEW_BOX_SIZE / 2;
const RING_RADIUS = 43;
/** The ring's length as the dash pattern counts it, so that a dash is a percentage. */
const RING_LENGTH = 100;

export interface StartUpStatusProps {
  readonly readiness: Readiness | null;
}

/**
 * The ring that VR shows as well: live 3D is on its way, and the view cannot follow the mouse yet. Once a simple
 * picture can, a small label tells that the details still come.
 */
export function StartUpStatus({ readiness }: StartUpStatusProps) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((passed) => passed + 1), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  const percent = Math.floor(startUpProgress(readiness, seconds) * 100);
  const progress = { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": percent } as const;
  if (readiness?.hasDraft) {
    return (
      <div className="refine-label draft-label" aria-label="Loading full detail" {...progress}>
        You can look around. Full detail follows… {percent}%
      </div>
    );
  }
  const ring = { cx: RING_CENTRE, cy: RING_CENTRE, r: RING_RADIUS, pathLength: RING_LENGTH };
  return (
    <div className="start-up" aria-label="Preparing live 3D" {...progress}>
      <div className="start-up-ring">
        <svg viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`} aria-hidden="true">
          <circle className="start-up-track" {...ring} />
          <circle className="start-up-share" {...ring} strokeDasharray={`${percent} ${RING_LENGTH}`} />
        </svg>
        <span>{percent}%</span>
      </div>
      <p>
        Preparing live 3D…
        <small>The first visit can take a minute.</small>
      </p>
    </div>
  );
}
