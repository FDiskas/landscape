import { useEffect, useRef, useState } from "react";
import type { QuestShare, QuestShareState, SharedScene } from "../app/useQuestShare";
import type { ShareState } from "../app/useShare";
import { isHeadsetBrowser } from "../engine/capabilities";
import { LinkIcon, ShareIcon } from "./icons";
import { ModalCard } from "./ModalCard";
import { QuestShareSection } from "./QuestShareSection";
import { TaskProgress } from "./TaskProgress";

const BUSY_QUEST_STATES: ReadonlySet<QuestShareState["status"]> = new Set(["preparing", "baking", "uploading"]);

const COPY_LABELS = { idle: "Copy link", copied: "Copied", failed: "Select the link and copy it" } as const;
type CopyResult = keyof typeof COPY_LABELS;

export interface ShareDialogProps {
  readonly state: ShareState;
  readonly quest: QuestShare;
  readonly onClose: () => void;
}

function openSystemShare(url: string): void {
  // The person may close the system's sheet without a choice, which is no error.
  navigator.share({ title: document.title, url }).catch(() => undefined);
}

function SharedLink({ scene }: { readonly scene: SharedScene }) {
  const input = useRef<HTMLInputElement>(null);
  const [copyResult, setCopyResult] = useState<CopyResult>(scene.isCopied ? "copied" : "idle");
  useEffect(() => input.current?.select(), []);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(scene.url);
      setCopyResult("copied");
    } catch {
      input.current?.select();
      setCopyResult("failed");
    }
  }

  return (
    <>
      <span>Anyone who opens the link sees this view.</span>
      <input
        ref={input}
        className="share-link"
        aria-label="Link to this view"
        readOnly
        value={scene.url}
        onFocus={(event) => event.currentTarget.select()}
      />
      <div className="share-actions">
        <button type="button" className="primary-button" onClick={() => void copy()}>
          <LinkIcon />
          <span aria-live="polite">{COPY_LABELS[copyResult]}</span>
        </button>
        {typeof navigator.share === "function" && (
          <button type="button" className="quest-button" onClick={() => openSystemShare(scene.url)}>
            <ShareIcon />
            Share…
          </button>
        )}
      </div>
    </>
  );
}

export function ShareDialog({ state, quest, onClose }: ShareDialogProps) {
  const isBusy = state.status === "rendering" || BUSY_QUEST_STATES.has(quest.state.status);
  return (
    <ModalCard title="Share this view" onDismiss={isBusy ? null : onClose}>
      {state.status === "rendering" && (
        <TaskProgress label="Preparing the link preview…" progress={state.progress} onCancel={state.cancel} />
      )}
      {state.status === "done" && (
        <>
          <SharedLink scene={state.scene} />
          {!isHeadsetBrowser() && <QuestShareSection {...quest} />}
        </>
      )}
      {state.status === "error" && (
        <p className="modal-error" role="alert">
          {state.message}
        </p>
      )}
    </ModalCard>
  );
}
