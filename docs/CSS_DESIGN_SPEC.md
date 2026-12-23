# Calendar182 appearance design instructions for Codex

Prepared December 21, 2026 from the owner's pasted styling proposal and the current source. This is a proposed implementation specification, not an implemented redesign or approval to publish.

## 1. Goal and scope

Refine Calendar182 into a restrained jade-and-ivory calendar with clear Gregorian dates, Chinese lunar information, pillars, notes and Shensha. Preserve the accepted workflows, data and calculation conventions. Do not add health-record features merely because they are mentioned in the source proposal; they are outside this styling task.

Implement incrementally in the local preview. Review the default appearance first, then appearance preferences and alternative themes. Preserve the working development checkpoint before a broad CSS refactor. Do not publish to the primary website as part of this work.

## 2. Recommended decisions

- Make Jade & Ivory the default; retain the existing green identity.
- Use native system fonts, subtle borders, modest radii and very light shadows.
- Retain the present navigation and below-calendar details initially. A three-panel desktop layout is an optional later layout change, not a prerequisite for better CSS.
- Add an Appearance section within Profile. Appearance controls are separate from Shensha rules and resets.
- Offer four themes, three text sizes, and Comfortable/Compact density.
- Keep Sunday as the initial first weekday, matching current behavior. Monday-first requires navigation work and tests, not just CSS.
- Keep Month Clean clean. Information switches must not add pillars or Shensha into Clean.

## 3. Existing source mapping

The pasted CSS is illustrative and its proposed selectors do not match this app. Adapt the existing components instead of introducing a second calendar implementation.

| Proposed selector or area | Current implementation |
| --- | --- |
| Calendar container | `.panel.calendar-panel`, `.app` in `src/App.css` |
| Month grid and cells | `.dates`, `.date`, `.month-dates`, `.month-date-number` in `src/CalendarViews.tsx` |
| Lunar and special labels | `.date small`, `.special`, `.special-detail`; labels supplied by `src/calendar.ts` |
| Today / selection | `[aria-current="date"]`, `.selected`, `.chosen` |
| Selected date details | `.details`, `.date-lunar`, `src/DatePillars.tsx` |
| Week / Day navigation | `src/HorizontalCalendar.tsx` |
| Heading year/month picker | `src/CalendarDateNavigation.tsx` |
| Notes and import previews | `.note-editor`, `.history`, `.merge-note-preview`, `src/BackupImport.tsx` |
| Shensha settings and results | `src/ShenshaPanel.tsx`, `.shensha-controls`, `.shensha-pillar-columns`, `.shensha-badges` |
| Global styles | `src/index.css`, with component and responsive overrides in `src/App.css` |
| Login / synchronization / owner controls | Existing password, cloud and invitation components; include them in theme review |

Inventory later overrides before replacing a rule: the current stylesheet contains multiple definitions for date cells, selection states and mobile layouts.

## 4. Design tokens and theme palettes

Use semantic variables throughout; do not append a large competing override sheet. Distinguish UI accent colors from Shensha nature colors.

Starting palettes below are design candidates. Measure contrast on actual foreground/background combinations before accepting them.

| Token | Jade & Ivory | Apple Minimal | Scholarly Paper | Midnight Slate |
| --- | --- | --- | --- | --- |
| `--bg` | `#F5F5F0` | `#F5F5F7` | `#F4EFE3` | `#151C23` |
| `--surface` | `#FFFFFF` | `#FFFFFF` | `#FFFCF4` | `#202B35` |
| `--surface-subtle` | `#EDF2EC` | `#ECEEF1` | `#ECE4D3` | `#293845` |
| `--text` | `#293D34` | `#24272C` | `#3E382E` | `#EDF2F5` |
| `--text-muted` | `#586B60` | `#60656D` | `#6F6454` | `#B1C0CC` |
| `--accent` | `#426B57` | `#315F91` | `#6C5738` | `#9CCBB2` |
| `--accent-hover` | `#345744` | `#254C77` | `#54422B` | `#B1DCC5` |
| `--on-accent` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#14241C` |
| `--selected` | `#E5EFE7` | `#E6EDF8` | `#EAE0CB` | `#30483F` |
| `--border` | `#DEE5DE` | `#DCDFE5` | `#DCD0B9` | `#435363` |
| `--weekend` | `#965044` | `#935146` | `#914C39` | `#E9AA99` |
| `--solar-term` | `#386A53` | `#356C55` | `#53683B` | `#A8D5B7` |

