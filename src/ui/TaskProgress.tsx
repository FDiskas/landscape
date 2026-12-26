export interface TaskProgressProps {
  readonly label: string;
  /** From 0 to 1, or null where nobody can tell how far the work is. */
  readonly progress: number | null;
  /** What to know while waiting, such as the time left. */
  readonly detail?: string | null;
  readonly onCancel: () => void;
}

/** A running task: what it does, how far it is, and the way out. */
export function TaskProgress({ label, progress, detail, onCancel }: TaskProgressProps) {
  const percent = progress === null ? null : Math.round(progress * 100);
  const status = [percent === null ? null : `${percent}%`, detail].filter(Boolean).join(" · ");
  return (
    <div className="task-progress">
      <span>{label}</span>
      <div
        className={`progress${progress === null ? " unmeasured" : ""}`}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
      >
        <div style={progress === null ? undefined : { transform: `scaleX(${progress})` }} />
      </div>
      <div className="export-meta">
        <span>{status}</span>
        <button type="button" className="text-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
