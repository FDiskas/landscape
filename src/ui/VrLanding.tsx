import { useVrLanding } from "../app/useVrLanding";
import { HeadsetIcon } from "./icons";

export interface VrLandingProps {
  readonly sharedId: string;
  /** Opens the normal page, which renders the scene in the browser. */
  readonly onOpenPage: () => void;
}

/** What a shared link shows in a headset: a still picture and the way into VR. */
export function VrLanding({ sharedId, onOpenPage }: VrLandingProps) {
  const { progress, canEnter, message, enter } = useVrLanding(sharedId, onOpenPage);
  return (
    <main className="vr-landing">
      <img className="poster-fallback" src={`/s/${sharedId}/preview.jpg`} alt="The shared landscape" />
      <div className="glass vr-landing-card">
        <h1>Landscape Lab</h1>
        <button type="button" className="vr-landing-enter" disabled={!canEnter} onClick={enter}>
          <HeadsetIcon />
          Enter VR
        </button>
        {progress !== null && (
          <div className="progress" role="progressbar" aria-label="Loading the VR picture" aria-valuenow={Math.round(progress * 100)}>
            <div style={{ transform: `scaleX(${progress})` }} />
          </div>
        )}
        {message && <p role="status">{message}</p>}
        <button type="button" className="text-button" onClick={onOpenPage}>
          Render in the browser instead
        </button>
        <small>There you can move and change the scene, but it is slow in a headset.</small>
      </div>
    </main>
  );
}
