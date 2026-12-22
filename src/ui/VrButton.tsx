import { useSyncExternalStore } from "react";
import { VrStatusStore, type VrStatus } from "../app/vrStatus";
import { HeadsetIcon } from "./icons";

export interface VrButtonProps {
  readonly available: boolean;
  /** Null while the view is still loading. */
  readonly status: VrStatusStore | null;
  readonly onPress: () => void;
}

const NOTHING_PREPARED = new VrStatusStore();

export function useVrStatus(status: VrStatusStore | null): VrStatus {
  const { subscribe, getSnapshot } = status ?? NOTHING_PREPARED;
  return useSyncExternalStore(subscribe, getSnapshot);
}

const canEnter = (status: VrStatus) => status.phase === "ready" || (status.phase === "working" && status.canEnter);

function labelOf(status: VrStatus): string {
  if (canEnter(status)) return "VR is ready. Press to enter";
  return status.phase === "working" ? `Preparing VR, ${status.percent}%. Press to cancel` : "Prepare this view for VR";
}

/** The ring fills while the view is prepared; until the first percent it turns. */
function ProgressRing({ percent }: { readonly percent: number }) {
  return (
    <svg className={`vr-ring${percent === 0 ? " waiting" : ""}`} viewBox="0 0 36 36" aria-hidden="true">
      <circle className="vr-ring-track" cx="18" cy="18" r="16" />
      <circle className="vr-ring-done" cx="18" cy="18" r="16" pathLength={100} strokeDasharray={`${percent || 20} 100`} />
    </svg>
  );
}

export function VrButton({ available, status, onPress }: VrButtonProps) {
  const current = useVrStatus(status);
  const label = available ? labelOf(current) : "VR is not available. Press to see why";
  return (
    <button
      type="button"
      className={`icon-button vr-button${canEnter(current) ? " ready" : ""}`}
      title={label}
      aria-label={label}
      aria-disabled={!available}
      aria-busy={current.phase === "working"}
      onClick={onPress}
    >
      <HeadsetIcon />
      {current.phase !== "idle" && <ProgressRing percent={current.phase === "working" ? current.percent : 100} />}
    </button>
  );
}
