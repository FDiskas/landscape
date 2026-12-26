const TEXT_AND_MENU_SELECTOR =
  'input, textarea, select, option, optgroup, [contenteditable=""], [contenteditable="true"], [role="listbox"], [role="combobox"], [role="menu"], [role="option"], [role="textbox"], [role="spinbutton"], [role="slider"]';

const CONTROL_ACTIVATION_SELECTOR =
  'button, a, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]';

const CONTROL_RESERVED_CODES = new Set(["Space", "Enter", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

function matchesSelector(node: EventTarget | null, selector: string): boolean {
  if (typeof Element === "undefined" || !(node instanceof Element)) return false;
  return node.closest(selector) !== null;
}

function isModalOpen(): boolean {
  return typeof document !== "undefined" && document.querySelector("dialog[open]") !== null;
}

/**
 * True when a keyboard event belongs to a modal card, form control, dropdown picker, or focused interactive widget
 * and must not trigger global shortcuts (such as N or Space) or WASD camera flight.
 */
export function isShortcutBlocked(target: EventTarget | null, code?: string): boolean {
  if (isModalOpen()) return true;
  if (code === "Escape") return false;
  const active = typeof document !== "undefined" ? document.activeElement : null;
  if (matchesSelector(target, TEXT_AND_MENU_SELECTOR) || matchesSelector(active, TEXT_AND_MENU_SELECTOR)) {
    return true;
  }
  if (code && CONTROL_RESERVED_CODES.has(code)) {
    if (matchesSelector(target, CONTROL_ACTIVATION_SELECTOR) || matchesSelector(active, CONTROL_ACTIVATION_SELECTOR)) {
      return true;
    }
  }
  return false;
}