The source proposal's `#829087` is too light to adopt untested for small supporting text on white; use the darker muted candidate above and verify contrast. Decorative divider colors need not double as focus or input boundaries.

Additional tokens: `--border-control`, `--focus`, `--danger`, `--disabled-text`, `--positive-text/bg/border`, `--negative-text/bg/border`, `--neutral-text/bg/border`, `--unclassified-text/bg/border`, spacing, type sizes, radii and shadows. Give dark mode explicit semantic colors rather than filtering or inverting the page.

## 5. Typography and control sizing

- Font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`; no external font download.
- Default body/control text: 16px, line-height about 1.5–1.6. The proposed 14px body is not mandatory.
- Gregorian date numbers: 18–22px desktop, about 16px in narrow month cells.
- Lunar dates and pillars: normally 12–13px. Do not adopt the proposed 10px phone labels without reviewing readability; wrapping or reduced density is preferable.
- Preserve Day pillars as a small regular-weight line directly under the lunar date, without reintroducing the removed heading and pillar labels.
- Use Small/Medium/Large text scales with Medium as default; do not shrink form controls below readable mobile sizes.
- Buttons, file inputs, selects and disclosure summaries retain approximately 44px minimum interactive height. Checkbox labels enlarge the hit area.
- Radii: 6px small controls, 10px standard controls, 12–14px panels; avoid excessive nested rounded boxes.
- Define explicit primary/secondary/destructive action classes. Replace positional rules such as `.note-actions button:first-child` where those rules would style the wrong action.

## 6. Calendar information hierarchy

1. Gregorian date number.
2. Lunar date / solar term / festival, with labels retained in text.
3. Pillars, then note excerpts and Shensha where the current view permits them.

Today uses a compact accent circle on the Gregorian number; selected dates use a pale fill and a visible outline. When selected today, both states must remain distinguishable. Update narrowly scoped selectors so a badge does not recolor or underline the whole month-cell header.

Weekend colors apply to Gregorian dates only. Solar terms need their own classification if a distinct color is introduced: `.special` currently includes festivals as well, so recoloring every special label as a solar term would be incorrect.

Month Clean retains dates, existing lunar labels and note indicators, with no added pillars, excerpts or Shensha. With contents retains its information and Expand/Collapse Shensha controls. Notes remain full text in details and may use excerpts only inside calendar cells.

## 7. Shensha semantics and controls

- Positive green, Negative red, Neutral gray, unspecified visually distinct but subdued. User-selected nature determines appearance; theme does not alter that choice.
- Solid 命, dashed 运 and dotted unclassified-origin borders remain recognizable in every theme. Preserve text and other cues so color is not the only indication.
- Preserve four-column 年/月/日/时 layout, two columns at intermediate widths and one on narrow phones.
- 时 retains the twelve-period presentation beginning 子 23:00–01:00. Show only matching periods. Do not restore the removed hour input or separate 时段 block.
- Preserve the grouped Shensha controls, separate full reset, smaller resets, confirmation prompts, draft-only behavior and Save/Load semantics.
- Appearance reset affects appearance only. Shensha resets do not reset appearance.

## 8. Appearance preferences

Provide a labeled preview using illustrative dates and text, not personal notes.

| Preference | Values / initial state | Implementation requirement |
| --- | --- | --- |
| Theme | Four named palettes; Jade & Ivory | Persist per device/browser; no cloud synchronization promised |
| Text size | Small / Medium / Large; Medium | Scale labels and controls coherently |
| Density | Comfortable / Compact; Comfortable | Reduce spacing, not essential content or hit areas |
| First weekday | Sunday / Monday; Sunday | Implement in a separately tested navigation step |
| Lunar dates | On initially | Visibility only; keep calculations intact |
| Solar terms | On initially | Independent of festival visibility and calculations |
| Pillars | On initially | Applies only in views already showing pillars; Clean stays clean |
| Weekend color | On initially | Presentation only |

Use a versioned appearance key, validate stored values, and fall back safely when storage is absent or malformed. Scope to the device/browser and explain this; do not silently include appearance in account data or backups. Exclude notes, birth inputs and credentials from this preference record. Include a labeled Reset appearance action.

First-weekday support must update Month weekday labels and leading cells, Year mini-calendars, Week starts/ranges, scrolling, selected-date handling and supported-year edges. The current navigation assumes Sunday; CSS column reordering alone is insufficient.

## 9. Responsive layout and motion

- First phase: refine existing full-width calendar and below-grid details. Avoid adding two sidebars to the already dense app.
- At 320–390px: wrap actions, preserve heading picker access, avoid page-wide horizontal overflow. Keep the existing intentional Week strip scrolling.
- Tablet: controls may form two columns when space permits; do not force them into narrow tracks.
- Desktop: optional later sidebar experiment at generous widths only. Review it separately, including whether selected-day content can actually fit in 300–340px.
- Limit motion to color/opacity transitions of about 150–180ms. Avoid layout animations and `transition: all`.
- Honor `prefers-reduced-motion`. Preserve keyboard focus, native control behavior and reduced-motion navigation.

## 10. CSS organization

Incrementally extract styles into `src/styles/`:

1. `tokens.css`: shared measurements and Jade defaults.
2. `themes.css`: explicit alternate theme token overrides.
3. `base.css`: global typography, controls, focus and disabled states.
4. `layout.css`: app shell, profile, panels and toolbars.
5. `calendar.css`: Year/Month/Week/Day and date-navigation picker.
6. `components.css`: notes, backups, Shensha, login and owner controls.
7. `print.css`: legible printed dates/notes, optional after screen styles stabilize.

Keep responsive rules beside their owning component rules where practical; a separate `responsive.css` is optional. Establish import order, remove replaced rules and keep `[hidden]` behavior intact. Do not remove classes or accessible labels used by browser tests without updating tests for equivalent behavior.

## 11. Accessibility acceptance

- Measure text contrast: at least 4.5:1 for normal text, 3:1 for qualifying large text; essential boundaries and focus indicators need sufficient non-text contrast.
- Check focus rings, selected/today combinations, hover, disabled and destructive actions in every theme.
- Verify keyboard use of navigation picker, profile, settings, disclosures and import previews.
- Check 200% zoom and Large text without clipped controls or lost content.
- Keep long Chinese custom names, long notes and unbroken text from overflowing.
- Use semantic HTML and explicit labels. Do not replace native controls solely for their appearance.

## 12. Implementation stages and regression checks

### Stage A — reviewed default theme

- [ ] Capture current desktop/phone layouts using synthetic data.
- [ ] Add tokens and refine Jade styling without changing layout or behavior.
- [ ] Review Year, Month Clean/With contents, Week, Day, profile, Shensha controls and account forms.
- [ ] Verify contrast, text hierarchy, today/selection states and Shensha semantics.

### Stage B — appearance controls and other themes

- [ ] Implement four themes, text size, density, preview, persistence and Reset appearance.
- [ ] Implement information visibility preferences without changing Clean or calculations.
- [ ] Validate all themes at 320, 390, 820 and 1280px, plus 200% zoom.
- [ ] Verify storage fallback, refresh, account switching, no appearance leakage into notes/settings backups, and reduced motion.

### Stage C — functional navigation additions

- [ ] Implement Monday-first separately with Month/Year/Week boundary tests, including 1901/2100 limits and month/year crossings.
- [ ] Review any sidebar or print layout as its own optional change.

### Required regression coverage

Run typecheck, lint, relevant unit tests and builds. Use isolated synthetic browser data for meaningful UI checks:

- [ ] Year/month picker, arrows, Today, date clamping and draft retention.
- [ ] Month Clean/With contents, expanded Shensha and Week scrolling/details.
- [ ] Day editing, save feedback, history, and empty Shensha block hiding.
- [ ] Nature choices, targets, 命／运 defaults and per-date overrides.
- [ ] Smaller resets and full reset: confirmation, draft-only edits, undo and persistence.
- [ ] Backup Keep/Replace/Merge previews, imports and long merged text.
- [ ] Login, session-expiry form, owner controls and account isolation.
- [ ] Offline update notice and disabled/busy/conflict states.

Record test outcomes and screenshots in the review checklist, retaining existing checked items. Build both the ordinary local preview and password preview. Do not claim hosted testing from local results. Commit/push and publication remain separate steps under the owner's direction.
