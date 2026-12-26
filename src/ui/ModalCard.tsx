import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { CloseIcon } from "./icons";

export interface ModalCardProps {
  readonly title: string;
  /** Null while work runs: then only its own Cancel button ends it, not a stray key or tap. */
  readonly onDismiss: (() => void) | null;
  readonly children: ReactNode;
}

/** A card over the page. The page behind it takes no clicks, keys or focus until the card is gone. */
export function ModalCard({ title, onDismiss, children }: ModalCardProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // Not a button: a key that is still held down would press it.
    contentRef.current?.focus();
    // Closing gives the focus back to where it was; removing an open dialog does not.
    return () => dialog?.close();
  }, []);

  const keepOpenOnEscape = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && !onDismiss) event.preventDefault();
  };
  /** A browser may close the dialog without asking, as with Android's back gesture. */
  const onClosed = (): void => {
    if (onDismiss) onDismiss();
    else if (dialogRef.current?.isConnected) dialogRef.current.showModal();
  };

  return (
    <dialog
      ref={dialogRef}
      className="glass modal-card"
      aria-labelledby={titleId}
      onKeyDown={keepOpenOnEscape}
      onClose={onClosed}
      onClick={(event) => event.target === event.currentTarget && onDismiss?.()}
    >
      <div ref={contentRef} className="modal-content" tabIndex={-1}>
        <header className="panel-head">
          <h2 id={titleId}>{title}</h2>
          {onDismiss && (
            <button type="button" className="icon-button small" onClick={onDismiss} aria-label="Close">
              <CloseIcon />
            </button>
          )}
        </header>
        {children}
      </div>
    </dialog>
  );
}
