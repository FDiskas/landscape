import type { QuestShare } from "../app/useQuestShare";
import { HeadsetIcon } from "./icons";

/** The part of the share dialog that sends the scene to a Meta Quest. */
export function QuestShareSection({ state, send, cancel }: QuestShare) {
  switch (state.status) {
    case "idle":
      return (
        <button type="button" className="quest-button" onClick={send}>
          <HeadsetIcon />
          Send to Meta Quest
        </button>
      );
    case "preparing":
      return (
        <div className="quest-share">
          <span>Preparing the scene for VR… Keep this tab open.</span>
          <div className="progress unmeasured" role="progressbar" aria-label="Preparing the scene for VR">
            <div />
          </div>
          <div className="export-meta">
            <span />
            <button type="button" className="text-button" onClick={cancel}>
              Cancel
            </button>
          </div>
        </div>
      );
    case "baking":
      return (
        <div className="quest-share">
          <span>{state.progress < 1 ? "Tracing" : "Packing"} the VR picture. Keep this tab open.</span>
          <div className="progress">
            <div style={{ transform: `scaleX(${state.progress})` }} />
          </div>
          <div className="export-meta">
            <span>{Math.round(state.progress * 100)}%</span>
            <button type="button" className="text-button" onClick={cancel}>
              Cancel
            </button>
          </div>
        </div>
      );
    case "uploading":
      return <div className="quest-share">Uploading the VR picture…</div>;
    case "ready":
      return (
        <div className="quest-share">
          <a className="quest-button" href={state.launchUrl} target="_blank" rel="noopener noreferrer">
            <HeadsetIcon />
            Open on Meta Quest
          </a>
          <small>Turn the headset on and sign in with the same Meta account. There, press Enter VR.</small>
        </div>
      );
    case "error":
      return (
        <div className="quest-share">
          <span className="quest-error">{state.message}</span>
          <button type="button" className="text-button" onClick={send}>
            Try again
          </button>
        </div>
      );
  }
}
