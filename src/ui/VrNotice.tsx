import { useEffect, useState } from "react";
import { describeVrStatus, type VrStatusStore } from "../app/vrStatus";
import { CloseIcon } from "./icons";
import { useVrStatus } from "./VrButton";

export interface VrNoticeProps {
  /** News that matters more than the progress, such as why VR stopped. */
  readonly message: string | null;
  readonly onDismissMessage: () => void;
  readonly status: VrStatusStore | null;
}

export function VrNotice({ message, onDismissMessage, status }: VrNoticeProps) {
  const current = useVrStatus(status);
  const [isProgressHidden, setProgressHidden] = useState(false);
  const isIdle = current.phase === "idle";
  useEffect(() => {
    if (isIdle) setProgressHidden(false);
  }, [isIdle]);

  const text = message ?? (isProgressHidden ? null : describeVrStatus(current));
  if (!text) return null;
  return (
    <div className="glass tier-notice vr-notice" role={message ? "status" : undefined}>
      <span>{text}</span>
      <button
        type="button"
        className="icon-button small"
        aria-label="Dismiss notice"
        onClick={message ? onDismissMessage : () => setProgressHidden(true)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}
