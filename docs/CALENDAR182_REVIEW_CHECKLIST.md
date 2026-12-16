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

- [ ] Review the isolated login preview at http://127.0.0.1:8781/ using fictional accounts and test-only passwords.
- [ ] Use the local owner test workspace to issue one private invitation for each tester profile.
- [ ] Verify invited registration, sign-in, separate notes/settings, reauthentication and owner-assisted recovery locally.
- [ ] Back up and review the target database before applying the additive authentication migration.
- [ ] Verify hosted runtime support and free-tier limits for the selected password-hashing settings. Do not lower protection or purchase resources to bypass this check.
- [ ] Review the explicit owner/admin configuration, retaining the everyday owner's GitHub access.
- [ ] Release compatible frontend/backend versions to an isolated HTTPS testing destination.
- [ ] Privately give each willing tester their own invitation and the test address; never request their passwords in chat.
- [ ] Verify real registration, account isolation, settings initialization, saved notes, and sign-out/sign-in.
- [ ] Verify synchronization across two devices or independent browser sessions.
- [ ] Test offline edits, pending synchronization, session expiry and correct-account reconnection.
- [ ] Test recovery through independent identity verification and a single-use recovery code.
- [ ] Export and verify recovery of authenticated test data in an isolated destination.
- [ ] Verify mainland-China access on an actual tester device if those users are included.

## 13. Publication readiness

- [ ] Complete the authenticated trial and resolve any failures before wider access.
- [ ] List which accepted local features are included in the release and which remain deferred.
- [ ] Confirm the frontend and backend both preserve custom-name settings.
- [ ] Prepare and verify a current everyday-data backup, retaining an independent copy such as the private 百度网盘 archive.
- [ ] Prepare a rollback path for the code release. Do not assume code rollback restores changed data.
- [ ] Review the final release and explicitly approve publication.
- [ ] After deployment, verify the published version, everyday account access, settings, and synchronization.

## Review notes

- Date reviewed:
- Browser/device:
- Items needing correction:
- Overall acceptance:
