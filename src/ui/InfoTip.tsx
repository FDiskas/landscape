import { useEffect, useId } from "react";
import { InfoIcon } from "./icons";

let hintFallbackInstalled = false;

/** Installs the Modern Web Guidance beforetoggle fallback so hint toggletips light-dismiss on browsers without popover="hint". */
function ensureHintPopoverFallback(): void {
  if (hintFallbackInstalled || typeof document === "undefined") return;
  hintFallbackInstalled = true;
  const probe = document.createElement("div") as HTMLDivElement & { popover?: string };
  if (!("popover" in probe)) return;
  probe.popover = "hint";
  if (probe.popover === "hint") return;
  document.addEventListener(
    "beforetoggle",
    (event) => {
      const toggle = event as ToggleEvent;
      const target = toggle.target as (HTMLElement & { popover?: string }) | null;
      if (!target || toggle.newState !== "open") return;
      if (target.getAttribute("popover") === "hint" && target.id) {
        if (document.querySelector(`[popovertarget="${CSS.escape(target.id)}"]`)) {
          target.popover = "auto";
        }
      }
    },
    true,
  );
}

interface InfoTipProps {
  readonly label: string;
  readonly text: string;
}

/** Compact info icon ("i") backed by a native popover toggletip so explanations stay out of the way until asked. */
export function InfoTip({ label, text }: InfoTipProps) {
  useEffect(ensureHintPopoverFallback, []);
  const tipId = useId();
  return (
    <span
      className="info-tip-wrap"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="info-tip-button"
        aria-label={label}
        popoverTarget={tipId}
        popoverTargetAction="toggle"
        {...({ interestfor: tipId } as Record<string, string>)}
      >
        <InfoIcon />
      </button>
      <div
        id={tipId}
        role="tooltip"
        className="info-tip-popover"
        popover="hint"
      >
        {text}
      </div>
    </span>
  );
}
