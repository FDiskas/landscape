import { CloseIcon } from "./icons";

export interface VrNoticeProps {
  readonly message: string;
  readonly onDismiss: () => void;
}

export function VrNotice({ message, onDismiss }: VrNoticeProps) {
  return (
    <div className="glass tier-notice vr-notice" role="status">
      <span>{message}</span>
      <button type="button" className="icon-button small" aria-label="Dismiss notice" onClick={onDismiss}>
        <CloseIcon />
      </button>
    </div>
  );
}
