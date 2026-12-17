import type { InteractionMode } from "../app/viewport";
import { CameraIcon, EyeIcon, ExpandIcon, HideIcon, LogoIcon, ResetIcon, SunIcon } from "./icons";

export interface TopBarProps {
  readonly mode: InteractionMode;
  readonly onMode: (mode: InteractionMode) => void;
  readonly onResetView: () => void;
  readonly onSave: () => void;
  readonly onFullscreen: () => void;
  readonly onHide: () => void;
}

const MODES: readonly { id: InteractionMode; label: string; hint: string; icon: () => React.JSX.Element }[] = [
  { id: "look", label: "Look", hint: "Drag to look around, scroll to move", icon: EyeIcon },
  { id: "sun", label: "Sun", hint: "Drag to move the sun", icon: SunIcon },
];

export function TopBar({ mode, onMode, onResetView, onSave, onFullscreen, onHide }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <LogoIcon />
        <span>Landscape Lab</span>
      </div>
      <nav className="glass segmented modes" aria-label="Interaction mode">
        {MODES.map(({ id, label, hint, icon: Icon }) => (
          <button key={id} type="button" title={hint} className={mode === id ? "active" : ""} onClick={() => onMode(id)}>
            <Icon />
            {label}
          </button>
        ))}
      </nav>
      <div className="glass toolbar">
        <button type="button" className="icon-button" title="Reset view (R)" aria-label="Reset view" onClick={onResetView}>
          <ResetIcon />
        </button>
        <button type="button" className="icon-button" title="Save wallpaper (P)" aria-label="Save wallpaper" onClick={onSave}>
          <CameraIcon />
        </button>
        <button type="button" className="icon-button" title="Fullscreen (F)" aria-label="Fullscreen" onClick={onFullscreen}>
          <ExpandIcon />
        </button>
        <button type="button" className="icon-button" title="Hide controls (H)" aria-label="Hide controls" onClick={onHide}>
          <HideIcon />
        </button>
      </div>
    </header>
  );
}
