import { useEffect, useRef } from "react";
import type { ShareState } from "../app/useShare";

export function ShareDialog({ state, onClose }: { state: ShareState; onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.status === "done") input.current?.select();
  }, [state.status]);

  const dismissible = state.status !== "rendering";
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
            <input ref={input} className="share-link" readOnly value={state.url} onFocus={(event) => event.currentTarget.select()} />
            <div className="export-meta">
              <button type="button" className="text-button" onClick={() => void navigator.clipboard?.writeText(state.url)}>
                Copy again
              </button>
              <button type="button" className="text-button" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        )}
        {state.status === "error" && <span>{state.message}</span>}
      </div>
    </div>
  );
}
