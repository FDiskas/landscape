import type { QualityOption, ResolutionOption } from "../app/exportImage";
import type { StillSupport } from "../app/viewport";
import { CloseIcon, DownloadIcon } from "./icons";

export interface ExportPanelProps {
  readonly resolutions: readonly ResolutionOption[];
  readonly resolution: ResolutionOption;
  readonly qualities: readonly QualityOption[];
  readonly quality: QualityOption;
  readonly onResolution: (option: ResolutionOption) => void;
  readonly onQuality: (option: QualityOption) => void;
  readonly notice: string | null;
  readonly support: StillSupport | null;
  readonly onSave: () => void;
  readonly onSaveScreenView: () => void;
  readonly onClose: () => void;
  /** Technical readout of this device's render targets and the last save; only with `?debug=export`. */
  readonly readout: string | null;
}

export function ExportPanel(props: ExportPanelProps) {
  const { resolutions, resolution, qualities, quality, onResolution, onQuality, notice, support, onSave, onSaveScreenView, onClose, readout } = props;
  const unavailable = support?.available === false ? support.reason : null;
  const precisionNotice = support?.available ? support.precisionNotice : null;
  return (
    <div className="popover panel export-panel">
      <header className="panel-head">
        <h2>Save wallpaper</h2>
        <button type="button" className="icon-button small" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
      </header>
      <div className="resolution-list" role="radiogroup" aria-label="Resolution">
        {resolutions.map((option) => (
          <button
            type="button"
            key={option.id}
            role="radio"
            aria-checked={option.id === resolution.id}
            className={`resolution${option.id === resolution.id ? " selected" : ""}`}
            onClick={() => onResolution(option)}
          >
            <span>{option.label}</span>
            <span className="muted">
              {option.width} × {option.height}
            </span>
          </button>
        ))}
      </div>
      <div className="segmented quality" role="radiogroup" aria-label="Quality">
        {qualities.map((option) => (
          <button
            type="button"
            key={option.id}
            role="radio"
            aria-checked={option.id === quality.id}
            className={option.id === quality.id ? "active" : ""}
            onClick={() => onQuality(option)}
          >
            {option.label}
            <small>{option.samples} spp</small>
          </button>
        ))}
      </div>
      <p className="hint">The frame on screen shows the crop. Higher quality takes longer and gives smoother edges and clouds.</p>
      {precisionNotice && (
        <p className="hint" role="status">
          {precisionNotice}
        </p>
      )}
      {notice && (
        <p className="hint" role="status">
          {notice}
        </p>
      )}
      {unavailable && (
        <p className="hint" role="alert">
          {unavailable}
        </p>
      )}
      <button type="button" className="primary-button" onClick={onSave} disabled={unavailable !== null}>
        <DownloadIcon />
        Render and save JPG
      </button>
      {unavailable && (
        <button type="button" className="text-button" onClick={onSaveScreenView}>
          Save the view on screen instead
        </button>
      )}
      {readout && <pre className="debug-readout">{readout}</pre>}
    </div>
  );
}
