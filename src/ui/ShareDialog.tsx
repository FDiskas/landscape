import { useEffect, useRef } from "react";
import type { QuestShare, QuestShareState } from "../app/useQuestShare";
import type { ShareState } from "../app/useShare";
import { isHeadsetBrowser } from "../engine/capabilities";
import { QuestShareSection } from "./QuestShareSection";

const BUSY_QUEST_STATES: ReadonlySet<QuestShareState["status"]> = new Set(["preparing", "baking", "uploading"]);

export interface ShareDialogProps {
  readonly state: ShareState;
  readonly quest: QuestShare;
  readonly onClose: () => void;
}

export function ShareDialog({ state, quest, onClose }: ShareDialogProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.status === "done") input.current?.select();
  }, [state.status]);

  const isQuestBusy = BUSY_QUEST_STATES.has(quest.state.status);
  const dismissible = state.status !== "rendering" && !isQuestBusy;
  return (
    <div className="export-overlay" onClick={dismissible ? onClose : undefined}>
      <div className={`glass export-card${state.status === "error" ? " error" : ""}`} onClick={(event) => event.stopPropagation()}>
        {state.status === "rendering" && (
          <>
            <span>Preparing the link preview…</span>
            <div className="progress">
              <div style={{ transform: `scaleX(${state.progress})` }} />
            </div>
            <div className="export-meta">
              <span>{Math.round(state.progress * 100)}%</span>
              <button type="button" className="text-button" onClick={state.cancel}>
                Cancel
              </button>
            </div>
          </>
        )}
        {state.status === "done" && (
          <>
            <span>Link copied. Anyone who opens it sees this view.</span>
            <input ref={input} className="share-link" readOnly value={state.scene.url} onFocus={(event) => event.currentTarget.select()} />
            <div className="export-meta">
              <button type="button" className="text-button" onClick={() => void navigator.clipboard?.writeText(state.scene.url)}>
                Copy again
              </button>
              <button type="button" className="text-button" onClick={onClose}>
                Close
              </button>
            </div>
            {!isHeadsetBrowser() && <QuestShareSection {...quest} />}
          </>
        )}
        {state.status === "error" && <span>{state.message}</span>}
      </div>
    </div>
  );
}
