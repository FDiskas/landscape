import { useEffect, useState } from "react";
import type { Readiness } from "../engine/landscapeRenderer";

const TICK_MS = 1000;

export interface StartUpStatusProps {
  readonly readiness: Readiness | null;
}

/** Shows that work goes on while the renderer gets ready: how many of its parts are done, and for how long already. */
export function StartUpStatus({ readiness }: StartUpStatusProps) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((passed) => passed + 1), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  const parts = readiness && readiness.done > 0 ? ` ${readiness.done} of ${readiness.total}` : "";
  return (
    <div className="status start-up" role="status">
      Preparing the landscape…{parts}
      {seconds > 2 && ` · ${seconds} s`}
    </div>
  );
}
