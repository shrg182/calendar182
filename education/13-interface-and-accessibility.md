# 13. Interface design and accessibility

Good interface work makes the app's state understandable. A button changing color can acknowledge a click, but it cannot by itself explain whether a note was saved or synchronized.

## Feedback must describe the completed action

Calendar182 reports local Save feedback beside the Save button. The sync panel reports the separate upload/download result.

| Message | Intended meaning |
| --- | --- |
| Unsaved changes | The page contains edits not committed locally |
| Saving… | The local save is in progress |
| 3 notes saved on this device | A local transaction committed three changed dates |
| No unsaved note changes | Save found no changes to commit |
| Synced | The reported sync operation succeeded, within that status's scope |
| Could not save; drafts retained | Do not treat the attempted save as committed |

This is **interaction design**: the interface tells users what happened and what they can reasonably do next. It is closely connected to data correctness.

## Responsive design

**Responsive layout** adapts to available space. We shortened date headings on narrow screens and kept Previous/Today/Next grouped so the controls remain readable. The details area retains a fuller date.

The app checks layouts at widths such as 320, 390 and 1280 pixels in browser tests. These are viewport widths, not complete models of every phone or tablet. Real-device acceptance still matters for touch, browser chrome and text size.

Month and Week details display saved notes read-only; editing happens in Day. This separation reduces accidental edits while browsing. Clearing a saved Day note and choosing Save creates a recoverable deletion; merely displaying an empty date does not.

## Accessibility

**Accessibility** includes people navigating with keyboards, screen readers, enlarged text or other assistive tools. An accessible name describes a control even if the visible design is compact.

In [`App.tsx`](../src/App.tsx), the editor retains the accessible name “Daily note.” The Save button refers to nearby status text with `aria-describedby`. The status uses `role="status"` so assistive technology can announce a change. These annotations provide meaning; a browser test finding the right attribute does not replace a human screen-reader check.

**Focus** identifies the control receiving keyboard input. It matters when copying code, navigating dialogs or returning from login. A keyboard shortcut issued while a chat composer has focus can affect the composer instead of the source editor. That is why visual automation verifies the active file/control before copying or pasting.

Colors and border styles also communicate Shensha effects and manually chosen strength. A clear legend and text explanations matter because color alone may be difficult to distinguish.

## Try a gentle interface review

Use an empty development preview or inspect without editing personal notes:

1. Use Tab to move through controls. Can you tell which one has focus?
2. Narrow the window. Can you reach Previous, Today and Next without sideways scrolling?
3. Find the local save feedback and the synchronization feedback. Do they describe different actions clearly?
4. Inspect a compact date heading and its detailed date. Is essential information still available?

Record the exact view, width or device, action, and result. “The Today button wrapped onto another row at 320 pixels” is more actionable than “the layout feels broken.”

**Check your understanding:** Why keep an accessible editor label after removing a visible “Daily note” label? **Answer:** Simplifying the visual layout should preserve the control's meaning for assistive technology and reliable keyboard/automation use.

Explore [`HorizontalCalendar.tsx`](../src/HorizontalCalendar.tsx), [`App.css`](../src/App.css), and [`tests/batch-notes-browser.cjs`](../tests/batch-notes-browser.cjs).

Return to [the learning map](README.md), use [the glossary](glossary.md), or try [the practice exercises](practice/README.md).
