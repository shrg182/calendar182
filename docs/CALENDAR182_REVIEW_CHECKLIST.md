# Calendar182 review checklist

Created December 13, 2026. Check each box after verifying it. Add observations beneath the relevant item, especially if the actual behavior differs from the expected result.

The current changes are local. This checklist does not indicate that the live calendar has been updated.

## December 14 review follow-up

Owner reports completing sections 1–10. Questions remain about the review flag and finding the settings export. The current local follow-up hides an empty 神煞 block in Week date details when no visible encounters remain, and adds **Export Shensha settings** directly below the dedicated settings editor. Export/import also remain under **Profile → Backups & data**. Please verify these follow-ups after reloading; this note does not mark those new checks as passed.

The review flag is the URL query parameter `review=1`, for example `?testProfile=01&review=1#shensha-settings`. Remove `&review=1` to hide the admin review block. It is a visibility switch, not administrator authentication. Use `http://127.0.0.1:8770` (a colon before the port).

## 1. Open the correct test workspace

- [x] Open [Test profile 01](http://127.0.0.1:8770/?testProfile=01#shensha-settings) and reload to get the latest local build.
- [x] Confirm the banner identifies **Test profile 01 · Fictional, local only**.
- [x] Confirm the page is on `127.0.0.1:8770`, rather than either published calendar website.
- [x] Confirm the regular workspace's notes and settings have not appeared in the fictional profile.

If the local address is unavailable, restart the preview before continuing. The local profile is not an authenticated GitHub account and does not test cloud synchronization.

## 2. Dedicated 神煞 settings page

- [x] Open **Profile → Shensha settings** and confirm it is separate from general Settings.
- [x] Confirm empty pillar and 旬 dropdowns appear blank, without “未输入” as their placeholder text.
- [x] Confirm item labels contain their names without the word “Enable”.
- [x] Confirm unknown hour inputs can remain blank.
- [x] Confirm 旬 can be selected independently from the day pillar.

## 3. Initialization preview and application

This section changes the test profile's editor. Export any test settings you want to retain before applying initialization.

- [x] Choose **Load fictional test pillars**. Confirm 年柱癸未、月柱壬戌、日柱丁酉, a blank hour, and 甲戌旬.
- [x] Choose **Initialize from pillars · Preview**. Confirm the preview does not immediately change the manual 神煞 selections.
- [x] Confirm 天乙 is proposed as **命**, retaining **酉 only** rather than 卯、巳、亥.
- [x] Confirm 金舆 is proposed as **运**, with target **申**.
- [x] Confirm 羊刃 is proposed as **运**, with target **巳**, despite the missing hour.
- [x] Confirm 天罗地网 is proposed as **Off**, because these source branches do not establish its reviewed relationship.
- [x] Change an input after generating a preview. Confirm applying the old preview becomes unavailable until a new preview is generated.
- [x] Generate a fresh preview and choose **Apply initialization to editor**. Confirm the proposed settings appear in the editor.
- [x] Choose **Save Shensha selections**, reload, and confirm the settings persist.
- [x] Manually change one target or 命／运 selection, save, and reload. Confirm initialization does not automatically overwrite that manual change.
- [x] Confirm applying initialization preserves any custom names, targets, and effects already entered.

## 4. Manual targets and enabled items

- [x] Leave a 神煞 item unchecked and open **Choose targets**. Confirm the list is usable.
- [x] Add and remove targets while the item remains unchecked. Confirm editing does not automatically enable it.
- [x] Enable an item with a target, save, and find a date where that target matches. Confirm its encounter appears when its display category is On.
- [x] Uncheck that item and save. Confirm its encounters disappear from calendar results even when its 命／运 display category is On.
- [x] Confirm unchecking an item preserves its remaining targets for later reuse.

## 5. Custom 神煞 names

- [x] Confirm each of the three custom rows has a name input beside its checkbox, replacing the visible 自定义 label.
- [x] Confirm the input placeholder is **自定义**.
- [x] Enter a custom name, targets, and an effect; enable the item and save.
- [x] Reload and confirm the entered name and settings remain.
- [x] On a matching date, confirm the custom name appears in Month, Week, and Day results when visible.
- [x] Clear the custom name and save. Confirm calendar results use the corresponding number **①、②、③**.
- [x] Confirm typing or clearing a custom name does not automatically enable its checkbox.

## 6. 命／运 defaults in Settings

- [x] Turn **运 Off**. Confirm 运 checkboxes are disabled and dimmed, while their checked states remain intact.
- [x] Turn **命 Off**. Confirm 命 checkboxes behave the same way.
- [x] Turn either category On again. Confirm its checkboxes become editable and retain their previous selections.
- [x] Confirm the two category switches work independently.
- [x] Confirm Off hides that category's calendar results without deleting its settings.
- [x] Reload and confirm the default switch choices are remembered for this local profile.

## 7. Date-specific display overrides

- [x] Set both Settings defaults to Off, then open a date in Day view.
- [x] Turn 命 or 运 On using **This day only**. Confirm it can show that date's enabled matching items without changing Settings defaults.
- [x] Open another date. Confirm it follows Settings defaults unless it has its own override.
- [x] Return to the first date. Confirm its override is retained.
- [x] Choose **Use Settings defaults**. Confirm the override is removed and that date follows the defaults again.
- [x] Return to Settings. Confirm its defaults and checkbox availability were not changed by the day controls.
- [x] Confirm Month and Week results continue to follow Settings defaults, rather than an individual day's override.

## 8. Calendar-date pillars and layout

- [x] In Month **Clean**, confirm the new pillar information is absent.
- [x] In Month **With contents**, confirm each date shows **year · month · day** pillars.
- [x] In Week, confirm each date shows the same three-pillar sequence.
- [x] In Day, confirm all three values appear above the note editor.
- [x] Confirm Day no longer shows the heading **当日干支 · Calendar pillars** or the visible labels **年柱、月柱、日柱**.
- [x] Check **October 22, 2026**: expect **丙午 · 戊戌 · 己巳** under the current calculation convention.
- [x] Confirm changing natal inputs does not change the calendar date's pillar values.
- [x] Check a phone-sized window: pillar values may wrap, but should remain readable without page-wide horizontal overflow. Week's existing date strip may scroll horizontally.
- [x] Check a desktop-sized window: values, notes, and 神煞 results should align clearly.

## 9. Admin review tools

- [x] Open [the review-enabled test page](http://127.0.0.1:8770/?testProfile=01&review=1#shensha-settings).
- [x] Expand **Admin review · 管理员核对** and confirm original-chart matches and source-to-target evidence are available.
- [x] Open the page without `review=1`. Confirm the admin block is hidden.
- [x] Confirm ordinary pillar inputs, initialization preview, and manual settings remain available without the review flag.

The review flag controls visibility only. It is not verified administrator authentication.

## 10. Local data and backup checks

- [x] Save a clearly fictional note in Test profile 01 and reload. Confirm it persists.
- [x] Open the regular local workspace using the banner link. Confirm the fictional note and test settings do not appear there.
- [x] Return to Test profile 01 and confirm its note and settings are still present.
- [x] Export the test profile's 神煞 settings backup. Confirm it includes its custom names and saved targets.
- [x] Keep your everyday calendar's existing backups separate from fictional test exports.

The regular local workspace at port 8770 is not a copy of your everyday SQLite Cloud account. These checks demonstrate local separation only.

## 11. Save the accepted development checkpoint

- [x] Record any remaining corrections from sections 1–10.
- [x] Confirm those corrections are completed before saving the checkpoint.
- [x] Review the code changes and documentation; exclude credentials, personal data, and temporary test artifacts.
- [x] Confirm relevant unit, backend, browser, lint, typecheck, and build checks pass for the final changes.
- [x] Create a Git commit describing the accepted local milestone and record its commit ID below.

Commit ID: `90d8fbba5982309702bfd1a29c6e4c0b65b5c751` — Add dedicated Shensha settings and isolated test profile checkpoint.

Final checks on December 14: 46 unit tests, seven backend tests, lint, TypeScript, production build, and isolated browser tests for the test profile, date pillars, and backup download/import passed. Existing historical drafts and the generated reference PDF are excluded from this checkpoint.

## 12. Prepare invited Calendar182 test accounts

December 16 update: the owner chose Calendar182 username/password login so testers do not need GitHub. An invitation-only implementation and isolated local preview are prepared; hosted testing remains pending. See [invited password login](INVITED_PASSWORD_LOGIN.md). Historical GitHub-account setup is superseded for these testers.

- [x] Review the isolated login preview at http://127.0.0.1:8781/ using fictional accounts and test-only passwords.
- [x] Use the local owner test workspace to issue one private invitation for each tester profile.
- [x] Verify invited registration, sign-in, separate notes/settings, reauthentication and owner-assisted recovery locally.
- [x] Back up and review the target database before applying the additive authentication migration.
- [ ] Verify hosted runtime support and free-tier limits for the selected password-hashing settings. Do not lower protection or purchase resources to bypass this check.
- [ ] Review the explicit owner/admin configuration, retaining the everyday owner's GitHub access.
- [ ] Release compatible frontend/backend versions to an isolated HTTPS testing destination.
- [x] Privately give each willing tester their own invitation and the test address; never request their passwords in chat.
- [x] Verify real registration, account isolation, settings initialization, saved notes, and sign-out/sign-in.
- [x] Verify synchronization across two devices or independent browser sessions.
- [x] Test offline edits, pending synchronization, session expiry and correct-account reconnection.
- [x] Test recovery through independent identity verification and a single-use recovery code.
- [x] Export and verify recovery of authenticated test data in an isolated destination.
- [ ] Verify mainland-China access on an actual tester device if those users are included.

### 12A. Local account isolation and synchronization — owner walkthrough

Added December 21, 2026. These checks are pending; the earlier acceptance of Test 01 does not mark this new walkthrough complete. Use the authenticated preview at [127.0.0.1:8781](http://127.0.0.1:8781/), with two separate fictional accounts. The `?testProfile=01` workspace at port 8770 is a local profile, not an authenticated account.

This preview uses a separate local test database. Use fictional notes and test-only passwords. A normal window and an Incognito window provide independent browser storage. For the regular-account side of this local test, use a fictional account representing regular use; do not import everyday personal data or use live credentials.

- [x] Export notes and Shensha settings from both test accounts before editing.
- [x] In a normal window, sign in to the first account and confirm the displayed username.
- [x] Choose a date and save `Regular account — isolation check` as its note.
- [ ] Save a custom Shensha named `Regular account check`, with a target, nature and 命／运 choice. Sync notes and settings, and wait for success confirmation.
- [ ] In an Incognito window, sign in to the second account (Test 01) and confirm its username. Verify that neither the first account's note nor its custom name appears.
- [ ] On the same date in Test 01, save `Test 01 — isolation check`. Save a custom Shensha named `Test account check`, using different targets, nature and 命／运 choices. Sync and wait for success confirmation.
- [ ] Return to the first account, sync or reopen its calendar, and confirm its original test note and Shensha settings are unchanged.
- [ ] Close all Incognito windows. Open a fresh Incognito window, sign in to Test 01 again, and wait for synchronization. Confirm its saved note, custom name, enabled state, targets, nature and 命／运 selection return correctly.
- [ ] In Incognito, sign out of Test 01 and sign in to the first account. Confirm only the first account's data appears.
- [ ] Sign out and return to Test 01. Confirm its own data returns without mixing accounts.
- [ ] Record results below, retaining backups until review is complete. If another account's data appears, stop editing and record the username and observed data.

Local review date / browser:

Account labels (no passwords):

Result / observations:

### 12B. Hosted, cross-computer verification — separate pending stage

Local checks above do not complete hosted testing. On another computer, `127.0.0.1:8781` refers to that computer, not this Mac. Use the isolated HTTPS testing destination once it is deployed.

- [ ] Repeat 12A against the hosted test destination with two invited test accounts.
- [ ] Sign in to the same test account on two different computers/devices; confirm saved notes and Shensha settings synchronize in both directions.
- [ ] Confirm the second account remains isolated on both devices.
- [ ] Complete the remaining section 12 checks for offline edits, session expiry, recovery, backups and regional access as applicable.

Hosted review date / destination / devices:

Result / observations:

## 13. Publication readiness

- [ ] Complete the authenticated trial and resolve any failures before wider access.
- [ ] List which accepted local features are included in the release and which remain deferred.
- [ ] Confirm the frontend and backend both preserve custom-name settings.
- [ ] Prepare and verify a current everyday-data backup, retaining an independent copy such as the private 百度网盘 archive.
- [ ] Prepare a rollback path for the code release. Do not assume code rollback restores changed data.
- [ ] Review the final release and explicitly approve publication.
- [ ] After deployment, verify the published version, everyday account access, settings, and synchronization.

## 14. Jade & Ivory appearance preview (December 21)

First styling phase only. Alternative themes and Appearance preferences are not implemented yet. Close all local Calendar tabs and reopen port 8781 to install the new offline app version. Existing acceptance marks above do not cover these new visual changes.

- [ ] Review ivory background, jade actions, panel spacing and readable supporting text on desktop and phone.
- [ ] In Month, confirm today's number has an accent circle, selected dates have a pale fill/outline, and weekend numbers are terracotta.
- [ ] Check Clean and With contents; confirm information and Expand/Collapse behavior remain correct.
- [ ] Check Year, Week, Day and the clickable year/month heading.
- [ ] Review Shensha controls and nature rows; confirm nature colors and 命／运 border meanings remain distinct.
- [ ] Check notes, backup import/merge preview, sign-in and owner controls.
- [ ] Check keyboard focus, narrow-phone layout and reduced-motion preference.
- [ ] Record refinements before implementing other themes or appearance options.

## 15. Month desktop workspace preview (December 21)

- [ ] At desktop widths of 1280px or more, confirm left calendar modes, central Month grid, and right Selected day panel.
- [ ] Select different dates and confirm the right panel updates its date, lunar information, saved note and available Shensha.
- [ ] Open Day view from the right panel, edit/save a sample note, and return to Month; confirm the saved note appears.
- [ ] Navigate to another month and confirm stale details clear to the selection prompt.
- [ ] Check Clean / With contents and Expand/Collapse controls.
- [ ] At narrower widths, confirm modes remain above the calendar and selected-day details appear below it without page overflow.
- [ ] Confirm Day view remains wide and Week retains its existing behavior.

## 16. Shared Month/Week frame and sidebar editing

- [ ] Confirm Month Content controls are in the left column and retain Clean/With contents/Expand behavior.
- [ ] Confirm Week uses the same framed left navigation and right details, with week navigation in the header.
- [ ] Edit notes in the right column in both Month and Week; change dates and confirm drafts remain.
- [ ] Edit two dates, Save once, reload and confirm both saved notes return.
- [ ] Check date info, 干支, preview/history and Shensha on the right; Open Day view remains available.
- [ ] Check desktop columns and phone stacking, including intentional Week strip scrolling.

## 17. Guided backup import panels

- [ ] Choose a notes backup; confirm its filename stays visible beside Change file and the review says nothing has been imported yet.
- [ ] Review Keep/Replace/Merge, including overlapping-date previews; confirm changes apply only after Import notes.
- [ ] Confirm completion reports imported and unchanged counts; choose the same file again and confirm it can be reviewed.
- [ ] Cancel and confirm the selection/preview clears without changing saved notes.
- [ ] Choose an invalid file, confirm its name and error remain visible, then change to a valid file and retry.
- [ ] Review the matching choose/review/confirm flow for Shensha settings; verify changes, cancel and import.
- [ ] Check the panels on a phone, including long filenames.

## 18. Optional note title preview

Titles are stored as the first Markdown heading (`# Title`) in the existing plain-text note. There is no separate metadata field or database migration. Existing first-line Markdown headings appear in the title input; plain notes remain unchanged. Title limit: 120 characters; total note including the heading remains 20,000 characters.

- [ ] Enter a title and body in Month's right panel; confirm the cell shows title then body excerpt.
- [ ] Check the same note in Week and Day, and search by its title.
- [ ] Change dates before Save; confirm title and body drafts return correctly. Save/reload to confirm persistence.
- [ ] Save a title-only note, then remove its title to clear it; confirm normal deletion/history behavior.
- [ ] Restore a previous version and confirm title/body are restored together.
- [ ] Export/import notes, including Merge, and confirm titles remain part of the note text.
- [ ] Confirm plain existing notes have a blank title, and review desktop/phone field sizes.

## Review notes

- Date reviewed:
- Browser/device:
- Items needing correction:
- Overall acceptance:

## December 29 — mobile layout, first review

These checks apply to the separate hosted trial after its mobile-layout release, not the regular cloud calendar. Existing account/synchronization checks continue independently.

- [ ] On a phone or tablet, use the visible **Year · Month · Week · Day** row. Open **Options** for Notes / Chart indicators and tools; Options closes after choosing a view.
- [ ] In Month, select a date. Open **Daily notes** below the calendar and confirm the editor fits the screen.
- [ ] Type an unsaved draft, collapse and reopen the selected-date panel, and verify the draft remains. Save with the entry's **Save** button.
- [ ] In Week, scroll horizontally through the seven date cards and select another date. The page itself should not overflow sideways.
- [ ] With the on-screen keyboard open, check typing, scrolling to Save, and closing the keyboard on your physical phone/tablet.
- [ ] Confirm the desktop three-column frame still works.

Automated Chrome checks at 320, 390, 768 and 1280 pixels cover controls, draft retention and page overflow. They do not substitute for physical-device keyboard checks. Next planned work: basic Markdown formatting toolbar, then mobile usability follow-up. Notes storage and synchronization have not been changed by this layout update.

Mobile follow-up: Week cards are wider and permit six excerpt lines per note (plus its heading); Month shows a short multi-line preview while preserving all seven date columns. Please compare long notes with and without titles on a physical phone.

## December 30 — clearer Chart settings actions

- [ ] Confirm **Save · Load · Reset** appear on one row with explanations below. Load restores this device's saved version; Sync now transfers saved settings.
- [ ] After applying initialization, follow the reminder to click Save before returning to the calendar.
- [ ] At the page bottom, use **Back to settings controls**. Confirm it returns to the existing controls and retains unsaved edits. There is only one settings Save button.

## December 30 — switching accounts on one device

- [ ] From an active or expired session, choose **Switch account** near Sync now. Save or copy unsaved edits before confirming; switching reloads the page.
- [ ] Cancel once and confirm the current workspace remains open.
- [ ] Confirm switching, then sign in with a different tester account. The reconnect form continues to require the same account until Switch account is chosen.
- [ ] Verify the second account cannot see the first account's notes or Chart settings. Switch back and verify the original saved data remains.

Switching clears only this tab's sign-in identity and attempts to revoke its session. Saved account data and pending synchronization remain in their separate browser databases. An expired or unreachable session does not prevent switching. Unsaved editor changes must be saved or copied before the reload.

## December 30 — basic note formatting

- [ ] Select text in a note and try **Bold**, **Italic**, **Heading**, **Bullets**, and **Numbered**. Ctrl/Cmd+B and Ctrl/Cmd+I also work in the editor.
- [ ] Select a link label, choose **Link**, enter an https:// address and choose **Insert link**.
- [ ] Toggle **Preview** to see formatting; toggle it off to keep editing. Preview does not save.
- [ ] Click the entry's **Save**, reopen the page and confirm formatting remains. Check the same note on another signed-in device after sync.
- [ ] In Day view and the full contents below Month/Week, confirm headings, lists, emphasis and clickable links display correctly.
- [ ] On a physical phone, check selection handles and keyboard behavior while applying formatting.

Notes continue to store Markdown as plain text. No account, database schema or synchronization protocol changes are included. Font family, text color, images and a full visual editor remain later work.

## December 30 — distinguish the trial site

- [ ] The trial sign-in heading and browser tab read **Calendar182 Trial · 测试版**.
- [ ] The subtitle reads **Test accounts, notes, and chart settings in a separate workspace.**
- [ ] After sign-in, a small **Trial** badge appears beside Calendar; the account banner identifies Calendar182 Trial.
- [ ] Check the heading and badge on phone and desktop. This label is build-specific; the existing normal and cloud sites retain their current identities.

## December 30 — note action rows

- [ ] Beneath each note, confirm **Save · Delete · status** are grouped together. The status can wrap on narrow screens while the buttons stay together.
- [ ] After the last note, confirm **+ New entry · Save all** share one row. There is no duplicate Save all in Entry management or above the category contents.
- [ ] Confirm Save affects its own note and Save all saves the edited notes for the selected date. Delete remains a confirmed editor change; use Save all to apply it.

## January 1 — mobile editing interaction review

- [ ] Select Chinese or English words, then format them. Confirm only the intended text changes and another note stays unchanged.
- [ ] In a long note, scroll within the textarea and select text. Toggle Preview on and off; confirm the cursor/selection and textarea scroll position are restored.
- [ ] Open Link and cancel. Confirm editing focus and selection return to the note. If the note changes while the link dialog is open, insertion must request a new selection instead of changing the wrong text.
- [ ] With the phone's Chinese keyboard, finish a composing word before formatting. Formatting and Preview controls wait until composition finishes; Enter while composing a link address must not insert it prematurely.
- [ ] In Day view, dragging or scrolling within note controls must not change the date. Swiping the date heading still changes the day.
- [ ] With the actual keyboard visible, confirm the current typing line and Save can be reached by normal scrolling. Also test long-note selection handles, keyboard dismissal and reopening.

Automated Chrome checks cover selection/scroll restoration, simulated composition events, link cancellation/stale selections, control gesture exclusion, Save/reload and 320/390/1280 layouts. Actual mobile keyboard visibility and selection handles require physical-device acceptance; these are not claimed as automated results. No new Save controls, storage changes, timeout changes or synchronization protocol changes are included.
