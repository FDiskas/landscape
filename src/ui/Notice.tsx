import { useEffect } from "react";
import { CloseIcon } from "./icons";

export interface NoticeProps {
  readonly message: string;
  readonly onDismiss: () => void;
  /** Goes away by itself after this time. Leave it out for a message that needs a decision. */
  readonly timeoutMs?: number;
}

/** A short message at the top of the page that does not stop the work. */
export function Notice({ message, onDismiss, timeoutMs }: NoticeProps) {
  useEffect(() => {
    if (timeoutMs === undefined) return;
    const timer = setTimeout(onDismiss, timeoutMs);
    return () => clearTimeout(timer);
  }, [message, onDismiss, timeoutMs]);

  return (
    <div className="glass notice" role="status">
      <span>{message}</span>
      <button type="button" className="icon-button small" aria-label="Dismiss notice" onClick={onDismiss}>
        <CloseIcon />
      </button>
    </div>
  );
}
