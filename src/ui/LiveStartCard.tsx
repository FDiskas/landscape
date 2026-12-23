import { HeadsetIcon } from "./icons";

export interface LiveStartCardProps {
  /** Whether the finished picture of this very view is on screen. */
  readonly hasPicture: boolean;
  /** Opens this view in VR: its finished picture, or else one that is painted there. Null without a headset. */
  readonly onEnterVr: (() => void) | null;
  readonly onStart: () => void;
}

/** What a headset's browser shows instead of live 3D, which would hold up the whole browser unasked. */
export function LiveStartCard({ hasPicture, onEnterVr, onStart }: LiveStartCardProps) {
  return (
    <div className={`glass live-start${hasPicture ? "" : " centred"}`} role="status">
      <p>{hasPicture ? "This is a finished picture. Pick another one in the Gallery." : "This view has no finished picture yet."}</p>
      <div className="live-start-actions">
        {onEnterVr && (
          <button type="button" className="live-start-vr" onClick={onEnterVr}>
            <HeadsetIcon />
            Enter VR
          </button>
        )}
        <button type="button" className="text-button" onClick={onStart}>
          Start live 3D
        </button>
      </div>
      <small>Live 3D lets you move and change the scene. A headset may need minutes to prepare it, on this page or in VR.</small>
    </div>
  );
}
