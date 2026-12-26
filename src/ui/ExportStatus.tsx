import type { ExportJob } from "../app/useWallpaperExport";
import { ModalCard } from "./ModalCard";
import { TaskProgress } from "./TaskProgress";

export interface ExportStatusProps {
  readonly job: ExportJob | null;
  readonly error: string | null;
  readonly onDismissError: () => void;
  readonly onSaveScreenView: () => void;
}

/** The wallpaper on its way, or why it failed. It takes the place of the save panel, which comes back after it. */
export function ExportStatus({ job, error, onDismissError, onSaveScreenView }: ExportStatusProps) {
  if (job) {
    return (
      <ModalCard title="Rendering wallpaper" onDismiss={null}>
        <TaskProgress label={job.label} progress={job.progress} detail={job.timeLeft} onCancel={job.cancel} />
        <p className="hint">Keep this tab open. The file is saved when it is ready.</p>
      </ModalCard>
    );
  }
  if (!error) return null;
  return (
    <ModalCard title="The wallpaper was not saved" onDismiss={onDismissError}>
      <p className="modal-error" role="alert">
        {error}
      </p>
      <button type="button" className="primary-button" onClick={onSaveScreenView}>
        Save the view on screen instead
      </button>
      <button type="button" className="text-button" onClick={onDismissError}>
        Back to the sizes
      </button>
    </ModalCard>
  );
}
