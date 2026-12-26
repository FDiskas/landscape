import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

export interface PanelProps {
  readonly title: string;
  readonly className: string;
  readonly onClose: () => void;
  /** Buttons beside the close button. */
  readonly actions?: ReactNode;
  /** Stays under the title while the content scrolls. */
  readonly toolbar?: ReactNode;
  /** Stays at the bottom while the content scrolls: the main action. */
  readonly footer?: ReactNode;
  /** Names the part of the panel on show, so that another part starts at its top. */
  readonly section?: string;
  readonly children: ReactNode;
}

/**
 * The frame of every panel: a card on a wide screen, a sheet on a phone. Only the content scrolls, so the title,
 * the close button and the main action are always in reach.
 */
export function Panel({ title, className, onClose, actions, toolbar, footer, section, children }: PanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const opener = document.activeElement;
    panel?.focus({ preventScroll: true });
    return () => {
      if (panel?.contains(document.activeElement) && opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <section
      ref={panelRef}
      className={`popover panel ${className}`}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onWheel={(event) => event.stopPropagation()}
    >
      <header className="panel-head">
        <h2 id={titleId}>{title}</h2>
        <div className="panel-actions">
          {actions}
          <button type="button" className="icon-button small" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
      </header>
      {toolbar}
      <div key={section} className="panel-body">
        {children}
      </div>
      {footer && <footer className="panel-foot">{footer}</footer>}
    </section>
  );
}
