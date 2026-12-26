---
name: panels-and-modals
description: One Panel frame for every panel (card, bottom sheet, side drawer), one ModalCard for blocking work, Notice for messages; CSS traps that trap position fixed; how to test on phone sizes
keywords: [panel, sheet, drawer, modal, dialog, mobile, phone, close button, sticky, export, progress, notice, touch, containing block]
source: user request (Dec 2026, "only the progress while a wallpaper renders", "the [x] must stay in reach on a phone")
updated: 2026-12-26
---

### Rule / Fact
- **`src/ui/Panel.tsx` frames every panel** (Save, Adjust, Gallery, Quality, Landscape, Lighting). Only `.panel-body` scrolls. Title, close button, `toolbar` (tabs) and `footer` (main action) stay in reach. Never put `overflow` on the panel itself.
- **Three layouts, in CSS only:** card on a wide screen; bottom sheet over the dock at `max-width: 860px`; drawer at the right edge at `max-height: 560px` and `min-width: 561px` (a phone on its side).
- **`src/ui/ModalCard.tsx` is for work that blocks the page** (render, share, their errors). It is a native `<dialog>` opened with `showModal()`. `onDismiss={null}` means busy: Escape, a tap outside and Android's back gesture do nothing, only Cancel ends the work.
- While a wallpaper renders, only the crop frame and the progress card show. The save panel comes back after Cancel or an error, with the choices kept. After a save it closes and a `Notice` tells the size.
- A tap on the landscape closes the menus (`MENU_PANELS` in `App.tsx`), not Adjust or Save: the user frames the view with these open.

### Why
- A close button inside the scrolled content left the screen on phones, and on a phone on its side the panel had only 84 px.
- An accidental Escape must not throw away a render of a minute or more.

### How to apply
- `position: fixed` is held inside any ancestor with `backdrop-filter`, `transform` or `contain: layout`. `.topbar`, `.dock-area` and `.dock` have these, so the sheet media query switches them off. Do the same for a new parent of a panel.
- `isShortcutBlocked` returns true while a `dialog[open]` exists, so no shortcut or flight key reaches the scene behind a modal.
- Rules in `@media (pointer: coarse)` lose against later rules of the same weight. Text fields need 16 px there, or iOS zooms the page.
- Test sizes over CDP: 390x844, 360x640, 844x390, 820x1180, 1366x650, 1440x900. Check that `.panel-body` has `scrollWidth <= clientWidth` on every Adjust tab with all groups open.

Related: [[stability-tiers-and-previews]], [[ui-presets-and-performance]], [[export-gpu-memory]]
