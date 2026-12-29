# Calendar182 handoff

Updated: 2026-12-02 (America/Detroit). Resume from the current checkpoint below; older sections retain historical evidence and may describe superseded intermediate states.

## Current stopping point — read first

### Separate hosted trial published — December 28, 2026

Trial https://shrg182.github.io/calendar182/trial/ now returns 200 with assets pointing to https://calendar182-trial.onrender.com. Main commit 6e4915c changes only Pages CI, preserving normal root/cloud builds and adding trial pinned to bd84858. Actions run 52430478812 succeeded. Render configured health and auth/start callback checks pass; password login stays false. Owner must complete GitHub sign-in next; hosted password account and physical two-device acceptance remain pending. See docs/HOSTED_TRIAL_SETUP.md. Do not migrate local data or enable tester invitations before acceptance.

### selecting order of the earthly branch list for 金舆 - December 9

Stopped during adjusting shensha setting before doing
 金舆

**查法：**以日干查四柱地支。

| 日干 | 四柱地支中见到 |
|---|---|
| 甲 | 辰 |
| 乙 | 巳 |
| 丙、戊 | 未 |
| 丁、己 | 申 |
| 庚 | 戌 |
| 辛 | 亥 |
| 壬 | 丑 |
| 癸 | 寅 |

### Reader Notes education bridge — December 3

Owner approved the first stage: maintain lessons in Calendar, add a Reader Notes tutorial collection using its existing rich editor, and link each Calendar lesson to its personal reading edition. Calendar's Pages build generates a public, credential-free catalog from education/*.md, with stable lesson identity and content-version source IDs (personal Reader document UUIDs remain separate). Reader Notes prepares personal copies only on explicit Add study copy / Add missing lessons; source changes offer a new edition and never overwrite annotations. Private reading editions use existing Reader Notes account storage/backups, separate from Calendar's SQLite Cloud. No schema, credentials, sharing or account-permission changes. Calendar's Education itself remains read-only in this stage.

Prepared Reader changes in /tmp/calendar182-reader-integration and applied only the named integration files to reader-notes after filesystem approval. Preserve its unrelated untracked notes, output and tmp directories. Verify and apply only the named integration files. Local integration checks cover actual highlights, underlines and private notes, reload/reopen, full 17-lesson import, duplicate/source-update protection, offline catalog, and narrow layouts. Reader's model/database tests passed; an extra test covers independent personal IDs across libraries/accounts.



### Calendar navigation fine-tuning — December 2

Owner approved: Calendar icon/name returns to the current Month overview (today marked, no selected/expanded details); Today opens current-date Day details from every view; Week arrows/swipes/keyboard/wheel move seven days, retaining selected weekday. Month/Year and Day steps retain their respective units. Centralized navigation in App and made the Week component controlled, fixing its former one-day override. Draft models remain mounted. Updated in-app Help and Shensha browser assumptions; added deterministic navigation coverage for all views, draft retention, weekday preservation, gestures, supported bounds, date rollover and 320/390/1280 layouts. Validation: 40 app tests, lint/typecheck and dual Pages builds passed. Chrome/WebKit navigation checks passed, along with Week selection and full Shensha/navigation regressions. The larger cell/header density proposal was not part of this approved navigation change. Mac-hosted served files and data remain unchanged.



### Hosted cloud preview working — December 2

Owner completed private GitHub secret installation, created calendar182_worker_svc, assigned the restricted calendar182_worker_test role to calendar182_cloud_test.sqlite only, generated its key, and installed SQLITE_CLOUD_API_KEY as a Worker Secret. Confirmed encrypted secret names only. Initial database request failed because the API key had not yet been created; after the owner completed creation/installation, auth/start returned 302. Never use the secret pasted earlier in chat; it was not saved to repository or files.

Published separate cloud workspace via build:pages at /calendar182/cloud/ (initial release b85e423). Owner authorized real GitHub OAuth public-profile-only consent. Live owner login and a second authenticated tab passed. Created/updated a synthetic note; remote SQLite Studio verified two accepted revisions and saved zone UTC. Unsaved first-tab draft survived the second-tab save. Removed the synthetic current note by Save (history retained), restored blank zone, and verified remote count=3, deleted=1, zone empty. Normal logout passed. These tabs shared IndexedDB: physical independent-device acceptance remains pending. Personal data was not migrated. Mac calendar and its backup jobs remain unchanged. See docs/GITHUB_SQLITECLOUD_SETUP.md for current scope and recovery gates.

Added a main Profile → Account cloud entry and a return-to-device-calendar link so owners can reach either separate workspace without losing existing browser notes. 40 app tests, six backend groups, lint/typecheck and dual Pages builds passed. Profile and synthetic cloud browser regressions passed; the local/cloud navigation round-trip regression verifies existing device-only notes survive. The next user step is signing into the cloud URL on mobile with the same GitHub account, then confirming a saved test note travels both ways. Do not claim Mac/Pages datasets are bridged, or migrate owner backups without reviewing/authorizing the concrete transfer.


### Public Profile release authorized — December 2

Owner reviewed the local Profile/Education preview and said it looks good and to proceed. Publishing the ordinary local-only Pages build is now authorized. Source references in Education target main. The cloud login build remains separate; private credential setup and real hosted cloud acceptance are still pending. Published release 27f7480 to main and GitHub Pages. Workflow 47015196426 completed both build and deploy successfully: https://github.com/shrg182/calendar182/actions/runs/47015196426. Live HTML references the same JS/CSS hashes as the locally verified build. A fresh Chrome context passed tests/profile-browser.cjs against https://shrg182.github.io/calendar182/: all six sections, every lesson, focus, 320/390/1280 layouts, note/settings draft retention, import/export guards and a settings download. All browser test notes were invented and stored only in that temporary browser context. Education source links now resolve through published main. The working branch is main; no live Mac service restart or bundle replacement occurred.


### Profile navigation and in-app education — December 2

Owner approved placing Settings inside Profile and relocating Help/Education there. Implemented Calendar/Profile navigation and six Profile sections: Account, Settings, Backups & data, Help, Education, About. Local-only Profile needs no login and says This device. Connected builds keep Sync now beside the calendar; cloud sign-out controls moved to Account using the existing logout flow. Note search stays with Calendar. Backup schedules, note imports/exports and Shensha imports/exports now live in Backups & data. Note/Shensha model hooks remain mounted across navigation, preserving unsaved drafts.

Education renders the repository lessons, glossary and practice guide in-app with react-markdown/remark-gfm; HTML is skipped. Relative lesson links navigate locally, source references open GitHub, and the lesson/renderer bundle loads on demand. Computer/cloud offline shell includes that bundle. Existing source-reference links to unpublished branch files require publishing that branch to resolve on GitHub. Updated navigation tests and added tests/profile-browser.cjs.

Validation: 40 app tests, six cloud service groups, typecheck/lint and public/isolated computer/cloud builds passed. Chrome/WebKit Profile checks cover all lessons, focus, 320/390/1280 layouts, draft preservation and export guards. Chrome note persistence/failure/retry/search, legacy import, batch-note, Shensha and Shensha-backup regressions passed. Synthetic cloud Chrome/WebKit checks passed, including opening the tutorial module for the first time offline and locating sign-out in Account. Chrome also passed a true offline reload; WebKit offline reload remains unverified because Inspector blocks network-disabled navigations. Replaced a timing-sensitive response wait with a durable server acceptance check. Computer/public portable-export regressions passed. These checks use invented identities and temporary storage, not hosted authentication acceptance. No Pages publication, live Mac bundle replacement, credential changes or personal data migration was performed. Pending private credential setup below still applies.


### Learning folder added — December 2

Owner requested tutorials and introductions for unfamiliar project techniques and concepts. Added education/ with a beginner reading map, thirteen project-specific lessons, a basic code-reading companion, an English/Chinese technical glossary and isolated practice exercises. Topics include editor/terminal/AI access, Git versus note sync, web tooling, origins/APIs, databases/transactions, offline retries/conflicts, OAuth/least privilege, hosting roles, recovery, verification, calendar conventions and accessible UI. The executable database exercise uses SQLite :memory: only. Root README links the guide. This documentation work does not complete or cancel the pending private-credential handoff below; no secret entry, cloud migration or deployment is implied.

### Free Cloudflare/GitHub registration and isolated cloud schema — December 2

Owner supplied newly signed-in Cloudflare account (GitHub signup). Verified Workers Free ($0), created calendar182-sync at https://calendar182-sync.ruixing-shi3.workers.dev, and deployed the tested single-file Worker. Fixed two harmless dashboard type-definition diagnostics (TextDecoder ignoreBOM option and default query injection field), reran all six backend groups and local workerd checks. Dashboard reports no problems. Runtime compatibility is pinned to 2026-06-16 in dashboard/local config/checker. Six public variables saved; no secrets installed. Public HTTPS health returned the expected guarded 503, GitHub sign-in not configured.

Owner explicitly approved GitHub OAuth app registration. App https://github.com/settings/applications/4076903 created successfully; public Client ID Ov23liJ2ok9lyh7jSY72, homepage existing Pages, exact Worker /auth/callback, wildcards/device flow off. No client secret generated. Created new calendar182_cloud_test.sqlite and applied the schema transaction in Studio explicitly scoped with USE DATABASE. Seven c182_ app tables and internal tables listed; no personal-data transfer or changes to other databases.

Owner approved and saved calendar182_worker_test role: READ, INSERT, UPDATE, DELETE only, all tables in this test DB. Provider displays the derived READWRITE alias as a fifth label; no extra admin/schema/PRAGMA scope selected. Not assigned to a service user/key yet; API keys require a user, and only admin exists, so do not select admin for the Worker. Owner approved invocation-log exclusion; saved with general/persisted app logging still enabled. Local Wrangler config matches. Built cloud UI using the real Worker URL; no public frontend deployment.

Current private-credential handoff: Cloudflare Add variable dialog left open with Key GITHUB_CLIENT_SECRET, Secret checked and empty Value. Owner must generate a new client secret on GitHub app 4076903 and paste/save it directly in Cloudflare. No secret generated or inspected by agent. Wait for owner confirmation, verify only saved secret name/type, then prepare the separate SQLite service identity/key with owner participation for credential creation/entry. Browser handoff is not finished yet; do not claim live login succeeds. Do not use dashboard/admin keys or paste secrets in chat. Existing Mac service/iCloud exports and public calendar remain unchanged. See docs/GITHUB_SQLITECLOUD_SETUP.md for the exact hosted checkpoint; no full OAuth/provider acceptance or public cloud UI deployment is claimed.

### GitHub sign-in + SQLite Cloud implemented locally — December 2

Owner authorized proceeding with GitHub login and selected preparation of a free Cloudflare setup; no Cloudflare account exists yet. Work is isolated on local branch github-sqlitecloud-preview. Added an opt-in cloud UI, Worker with GitHub PKCE/state/popup-proof login, one-hour hashed/revocable Calendar sessions, numeric owner allowlist (GitHub ID 30032890), private Weblite bound-SQL adapter, immutable note retries/history/deletions and settings CAS. Browser storage is namespaced by service/account; no existing notes are automatically moved. Cloud exports are manual/reminder-based; Mac unattended export jobs do not protect new cloud data.

40 application tests, six cloud backend test groups, lint/typecheck, ordinary/computer/cloud builds and bundled Worker workerd checks passed. Chrome/WebKit cross-origin app checks passed with synthetic GitHub identities and local SQLite: two-device sync, account isolation, private drafts, settings, offline saves/reconnect, expiry/reauth and isolated portable restore. Chrome actual offline reload passed; WebKit Inspector blocks offline navigation, so physical Safari/iPad offline reopening is unverified. Fixed a real Worker redirect-mode incompatibility and an offline-readiness UI race found during checks. Existing computer offline/update/recovery browser checks also passed against an isolated temporary build; the existing computer two-client regression also passed, including account/session recovery, queued edits, pause/resume, history and responsive Settings.

Existing SQLite Cloud free project was awakened through its dashboard. A harmless SELECT 1 via Weblite in calendar182_eval.sqlite verified current bind/result format; no new cloud tables, keys/tokens, OAuth app or hosted Worker were created. New cloud schema/bundle prepared only locally in ignored .wrangler; no personal-data migration, live computer bundle activation, service restart, trust change, push or Pages deployment. Ordinary Pages workflow still builds local-only UI and now also runs cloud backend tests.

Next requires owner free Cloudflare signup/sign-in and subsequent reviewed security grants/private secret entry. Full steps and limits: docs/GITHUB_SQLITECLOUD_SETUP.md. Do not ask for secrets in chat. Configure a separate test DB and least-privileged server key, then verify real hosted OAuth/provider writes/concurrency/isolation/recovery before publishing or transferring existing data. China connectivity remains deferred.

### China connectivity deferred; core cloud setup first — December 2

Owner clarified: ignore China connections until everything is running fine and in order. China reachability is not a prerequisite for outside-China evaluation of the GitHub Pages + SQLite Cloud candidate. Prioritize login, account isolation, cloud sync, offline/retries/conflicts and recovery. Verify hosted-function/authentication capabilities before choosing the deployment architecture. The old failed China test remains unresolved historical evidence; China testing stays deferred. Preserve the current Mac service, iCloud backups and free-only budget. No migration, paid provisioning or production cutover was performed for this priority clarification.

### Verified repository checkpoint and publication preparation — December 2

Owner authorized proceeding with verification, a Git checkpoint and preparation of the local-only public calendar. All 37 application tests, all 80 service tests under Python 3.12, lint, TypeScript compilation, public and isolated computer builds passed. Chrome/WebKit batch-save and portable-export suites passed; Chrome note persistence, import and history suites passed. Fixed an outdated import test that assumed one tap opened Day and parsed a now-responsive heading; it now selects a fixed date and opens Day explicitly. Updated stale Save/export and local-address instructions. A follow-up Chrome Shensha/settings/navigation regression also passed after correcting stale Day-entry, Week-selection and current-week assumptions in its harness.

See docs/PUBLICATION_PREPARATION.md for candidate scope, deployment route and the pending computer/iPad export-panel acceptance. This is preparation, not a Pages publication, a first-release completion claim or an observed future scheduled execution. Do not resume China cloud tests. Existing service/data/export schedules were not changed. Preserve all current source/docs/prototypes in the local checkpoint, excluding ignored credentials, databases and backups. No push is included.


### Scheduled portable exports active — December 2

Owner postponed China storage/cloud testing and authorized scheduled portable exports using the existing iCloud Drive destination, keeping all archives. Implemented account-scoped monthly/quarterly/yearly schedules, saved time zones, due/last-success/error status, manual export, cumulative notes/history/deletions and saved/prior Shensha settings. Existing import previews accept the same combined JSON in separate note and settings steps. Public source has opt-in reminders/manual downloads; no Pages deployment.

Activated monthly for established owner account-a, America/Detroit; next due January 1, 2027 at midnight. Account-b stays off. First local iCloud-folder archive verified 49 current records, 113 historical versions and saved settings, then restored into isolated in-memory browser storage with matching content/history/settings. Exports omit drafts/device-only/pending edits; server note timestamps are labeled capture timestamps because the protocol lacks originals. Keep-all retention is separate from existing hourly snapshot/copy retention. See docs/PORTABLE_EXPORTS.md.

37 app tests, seven export-specific Python tests, typecheck/lint, public/computer builds and Chrome/WebKit export browser checks passed. All 80 service tests passed under installed Python 3.12. System Python 3.14 has six existing generated-HTTPS-fixture failures (missing Authority Key Identifier); export tests pass. No live certificates/trust/runtime changes. Both existing LaunchAgents restarted after a verified snapshot and static activation; HTTP LAN and CA-validated HTTPS (Python 3.12) served byte-matching new assets. Live epoch/note/settings/current/session counts and integrity unchanged. Retained old hashed assets and rollback bundle calendar182-before-portable-fr1i32nn in system temporary storage; ignored portable-export-activation.json records exact paths/state. No commit/push requested. No remote iCloud upload or independent-device archive restore claimed. Next: owner saves drafts, refreshes same URL, and checks Scheduled portable exports in Settings. China cloud work remains postponed; automatic pillars/Shensha remain deferred.

### Owner acceptance and cloud follow-up — December 2

Owner confirmed phone checks 1/2/3 worked: refreshed served build, compact date/grouped navigation, and nearby Save feedback. Authorized proceeding with Nutstore read-only connection preparation. Port 8793 had no listener. Six transport tests passed; eight Python checks passed within the sandbox and three socket-based tests were blocked by socket permissions. Escalation to rerun/start the loopback relay was rejected by the user; no test page was started, credentials entered, or authenticated provider access verified. Resume only after the owner starts the documented relay manually or authorizes local service startup. Do not claim cloud connectivity or integration.

### Computer bundle activation — December 2

Owner's phone screenshot still showed the old full date/navigation. Activated the tested compact-date/nearby-feedback computer build into prototype/sync/calendar-dist, preserving old hashed assets and a rollback copy under the system temporary directory (calendar182-before-ui-dec02-bjvv4afq). Verified the screenshot's exact LAN origin returns the new index and byte-identical JavaScript. No service restart, database changes or public Pages deployment. Save any phone drafts before refreshing the same URL; physical-device acceptance remains pending. This activation supersedes the no-activation statement in the earlier implementation checkpoint below.

### Compact dates and nearby Save feedback — December 2

Resumed implementation from the December 1 discussion. Day headings now use abbreviated weekday/month; narrow Day navigation omits the year, while the details heading retains it. Week navigation uses compact month/day ranges on narrow screens, with full dates in the accessible heading name. Navigation arrows and Today stay grouped. Save feedback now appears beside the button, with a live status and described-by relationship: loading, unsaved changes, saving, saved count, no-op and retained-draft failure. Save remains enabled and existing atomic multi-date persistence is unchanged; cloud status stays separate.

34 unit tests, typecheck, lint, public build and diff whitespace checks passed. Chrome and WebKit batch browser checks passed at 320/390/1280 widths, covering grouped navigation, overflow, nearby status, seven-date saving, injected failure, retained drafts, retry, reload, deletion/history and no-op. Browser checks required sandbox escalation. No physical-device or screen-reader acceptance claimed. No deployment, computer bundle activation, service restart, commit or push performed. Existing uncommitted cloud work remains preserved.

### Latest UI discussion — December 1 checkpoint

Owner's November 30 screenshot/request identified long date headings wrapping mobile navigation (sometimes pushing Today onto another line) and insufficient desktop feedback after clicking Save. Suggested shorter dates such as `Sat, Dec 5, 2026`, omitting the year from the navigation heading on narrow screens (`Sat, Dec 5`), and keeping arrows/Today together. Suggested feedback beside Save: Saving…, a saved-note count on this device, No unsaved changes, or a failure message confirming drafts are retained. A pressed-color effect can acknowledge a click but must not substitute for actual save outcome. Keep Save enabled and save all edited dates; cloud sync status stays separate.

These are suggestions, not implemented or tested changes. The next user instruction was to update this handoff, not to implement or publish them. Current feedback remains the existing main status text; do not claim the nearby feedback or compact dates are complete. On resuming implementation, verify 320/390px navigation and desktop/mobile Save success, no-op, failure/retry and accessibility, preserving multi-date atomic save behavior. No app changes, deployment or service restart were performed for this December 1 documentation update.

### Current local access — November 30 repair

Mac LAN IP changed from `.58` to `.53`, then `192.168.68.52`. HTTP LaunchAgent now accepts `.52` and `imac-24.local`, retaining `.53`. Verified HTTP 200 for `http://localhost:8791/calendar/`, `http://imac-24.local:8791/calendar/` and the `.52` URL. Prefer localhost on the Mac and the local hostname on the home network where mDNS works. A verified snapshot preceded the HTTP-only restart; database identity/counts/integrity were unchanged. HTTPS/certificates and router DHCP settings were not changed. Hostnames/IPs are distinct browser origins: retain old tabs/storage and pending notes; sign-in/local edits do not automatically move. Installed/prepared HTTP definitions include extra allow-host entries, so reconcile them before using the older single-IP service-manager install workflow. See docs/STARTUP_AND_HEALTH.md.

### Cloud storage work — current limits

Owner requires a compact user-selectable international/Chinese service list and safe switching; this supersedes older no-provider-chooser proposals. Local source lists OneDrive, Google Drive, Dropbox, Baidu Netdisk, Quark Drive, Aliyun Drive, China Mobile Cloud Drive, Nutstore and Other WebDAV server (including Nextcloud), with unavailable services collapsed under one planned-services list. None is a functioning cloud connector or migration flow. Keep the free-only budget and preserve existing service/backups.

SQLite Cloud is on hold after the owner's failed China connection test; foreign-IP blocking is suspected, not diagnosed. Synthetic administrative persistence and RLS policy deployment were verified, but no temporary user tokens or isolation acceptance were completed. China Mobile's official documentation was subsequently found: enterprise verification, signing, app approval and allowlists are prerequisites. See docs/CLOUD_CONNECTOR_REVIEW.md and docs/MAINLAND_HOSTING_EVALUATION.md; distinguish earlier documentation gaps from later findings.

Nutstore returned HTTP 401 without CORS permission for both credential-free browser preflights. Isolated prototype/webdav contains a reusable probe, conditional-write transport and a loopback-only read-only Nutstore relay. Four probe plus seven relay Python tests and six transport tests passed. The relay page was opened at `http://127.0.0.1:8793/`, but no credentials were entered and no authenticated connection passed. Its current process state has not been rechecked; do not assume it survives restart. Owner must enter a separate app password privately in that page for acceptance; never request credentials in chat. No cloud writes, live Calendar integration, hosted relay or provider switching are implemented.

All recent source/docs/tests and cloud prototypes remain uncommitted in the working tree. Preserve them when checkpointing; do not accidentally publish incomplete cloud work or include ignored credentials, personal notes, databases or backups. No Git commit/push is requested by this handoff update. Scheduled portable exports and automatic pillars/Shensha remain deferred.

### Save all edited dates — November 30

Owner requested one always-enabled Save button for edits across dates, removing the visible Daily note editor label and Delete note button. Save now snapshots all changed drafts and commits notes, retained history and outbox operations in one IndexedDB transaction. Empty/whitespace drafts delete existing notes; untouched empty dates and unchanged notes do not create operations. Storage failure rolls back the whole batch and retains all drafts. Save remains enabled, with guarded duplicate clicks while busy/loading; textarea retains its accessible Daily note name. Unsaved drafts remain tab-local and must be saved before reload/close. Local success reports the number of notes; cloud sync remains separate.

34 unit tests, typecheck/lint, public/computer builds passed. Chrome and WebKit seven-date browser tests passed navigation, settings detour, injected save failure, retry, reload, deletion/history and mobile width. Note/history regressions passed. Updated outdated computer browser helper status/Day entry; full isolated two-client sync regression passed, including offline, lost acknowledgements, drafts, deletion, account isolation and reconnect. Computer static build is updated in the existing served directory; no service restart, backend/storage migration or public GitHub Pages deployment. Earlier cloud provider work remains uncommitted and separate. Users should save existing drafts before refreshing; no physical-device acceptance claimed.

### Public release correction (November 21)

Owner screenshot confirmed GitHub Pages still showed the old settings layout;
previous activations updated only the computer-hosted bundle. Owner requested the
missing update on iPad/phone. Publishing the tested settings layout and supporting
computer-settings sync checkpoint through main/Pages. Public settings remain local
per browser; automatic settings synchronization is available only through the
computer-hosted Calendar. No origin migration, storage clearing or credentials
are included. Verify Pages workflow and live asset before calling release complete.

### Current: nearby Shensha sync controls (November 21)

Owner requested and authorized publication of Sync now plus compact status beside
Shensha Save/Load. Added a settings-specific control through the existing computer
workspace context, sharing its manual wake, authentication, account, pause and busy
guards. Clicking sync never saves drafts. Settings status distinguishes loading,
local-only/not uploaded, durable pending, syncing, synced, paused, unavailable and
conflict review. Failures remain visible rather than being cleared by periodic
settings refresh. Public Calendar explicitly reports local-only; only the computer
build exposes the functional sync button. No backend or stored-format changes.

33 app tests, typecheck/lint and public/computer builds passed. Chrome/WebKit
computer browser checks exercise the nearby button, cross-device propagation,
offline error/retry, pause/resume disabling, conflicts and draft preservation.
Public browser regression verifies local-only wording and no misleading sync
button. Publishing the static update to both calendars; retain old hashed assets,
no service restart or data changes. Earlier manual transfer remains unverified;
do not silently import the temporary public-settings export during this UI task.

### Current: direct optional Shensha checkboxes (November 21)

Owner approved replacing 命/运 dropdowns with two exclusive, individually
clearable checkboxes beside Enable, including custom items. Neither checked maps
to the existing unclassified value; selecting one clears the other. Enable is
independent and retains selections. Custom Positive/Negative/Neutral use the same
exclusive/clearable checkbox pattern; clearing all retains no effect choice.
Removed visible Strength/Effect headings. Stored format, sync, calculation and
backup behavior are unchanged; no migration. 33 app tests, typecheck/lint and
Chrome/WebKit Shensha browser checks passed, including optional/exclusive choices,
custom clearing, persistence, notes/drafts and responsive layouts. Screenshots
reviewed. Publishing to public Pages and updating computer static assets without
service restarts; preserve all settings and note stores. Prior settings transfer
still awaits owner sign-in/explicit continuation; do not claim it is complete.

### Current: compact settings and computer-hosted sync choice (November 21)

Owner showed updated public-site screenshots and chose using the existing
computer-hosted Calendar for automatic sync, rather than adding a public backend.
Public-site browser settings must be exported/imported once into the same computer
account; no automatic cross-origin migration or public-site sync is implied.
Tightened desktop/tablet editor width and aligned enable/strength controls, while
preserving the accepted phone layout. Chrome/WebKit Shensha browser checks and
lint/typecheck passed. Existing public settings were exported through the user's
Chrome UI to /tmp/calendar182-shensha-transfer.json; source data remains intact.
A new incognito computer-hosted tab is open at the retained LAN address. Awaiting
the owner's same-account sign-in before UI import/verification. Do not put settings
contents or credentials in Git. Transfer status will be recorded after completion.

### Current: Health Calendar settings presentation (November 21)

Owner approved adopting Health Calendar's Shensha settings format/styling.
Replaced per-item collapsed editors with grouped 神/煞/自定义 rows, visible target
chips with removal buttons, searchable expandable target pickers and allowed
天干/地支/干支 sections. Enable, manual 命/运/未选 and custom effect controls stay
visible. Disabled items retain targets; explicit Save/Load, sync conflicts and
backups are preserved. Phone rows stack; tablet/desktop use two columns, 44px
controls and bounded scrolling pickers. Search and Escape/focus handling verified.
Original Health Calendar was read only; no matching or storage changes.

33 unit tests, typecheck/lint, ordinary/computer builds passed. Updated existing
Chrome/WebKit Shensha browser checks cover chips, filtering, empty results,
disabling/re-enabling, strengths, existing calendar/note/draft regressions and
320/390/820/1280 layouts. Reviewed phone/desktop screenshots. Computer sync browser
regression passed; its manual-sync helper now waits for a completed settings GET
and enabled sync control, and reload assertions await the asynchronous refresh.

Activated only the computer-hosted static bundle, retaining previous hashed assets
and a temporary rollback copy. HTTP and CA-validated HTTPS returned the exact new
index with 200 responses. No service restart or note/settings migration. Ignored
settings-layout-activation.json records the rollback location. Public source is
updated locally; no GitHub Pages deployment was made. Save drafts before refreshing.

### Current: Shensha settings sync (November 21)

Owner approved proceeding with cross-device Shensha settings synchronization.
Implemented account-scoped IndexedDB settings persistence, one-time validated
legacy migration, durable pending saves, revision/epoch guards, immutable retry
acknowledgements and explicit whole-settings conflict choices. Existing computer
sync controls also govern settings. Drafts remain local. Public build stays local.
Shensha import now awaits durable saving; settings snapshots retain server history.
Notes/outboxes/accounts/credentials are not migrated or cleared. Recovery expansion
remains paused. See docs/SHENSHA_SYNC.md for behavior and verification scope.

33 app tests and 73 Python service/backup tests passed, with clean typecheck/lint.
Chrome/WebKit two-profile tests cover transfer, offline conflicts, both choices,
legacy migration, draft retention, reload, account isolation and mobile layout.
Existing local Shensha backup/import browser regression passed. Activated the tested computer-hosted bundle after a fresh verified snapshot.
Restarted only Calendar HTTP/HTTPS LaunchAgents. Both returned 200 (HTTPS with
explicit CA validation); database integrity passed. Live epoch, 28 note operations,
current-record count and six sessions were unchanged. Previous bundle retained in
the system temporary directory; ignored settings-sync-activation.json records it.
No public deployment was made. Next: save drafts, close older Calendar tabs, reopen
on both devices and use the same account. Review any differing preexisting settings
in Settings; no new physical-device acceptance is claimed.

### Current: automatic destination-copy retention (November 21)

Owner requested backup cleanup after seeing hourly iCloud folders. Implemented
backup_retention.py with fresh-verified-replacement gate, shared copy lock,
24-hour/all, 7-day/daily and 28-day/weekly buckets (America/Detroit). Only explicitly
marked automatic copies are eligible. Manual exports pin copies; legacy/unmarked,
corrupt, symlinked, future-dated or extra-file bundles remain protected. No inference
of provenance. Local 168-copy policy and Shensha exported files are untouched.

68 Python service tests passed. Live read-only preview showed 41 legacy bundles,
none eligible for removal. Created verified automatic bundle ending 2a3393d5;
restarted only Calendar182 HTTP/HTTPS agents to load the new scheduler and checked
200 responses including CA-verified HTTPS. Epoch, 28 operations, 6 sessions
unchanged. Final inventory: 1 managed copy, 41 protected, zero deletions. Future
hourly copies now use retention. Older folders intentionally remain. No frontend
or static bundle update was necessary. Recovery-tooling expansion remains paused.
See docs/BACKUP_COPIES.md for policy and limits.

### Strength shown by border style

Owner approved solid borders for 命, dashed for 运, dotted for unselected strength.
Week and Day/hour badges use 2px borders with identical text weight and nature
colors for all strengths. Green/red/gray now represent nature alone, with pale
fills; retained category labels remain hidden. Matching, settings and backups are
unchanged. Settings Help explains border meaning. Published to both calendars.

### Current: Shensha settings export/import

Added Settings → Shensha settings backup, separate from note backup. Export
contains saved targets/enabled flags, manual strengths, custom effects, time zone,
and retained birth pillars in a versioned calendar182-shensha JSON envelope. No
notes, account IDs or credentials. Import validates format/version, size (128 KB),
zone and targets before showing a replacement preview with per-item differences,
zone changes and retained birth-data changes. Explicit Replace applies to the
current browser/account only; Cancel does not write. Unsaved settings disable both
actions. Changed local settings invalidate the preview; other-tab changes and
storage failures refuse replacement. Notes/drafts are untouched. Export/import is
manual transfer, not automatic synchronization; blank zone uses receiving device.

32 unit tests, typecheck/lint and isolated Chrome/WebKit backup browser checks
passed: real downloaded-file roundtrip on a separate context, persistence/reload,
invalid file, preview/cancel, dirty guard, note draft preservation, concurrent
changes, write failure and mobile layout. Existing Shensha regression also checked.
Release is published to both public and computer-hosted calendars.

### Kongwang moderates without cancellation

Owner requested retaining each Shensha's nature/color when 空亡 occurs. Removed
blanket inactive styling and renamed the engine flag to hasKongwang. All matches,
repeat counts, hour eligibility and manual strengths remain. 空亡 is gray; other
items retain positive/negative/custom colors. Help and hidden future date-search
copy now describe coexistence, not cancellation. No numerical weakening is applied.
Regression checks verify preserved counts/hours and distinct colors with 空亡.

### Health Calendar badge styling

Owner supplied Health Calendar screenshot and requested its Shensha format/styles.
Read original styles.css (read-only) and adopted 1px currentColor outlines, 8px
rounded corners, 6px/10px padding, and its pale green/red/gray palette for Week
and Day badges. Mobile padding adapts to seven columns. Manual strength styling,
Kongwang suppression, hidden category labels and all matching rules are retained.
No Health Calendar files changed. Published to both Calendar182 deployments.

### Display-only label removal

Owner requested removing 命/运 names from Shensha displays. Week badges show
only item names; day/hour badges retain matching targets but omit category text.
Strength colors/classes, stored choices and Settings selectors remain unchanged.
Published to both calendars after typecheck, lint and browser verification.

### Current: seven equal columns and compact Day results

Week button opens today's Sunday–Saturday week. Horizontal movement then shifts
one day at a time while keeping seven consecutive dates visible. Seven equal
columns use the available screen height on phone/tablet/desktop; contents scroll
vertically within columns. There is no detail panel beneath Week. Date buttons
open Day view. Day notes precede Shensha; unmatched pillar sections and entirely
empty Shensha results are omitted. Routine explanatory text moved to Settings
Help; operational save/error messages remain.

Colors now represent positive (green), negative (red), neutral/Kongwang (gray),
with dark/bold 命 and softer 运. Compact 命/运 labels remain. Custom items have
an optional positive/negative/neutral effect choice, preserved on save; missing
choices are outlined. Kongwang remains visible and neutral while its suppression
grays other matches. Birth settings/date search remain hidden.

29 unit tests, typecheck/lint and Chrome/WebKit checks cover Sunday-first entry,
seven equal columns at 320/390/820/1280 widths, day taps, note-first ordering,
hidden empty Shensha, drafts, swipes, boundaries and saved settings. Mobile
screenshots reviewed. Publishing to main and the computer static bundle, with
no service restart or note-store changes.

### Current: horizontal Week/Day navigation

Owner requested horizontal navigation in place of vertical lists. Week now uses
seven consecutive dates centered on the chosen date when opened from Month,
clamped at 1901–2100. Swipe/trackpad-horizontal movement shifts one day at a time;
it does not enforce Sunday/Saturday boundaries. Tablet/desktop has seven tall
columns with Shensha and note previews; phones (<=600px) have seven date buttons
and a spacious selected-day detail/editor panel. Day renders one full-width date,
with full Shensha and notes, horizontal previous/next movement and ordinary
vertical page scrolling. Today and arrow buttons remain available. Keyboard
left/right is available on the swipe region. Input/editor gestures do not navigate.
Drafts survive date/view changes. Manual strengths and hidden future features
remain as previously agreed. Removed obsolete virtual-list component.

28 unit tests, typecheck/lint, isolated Chrome and WebKit checks passed, covering
both swipe directions, rolling date selection, phone/tablet responsiveness,
1901/2100 limits, Today, editor and vertical-gesture protection, draft preservation,
manual settings and storage safeguards. Phone and tablet screenshots reviewed.
Published to both calendars without restarting the computer service.

### Current: scrollable Week/Day and manual 命 / 运

Owner approved the combined proposals: vertical continuous Week/Day displays,
manual strength per Shensha item, and hiding birth settings alongside date search.
Week and Day use a virtualized scroll region with fixed controls, visible-period
heading, Today/previous/next navigation, remembered positions while switching
views/settings, and date buttons opening details with a Back to calendar list
button. Day cards include lunar labels, Shensha summaries and short note/draft
previews; note editors remain outside the scroll list. Limits are 1901–2100.

Each Shensha item (including custom) now has Not chosen / 命 / 运. Its manual
choice applies to all targets, ignores retained birth data, and persists locally.
命 uses dark/bold green, red or purple; 运 uses softer colors and normal weight.
Labels remain explicit, repeat counts remain separate, and 空亡 stays gray/inactive.
Legacy selections and birth data are preserved; missing manual choices stay Not
chosen. Both inactive UI components live in src/future with a README; neither is
imported by the active app. Automatic birth classification remains only for future
use. No notes/sync/recovery behavior changes.

28 unit tests, typecheck, lint, and isolated Chrome AND WebKit checks passed:
scrolling/virtualization, Today, limits, view-position restoration, detail return,
manual strengths/reload, 320/390/1280 layouts, note drafts, storage conflict/failure.
Mobile screenshots reviewed. Published to public main and computer static bundle
without restarting services. Settings remain local per browser/account.

### Birth pillars and 命 / 运 classifications

Owner approved trying target-level classification using all four manually entered
birth pillars. Settings now accept valid sexagenary pairs or unknown for each
pillar. A target present in any known pillar is 命 (stronger); absent with all
four known is 运 (weaker); absent with incomplete pillars is uncertain; no birth
data is unclassified. Stems/branches match their components, pairs match exact
pillars. Each encountered target is labeled independently. No multiplier, repeat
count, hour eligibility or 空亡 change. Existing stored settings migrate with
blank birth pillars without losing targets. Birth settings are local per browser/
account, unsynced and outside note backups. 27 unit tests, typecheck/lint and
isolated browser checks passed, including persistence and unknown-hour behavior.
Published to both calendars; search remains hidden and four views remain available.

### Year, Month, Week and Day views

Added a view switch above the calendar, responsive twelve-month year display,
Sunday-first week display and selected-day view with existing details/notes.
Navigation moves by the active period, clamps at 1901–2100, and handles leap
and short months. Clicking dates retains note drafts. Upcoming Shensha search
remains hidden. 26 tests, typecheck, lint and isolated Chrome checks passed,
including all four views at 320/390/1280 pixels and draft preservation.
Published to public and computer-hosted calendars without service restarts.

### Upcoming search hidden at owner request

Owner requested hiding Find Shensha dates. Removed the upcoming-search panel
from the calendar UI; retained its implementation for possible later use.
Shensha settings and selected-day results remain available. No saved settings
or notes were changed. This visibility change is published to both calendars.

### Upcoming matching dates (November 20)

Owner confirmed the first Shensha release works on mobile devices and iMac and
approved upcoming matching dates. Added a 1–93 day inclusive range search using
saved settings and the existing engine, 10-result pagination, pillar explanations,
matching hour intervals, explicit inactive 空亡 dates, and open-day navigation.
Year/month matches intentionally appear on every applicable day. No settings sync,
note changes, or recovery work. All 25 app tests, typecheck, lint and isolated
Chrome checks passed (320/390/1280 widths, pagination, date navigation, invalid
range and preservation of unsaved notes). Prior public release 16e16cf deployed
successfully and its live assets were verified. This increment is being published
through main and the computer static bundle, with no service restart.

### Publishing authorization and local activation (November 20)

Owner explicitly requested “update and publish the calendar,” authorizing main/
GitHub Pages publication for this milestone in addition to the computer-hosted
bundle. This supersedes earlier no-main/no-deployment notes for this release.
Local static assets were updated without restarting HTTP/HTTPS jobs (PIDs
785/798 unchanged), touching notes or changing sessions/credentials. Old hashed
assets were retained and previous bundle copied to the system temporary folder
calendar-before-shensha-dl_c8hcm. HTTP /calendar/ served the verified new script
index-C7ttni5C.js. Public ordinary build uses index-B4DwZFng.js and remains
local-only; Shensha settings do not sync between devices. Save unsaved notes and
selections before refreshing. Secure offline clients may wait until all Calendar
tabs close before activating. Publication is through main and the Pages workflow;
verify the matching deployment run/live asset for final release status.

### Active feature: Shensha first milestone (November 20)

Owner authorized beginning Shensha after pausing recovery tooling. Implemented
src/shensha.ts deterministic matching/pillars, src/useShensha.ts local scoped
settings and src/ShenshaPanel.tsx settings/day results, integrated into App.tsx.
All 18 named items and 3 custom slots are present. Reference target restrictions,
noon/year/month ranges, midnight day rollover, repeat/hour gating and 空亡 rules
are preserved. Settings save locally per note/account storage scope; no settings
sync, notes-backup inclusion, encounter lists or birth-chart inference yet.

24 app tests and isolated Chrome checks passed; 55 read-only original-engine
comparisons passed. TypeScript/lint passed. Build artifacts are isolated under
/tmp/calendar-shensha-build and /tmp/calendar-shensha-staging-build, with the staging bundle subsequently installed as recorded above. See docs/SHENSHA_FIRST_MILESTONE.md for exact test scope,
commands, boundaries and remaining gaps. Changes are included in the Shensha release checkpoint.

Next: review the first usable settings/day-details milestone, preserve its tested
checkpoint, and activate only through a controlled step that protects unsaved
notes. Then add encounter lists; settings synchronization is a later increment.
Do not restart recovery development or modify Health Calendar/public deployment.

### Prior checkpoint: recovery paused

Recovery development is paused by owner decision on November 20. The owner chose to preserve the tested work and use Calendar normally rather than expand recovery tooling. The active project is
`/Users/ruixingshi/Python/calendar182`, branch `sync-prototype`, not `reader_app`
or `reader-notes`. This handoff is `calendar/HANDOFF.md` within Calendar182.

### Repository checkpoint

- This checkpoint contains the November 20 combined multi-device choice and
  per-operation preservation review, 12 combined-plan tests, documentation and
  the consolidated handoff. It is being committed and pushed on sync-prototype
  under the subject `Checkpoint recovery review and pause further tooling`.
- Previously pushed implementation: **9f4d890** (multi-device comparison),
  **674d0d3** (authentication/export/recovery safeguards) and **59a4322**
  (synthetic reconstruction drill).
- Only the five intended implementation/documentation files were changed at
  this checkpoint. No unrelated work was found or discarded.
- No merge to main, public deployment, staging asset replacement or service
  restart is part of this checkpoint. GitHub-hosted CI is not claimed here;
  recorded passing results are local.

### Completed and verified

- Actual iMac restart and account-a access on computer/iPad were reported by the
  owner. Calendar's November 19 note was saved on iMac; owner confirmed iPad
  delivery and added a return marker. Direct iMac inspection showed both markers
  and “Saved notes synced.” Do not repeat basic sync/reboot checks.
- Managed HTTP/HTTPS services remained loaded with PIDs 785/798 at the last check.
  Settings showed automatic startup, hourly snapshots and a verified copy time.
- Test sign-in throttling, optional account/service/cursor export metadata,
  backward-compatible older exports, single-device comparison and explicit
  keep-server/use-device/defer review choices are implemented in source.
- Recovery choices require explicit tombstone confirmation and reject stale
  comparison fingerprints. Plans are non-executable; ambiguous operation history
  is retained for review rather than silently replayed or discarded.
- Synthetic reconstruction drill creates a new temporary restored database,
  checks selected contents/history/deletions/account isolation, preserves source
  bytes and original retry acknowledgements, and archives the complete device
  export. It is a test fixture, not a general recovery/apply tool.
- Multi-device comparison accepts 2–8 labeled exports against one frozen
  snapshot. It reports current-content differences, absences, deletion markers,
  per-device pending/history concerns and cross-device ID/content collisions.
  No real exports were collected or compared during implementation.

- Combined multi-device choices now default to defer, select an exact device or
  server candidate, require explicit deletion confirmation, and bind the entire
  input comparison. Changes to history/device membership/labels invalidate old
  choices. Per-device operation concerns and ID collisions remain unresolved in
  the non-executable plan. No real exports were collected.

- Choices format v2 adds device+operation-ID preservation review: retain pending
  edits, acknowledgement evidence or unclassified history, or quarantine ID
  conflicts. Conflicts include accepted copies implicated by another device.
  Missing/duplicate/unknown/wrong-category/discard/replay choices are rejected.
  Completion only records intentions: preservationPerformed=false and
  executable=false; all unresolved concerns remain. Regenerate old v1 templates.

### Latest validation

- **51 Python tests passed**, covering service, backups, startup and recovery.
- **32 recovery tests passed on November 20**, including 12 combined-plan/
  operation-review tests and CLI roundtrips. The 51-test full Python result above is from the
  preceding checkpoint; unrelated suites were not rerun for this isolated tool.
- **19 app tests**, TypeScript, lint and diff checks passed at the preceding
  frontend checkpoint. Subsequent work changed only Python recovery tools/tests
  and documentation; those frontend checks were not needlessly repeated.
- Staging build passed in `/tmp/calendar-checkpoint-build` with the known
  >500 KB bundle warning. Temporary build files may not survive future sessions.
- Live staging assets were not replaced and live services were not restarted.
  The running client does not yet have new export metadata/retry guidance;
  running service processes do not yet have the new sign-in limiter. A future
  controlled activation must preserve drafts, data and service identity.

### Next session — normal use, not more recovery development

1. Let the owner use Calendar normally on iMac and iPad. Basic saved-note sync,
   restart/sign-in startup and automatic backups have already been verified.
2. Address concrete usability problems or failures reported during normal use.
   Do not repeat completed tests or propose another recovery increment by default.
3. Advanced recovery work (verified archive bundles, generalized reconstruction,
   client reconciliation and live cutover) is optional deferred work, not a
   prerequisite for continuing the current test-account note workflow. Resume
   it only at the owner's request.
4. Keep the running Calendar, main/public app, credentials and device trust
   unchanged. Source safeguards not yet activated remain distinguished from
   running behavior; do not claim production authentication or a general live
   restore exists. iPad certificate setup stays deferred.

### Key files and boundaries

- `prototype/sync/recovery_preview.py`: single-device read-only comparison.
- `prototype/sync/recovery_plan.py`: single-device choice template/validation.
- `prototype/sync/recovery_multi.py`: multi-device read-only comparison.
- `prototype/sync/recovery_multi_plan.py`: combined choice template/validation.
- `docs/MULTI_DEVICE_CHOICES.md`: combined-review usage and limits.
- `prototype/sync/test_recovery_drill.py`: synthetic reconstruction fixture.
- `docs/RECOVERY_PREVIEW.md`, `RECOVERY_CHOICES.md`, `MULTI_DEVICE_RECOVERY.md`,
  `AUTHENTICATION_AND_RECOVERY.md`: behavior, commands and remaining limits.
- Account/service provenance is self-reported metadata, not authentication.
  Older exports remain unknown; changed service identity is never auto-rebound.
- Do not modify main/public Calendar, Health Calendar, live notes, credentials,
  power settings or device certificate trust as part of recovery review.
- iPad certificate setup remains deferred. External cloud provisioning is not
  the default next task. Current iCloud copies are backups, not the live sync
  backend; independent database download/restore remains unverified.

## Earlier implementation context — historical

The following sections preserve earlier evidence. Their “pending,” “uncommitted”
and next-step statements are superseded by the current checkpoint above where
applicable.

- The owner decided external cloud storage and a hosted backend are not required at this stage if the current computer-hosted sync meets their needs. Cloudflare/D1 remains an isolated feasibility experiment; do not resume cloud provisioning or identity-provider selection as the default next task.
- The owner subsequently requested that users choose their storage provider and be able to switch later. This is an application requirement, not selection of a particular provider. Keep the free-services-only constraint.
- Storage groundwork, isolated Calendar/computer-sync integration and durable local/computer selection were committed and pushed to `sync-prototype` as `bd6b737`. Physical-device documentation was pushed as ba1cc79. In-page session recovery was committed and pushed as 224d8fc on sync-prototype; its physical-test results were pushed as 716a6c9. Offline-loading/local-HTTPS work was committed and pushed as ed5610b; iPad certificate trust/testing is deferred. Multiple-tab consistency was committed and pushed as b5a7dee; manual records as bdeaf78 and ed0dd2c (controlled resume confirmation). Automatic server backup/recovery was pushed as 9b868e4; selected-destination copy tooling as e7631bd. iCloud Drive is now selected and enabled as recorded below. Main is unchanged. No public application deployment was changed.
- Ordinary Calendar remains local-only. The isolated staging Calendar now enables Settings → This device (pause sync) and Your computer (resume sync), with a per-account durable selection. OneDrive, Google Drive and Dropbox remain unavailable. The integrated Calendar now has automated coverage plus owner-reported computer/iPad Chrome results; older Xiaomi results apply to the standalone editor.
- `src/storage.ts` defines the common local NoteStore interface and provider availability registry; `src/StorageSettings.tsx` renders the panel. `src/useNotes.ts` and `src/NoteHistory.tsx` use that interface. `src/App.tsx` and `src/App.css` include the new panel and styling. Existing IndexedDB data and its database name are preserved.
- `docs/STORAGE_OPTIONS.md` records the remaining requirements: connect providers, show their roles, preview destination data, copy and verify before activation, preserve notes/history/tombstones/pending edits, recover from interrupted transfers, isolate accounts, coordinate tabs, and retain the old provider's data until explicit deletion. Local/computer sync-mode selection is implemented in staging; cloud connectors and provider-to-provider migration are not. Do not describe local/computer selection as finished cloud switching.
- Earlier offline/HTTPS validation: lint, TypeScript, all 17 application tests, all 10 HTTP/HTTPS Python service tests, ordinary/staging builds, the offline/update browser suite and the full sync/session-recovery browser suite passed. The existing large-bundle warning remains. The panel subsequently passed Chrome browser checks and mobile screenshot inspection on 2026-11-17 (see the update below).
- The guided computer/iPad Chrome sequence is complete by owner report: bidirectional edits, pause, paused online reload, resume, unsaved-draft preservation/explicit save, deletion/recovery and offline save/reconnect. See `docs/COMPUTER_SYNC_ACCEPTANCE.md` for precise limits. Integrated Xiaomi testing, production authentication, home-screen installation and cloud migration remain unfinished. Multiple-tab consistency now has automated shared-profile coverage and owner-reported four-tab/iPad acceptance, including a controlled resume-only check completed 2026-11-18. Owner chose to continue developing synchronization rather than merge into main. Session recovery is now physically verified by owner report on computer/iPad Chrome, including real test-session expiry, draft retention through reauthentication, no implicit draft upload and explicit-save convergence. Offline reopening and safe waiting updates are implemented/tested on secure loopback. Local HTTPS is prepared for iPad; explicit user certificate trust and physical offline acceptance remain pending. The user deferred iPad certificate setup after expressing uncertainty and authorized saving this work and proceeding with multi-tab consistency, which is now implemented and tested. Do not ask them to install the certificate again by default. Do not repeat completed basic sync checks by default. Keep the public Calendar and original Health Calendar unchanged unless further authorized.

Later sections preserve earlier work and evidence; this current stopping point supersedes older next-step recommendations to proceed with hosted deployment/authentication.

## Workspace and repository

- Active workspace and Git repository: `/Users/ruixingshi/Python/calendar182`.
- Planning archive: `/Users/ruixingshi/Python/calendar182/calendar`; this handoff is `calendar/HANDOFF.md` relative to the repository root.
- GitHub: https://github.com/shrg182/calendar182 — public, MIT, default branch `main`.
- Live development preview: https://shrg182.github.io/calendar182/.
- Latest application commit: `e9fd87a` (saved-note search). The checkout is now on the separate `sync-prototype` branch (see the sync experiment update below); production `main` remains at e9fd87a. Changes through that commit were pushed; the matching live asset was verified.
- Stack: React + TypeScript + Vite, Node 24/npm. GitHub Actions checks and deploys `dist`; Pages Source is GitHub Actions. Vite base is `/calendar182/`.
- The app display name is **Calendar**; repository name is **calendar182**.

## Owner decisions and boundaries

- Never modify the original `/Users/ruixingshi/Python/health-calendar`, its deployment, database or credentials. It has only been read during this work.
- Preserve verified Health Calendar features. First actual release requires reliable automatic cross-device sync; the current local-notes development preview is not that release.
- Latest successfully server-accepted write wins per record. Use authoritative revisions, operation deduplication, deletion propagation and recoverable superseded versions. Do not use device clocks or download time to decide canonical order.
- No mandatory Supabase dependency. No replacement provider has been selected or connected. Earlier OneDrive suggestions are investigation candidates, not a completed architecture decision.
- Gregorian date cells, Today and note keys follow device civil dates. Chinese lunar labels, traditional festivals and all 24 solar-term labels use the UTC+8 Chinese calendar reference for each selected civil date. Future Shensha timezone settings are separate.
- Header notice must say only **Development preview**. Remove the large introductory heading/tagline.
- Calculation/timezone explanations belong in **Settings → Help**, not day details.
- Narrow outer margins: mobile 4px with safe-area support; desktop 8px and full available width.

## Implemented and deployed

- Combined Gregorian/lunar month view, month arrows, Today, date selection and day details; supported range 1901–2100.
- Find date input and Show date action, including leap-day/range-edge handling.
- Traditional lunar day labels (初二…十一…廿一…三十), month name on 初一, leap-month names.
- All 24 solar-term names and a curated set of lunar/fixed-date festivals; holiday labels precede terms, and collisions show both. Festival labels are not statutory days-off schedules.
- `lunar-javascript` 1.7.8 (MIT), using civil components instead of converting the device instant. Dependency notice ships in `public/lunar-javascript-LICENSE.txt`.
- Daily plain-text notes, explicit Save/Delete, 20,000-character limit, saved-note dots. Dedicated IndexedDB `calendar182.notes.v1` with notes, retained history and ordered durable local outbox; all changes share a transaction. No sync consumer exists yet.
- In-page drafts survive date/settings navigation. Beforeunload protection warns on dirty/busy state; it does not guarantee persistence across closing or reload.
- JSON export includes current/deleted notes, retained versions and local operations. Unsaved drafts are excluded.
- Validated JSON import accepts Calendar182 and older Daymark version 1 backups. Includes size/format/date/text/timestamp/duplicate checks, preview, keep-existing default, explicit replacement, cancel, deletion handling and draft gate. Imports retain source operations as history rather than replaying them; restored records get fresh local operations. Unrelated dates are preserved.
- Note history previews saved text, copies a version into a draft, requires explicit Save, protects dirty text with confirmation, and supports deleted-note recovery.
- Settings saved-note search: case-insensitive local saved text, excludes deleted notes/drafts, newest-date results, first 20 plus total count, result opens its date.

## Validation evidence

- Lint, TypeScript and production builds passed for the implemented changes.
- Twelve unit/storage tests passed at the backup-import stage, including transactions, recovery, invalid input and rollback. Later UI changes passed their targeted browser/build checks; do not claim every test was rerun after every CSS/text edit.
- All 365 lunar dates and all 24 term dates for 2026 match source-derived Hong Kong Observatory fixtures. Tests also passed in Pacific/Honolulu and Pacific/Kiritimati. Full 1901–2100 correctness is not independently established.
- Chrome browser checks passed for mobile/desktop navigation, Settings, date details, leap day, 1901/2100 edges and overflow at 320/390/1280px.
- Dedicated Chrome tests passed for note save/reload, draft navigation, injected storage failure/retry, export/history, delete/reload; import preview/keep/replace/draft guard/rejection; history recovery and dirty-draft protection; saved-note search/open.
- Browser tests use isolated contexts and synthetic data. Real iPhone/Safari and WebKit have not been verified.
- Vite reports a single JS chunk above 500 KB minified (about 177 KB gzip). This is a known performance limitation, not a failed build.

## Commands and tools

From the application checkout:

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

With preview running at `http://127.0.0.1:4173/calendar182/`:

```sh
PLAYWRIGHT_PATH=/Users/ruixingshi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright node tests/browser.cjs
PLAYWRIGHT_PATH=/Users/ruixingshi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright node tests/notes-browser.cjs
PLAYWRIGHT_PATH=/Users/ruixingshi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright node tests/import-browser.cjs
PLAYWRIGHT_PATH=/Users/ruixingshi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright node tests/history-browser.cjs
```

Local server binding, Chrome launch and network commands may require sandbox escalation. `gh` is unavailable; use Git and GitHub public REST requests with curl for deployment verification. Browser computer-use access was unavailable earlier; repository/browser tests ran through Playwright. Never print credentials.

## Remaining work and next priorities

1. Reconcile/update the feature matrix against current implementations; it is an initial audit, not a current completion dashboard. Finish detailed reference Shensha/test audit.
2. Restore calendar view parity: Year, Week and continuous Days; Gregorian/lunar display preferences; complete GanZhi/solar-boundary/Shensha logic and settings with explicit convention fixtures.
3. Five-language UI: Chinese, English, Japanese, Russian and French. Current interface is English with Chinese lunar/festival labels.
4. Offline/PWA installation, safe update flow, multi-tab consistency and real mobile/Safari validation. Browser-local notes alone do not imply offline app-shell availability.
5. Evaluate a real sync path using current official docs and a bounded isolated prototype. Establish browser authentication, authoritative write order, retry deduplication, incremental reads/traffic, recovery, account isolation, costs and regional reachability before enabling a provider. Validate on two devices before first release.
6. Define history/outbox retention and backup limits; currently there is no automatic pruning. Other tabs do not automatically refresh in-memory notes. Keep browser clearing and plain-text backup privacy clear in Help.

## Documentation locations

- App docs: `/Users/ruixingshi/Python/calendar182/docs/REQUIREMENTS_UPDATE.md`, `ARCHITECTURE.md`, `FEATURE_PARITY_MATRIX.md`, `CALCULATION_CONVENTIONS.md`, `VALIDATION.md`.
- Archived design briefs (relative to the repository root): `calendar/design/CODEX_INSTRUCTIONS.md`, `calendar/design/CALENDAR_SPECIFICATION_AND_AGENTS.md`.
- Archived review: `calendar/review/REQUIREMENTS_UPDATE.md` supersedes earlier sync-later and mandatory-manual-conflict proposals. Old diagrams are historical.
- `calendar/docs/` contains early audit snapshots. Use the repository-root `docs/` for current application documentation; archived claims that implementation has not started describe the earlier audit date.
- `CALCULATION_CONVENTIONS.md` describes the original app; it is not a claim that the new lunar-label engine uses the old algorithm.

No production migration, original-app changes, real cloud sync, optional AI assistant or account integration has been performed.


## Sync experiment update — 2026-11-16

User authorized proceeding with a working two-device prototype. Created and pushed branch `sync-prototype`, commit `4134076`; production main and its deployment are unchanged. The current checkout stays on that branch. No cloud provider or external production data was connected.

- `prototype/sync/server.py`: real Python/SQLite service, serialized server-assigned revisions, immutable account-scoped operation IDs, deduplication, incremental paginated changes, retained tombstones/history, durable service epoch, account-isolated test tokens and expiring HttpOnly/SameSite sessions. Same-origin writes and Host/static-file allowlists. Defaults to loopback. HTTP and test-only authentication; not production-ready.
- `prototype/sync/client/`: isolated test-note editor with its own per-account IndexedDB, transactional notes/outbox, exact-operation acknowledgements, cursor/page transactions, unsaved-draft protection, automatic sync/backoff, recovery and JSON body diagnostics. It never opens production notes storage.
- Six Python service tests passed, including real HTTP authentication, session expiry, account isolation, concurrent serialization, lost-ack retry, restart persistence, 205-record pagination and validation.
- `prototype/sync/two-clients.cjs` passed against a real temporary service using two independent Chrome contexts (desktop and phone viewport), plus another account-isolation context. Verified bidirectional edits, offline late acceptance, draft preservation, delete/recovery, committed upload with dropped response followed by a later competing edit, pending operations after reload and automatic sync. Idle response was 84 JSON body bytes (not billable egress measurement).
- Existing app lint/typecheck, 12 tests and production build also passed. App build bundle remains identical to main. A dedicated GitHub workflow tests the service branch without deploying it to Pages.
- Documentation and manual phone/computer checklist: `/Users/ruixingshi/Python/calendar182/prototype/sync/README.md`. Initial Xiaomi 13/computer LAN checks were subsequently reported successful by the owner; see the physical-device update below for scope and remaining checks. No public cloud hosting, production authentication or live-calendar sync integration has occurred; physical-device acceptance remains partial.
- Local inspection service started on http://127.0.0.1:8790/. Test credentials are in the ignored file `/Users/ruixingshi/Python/calendar182/prototype/sync/.data/test-credentials.json` (do not print or commit them). Both test clients use account-a; account-b verifies isolation. Use one tab per independent browser profile. Service data stays in ignored `.data/`; automated test data was temporary and cleaned up.
- Next: inspect/test with the actual phone and computer using the documented explicit LAN launch (fake notes only), then compare production hosting/provider choices and harden authentication/TLS, retention/backup, multi-tab coordination, outage/rate-limit recovery and regional reachability before integrating real Calendar notes. Do not describe two automated browser clients as two tested physical devices.


## Repository relocation

The application checkout is `/Users/ruixingshi/Python/calendar182`. On 2026-11-16, the owner also moved the former planning workspace into its `calendar/` subfolder. The former sibling path no longer exists. Open the repository root for development and run application commands there, not inside the planning archive.

Git history, branch, ignored prototype credentials/database and dependencies remain in the application checkout. The imported `calendar/` planning archive and README location guide are included in the relocation documentation commit. Finder `.DS_Store` files remain ignored; prototype credentials, database and sessions remain excluded by `.gitignore`. No GitHub or deployment configuration changes are required for this local folder move.

At the earlier application relocation, local services were restarted from the new checkout and the prototype database integrity check returned ok. Those are historical checks, not a guarantee that services are currently running. The documented local URLs remain http://127.0.0.1:8790/ for the sync experiment and http://127.0.0.1:4173/calendar182/ for the calendar preview.

## Physical-device test update — 2026-11-16

Owner-reported manual results using a Xiaomi 13 and computer on the same LAN, account-a, and the isolated sync experiment at `http://192.168.68.58:8790/`:

- Phone-to-computer and computer-to-phone saved edits received successfully.
- Phone offline save followed by reconnection synchronized successfully.
- An unsaved phone draft remained intact when a computer change downloaded; the phone displayed the draft-preservation notice.
- After saving the draft, computer deletion propagated automatically and blanked the phone editor without a manual Sync now action.
- History recovery restored the deleted note, and the owner confirmed restoration propagated in both directions between the phone and computer.
- The owner reported the competing-edit scenario worked as expected: an offline phone edit uploaded after a computer edit became current on both devices, with both texts retained in history.
- The owner reported that the offline-save/reconnect/reload scenario worked as expected: the saved edit survived the phone reload and reached the computer. Whether upload completed before the reload was not independently observed, so pending-outbox persistence across reload remains covered directly by the automated browser test.

These are owner-reported observations, not direct automated inspection of the physical phone. Phone browser/version was not recorded. Earlier automated checks remain separate evidence. The service was subsequently restarted with the same data directory: all 17 accepted operations, the current record, service identity and both unexpired session records were unchanged, database integrity was ok, and the LAN page returned HTTP 200. The owner then confirmed the post-restart test worked as expected: existing device sessions continued working and saved edits synchronized in both directions between the computer and Xiaomi 13. Exact upload timing in the manual reload scenario was not independently observed. Public hosting, production authentication, internet/regional reachability and integration with the public Calendar remain untested or unimplemented.

Separately, the owner confirmed that a note in the public Calendar survived reloading in the same Xiaomi browser. That verifies local persistence only; it does not establish sync for the public application.

## Hosting evaluation update — 2026-11-16

Physical-device test results were committed as `16ff8e3` on `sync-prototype`. See `docs/SYNC_HOSTING_EVALUATION.md` for the researched hosting/authentication shortlist, proposed same-origin HTTPS pilot, and integration prerequisites. The owner subsequently confirmed free services only. Workers Free + D1 Free is the current evaluation candidate; paid hosting is excluded. Provider selection, free authentication and required regions remain unresolved. No paid resource, external identity account or public sync deployment was created.

## Workers/D1 feasibility update — 2026-11-16

`prototype/cloudflare/` now contains a separate local API adapter, schema and nine passing Miniflare D1 runtime tests. Dependencies are isolated from the app; patched transitive dependency overrides installed with zero reported vulnerabilities. The API fails closed outside loopback test URLs and has no production authentication/deploy configuration. The LAN Python service and public Calendar are unchanged. See `prototype/cloudflare/README.md`; next work is free identity selection and synthetic browser integration, followed by remote free-tier verification.

## User-selectable storage update — 2026-11-16

Owner deferred external cloud/backend selection and requested user-selectable storage with later switching. Initial implementation adds `src/storage.ts` (common local NoteStore and availability registry) and Settings storage panel. Local notes/history/backup/import use the common interface. Only This device is available; computer sync remains an isolated prototype and OneDrive/Google Drive/Dropbox are explicitly unavailable. No provider connector, activation/migration flow, deployment or account connection was implemented. This is groundwork, not completion of cloud switching. See `docs/STORAGE_OPTIONS.md` for required verified transfer, rollback, account separation and source-retention behavior. Lint, typecheck, all 13 tests, production build and diff whitespace check passed. Existing bundle-size warning persists. Changes remain local/uncommitted on sync-prototype.

## Local page loading and browser verification — 2026-11-17

Opening repository `index.html` through `file://` cannot run the Vite TypeScript/React entry point. Added a file-only help message with launch instructions and the usual development-server URL; README now explains development/preview serving and origin-specific note storage. No note database was changed or migrated. Production build and whitespace checks passed after this change; the existing bundle-size warning remains.

Started Vite at `http://127.0.0.1:5173/calendar182/`. This is a session-local development process, not an installed startup service; restart with `npm run dev -- --host 127.0.0.1` if needed. Keep the same browser and origin to access previously saved notes.

An isolated temporary Chrome context passed: calendar rendering, hidden file-help on HTTP, five storage entries with only This device active, unavailable options disabled, synthetic note save/reload persistence, no horizontal overflow at 320/390/1280px, and no application page errors. Direct-file opening displayed the help message. Inspected the 320px Settings screenshot: labels and controls remained readable without clipping. Temporary screenshots are `/tmp/calendar182-storage-320.png` and `/tmp/calendar182-storage-1280.png`; verification script is `/tmp/calendar182-storage-check.cjs`. These are temporary artifacts, not committed tests, and no personal browser data was used. No cloud connection, actual provider switching, computer-sync integration or public deployment was added.

## Calendar/computer-sync integration — 2026-11-17

Implemented a separately compiled full Calendar UI connected to the tested Python service. This supersedes earlier statements that all computer sync is confined to the standalone editor: ordinary Calendar is still local-only, while the new isolated staging build now synchronizes. No real notes were copied and no cloud provider was connected.

- Build: `npm run build:computer`; output is ignored `prototype/sync/calendar-dist/`, base `/calendar/`. Normal build/output and GitHub deployment behavior are unchanged.
- Staging modules: `src/ComputerStaging.tsx` and `src/computerSync.ts`. Generated test login gates the Calendar; per-account notes live in `calendar182.computer-staging.v1:<account>`, separate from ordinary notes and the standalone prototype.
- `src/notes.ts` adds staging-only metadata/cursor transactions, exact-operation acknowledgements and pending-date protection. Service identity mismatch blocks uploads/downloads while leaving Calendar available for local backup export. Cryptographically random operation IDs also work on HTTP LAN origins without `crypto.randomUUID`.
- Sync performs bounded uploads/downloads, validates acknowledgements and ordered pages, checks session/account identity, retains history/tombstones, backs off failures, pauses hidden polling and responds to save/reconnection/focus. A request account header prevents a cookie/account change from sending another account's queued notes. Web Locks coordinate sync where available; one tab per browser profile remains required for this experiment. General cross-tab refresh is not implemented.
- Saved text is removed from the in-page draft map after successful saves so future remote edits/deletions become visible. Unsaved drafts remain protected. Original local-only navigation, note persistence/failure/retry, import and history browser suites passed against the running dev server (temporary runner changed only their target port from 4173 to 5173).
- Python service optionally serves only allowlisted staging assets at `/calendar/`; root standalone editor and default service behavior remain available. Added server tests for asset access/path refusal and account-bound writes.
- New `tests/computer-sync.test.ts` covers epoch/account isolation, pending edits vs old acknowledgement, remote tombstones and invalid change pages. All 15 application tests, lint, typecheck and both builds passed. All seven Python service tests passed. Existing bundle-size warning remains.
- `prototype/sync/calendar-clients.cjs` passed with two independent Chrome contexts plus a separate-account context: bidirectional Calendar edits, offline later acceptance, unsaved-draft protection, deletion/recovery, lost-ack retry after a later competing edit, pending uploads across reload, automatic sync, cookie-account mismatch refusal, separate databases and responsive Settings. These are automated browser clients, not physical-device acceptance.
- Downloaded history timestamps are local receipt times in this experiment; server revisions determine accepted order. History/outbox retention, production authentication, disconnect/account-switch UX, PWA/offline app-shell loading and general provider migration are unfinished.

Review service started on `http://127.0.0.1:8791/calendar/`, with its own data directory `prototype/sync/.data/calendar-stage`. Private generated credentials are in `prototype/sync/.data/calendar-stage/test-credentials.json`; use account-a and its token, never print or commit tokens. Restart with `python3 prototype/sync/server.py --port 8791 --data-dir prototype/sync/.data/calendar-stage --calendar-dist prototype/sync/calendar-dist`. This is a session-local loopback process, not a startup service or LAN listener. The old port-8790 service/data was not restarted or modified. Use synthetic notes only with HTTP/test authentication. See `prototype/sync/README.md` and `docs/STORAGE_OPTIONS.md` for commands and remaining limits.

Final review: repeated the full staging browser suite against the final build successfully. Fresh independent desktop (1280px) and mobile (320px) contexts rendered cleanly; viewport screenshots were inspected at `/tmp/calendar182-staging-review-1280.png` and `/tmp/calendar182-staging-review-320.png`. An injected initial IndexedDB-open failure retained the visible retry message. The retained review service still has no synthetic note writes from these visual checks; protocol scenarios used temporary databases.

## Durable local/computer selection — 2026-11-17

The owner asked to proceed. Implemented Settings selection between This device and Your computer in the isolated staging Calendar. This is a synchronization-mode change within the same account/database, not migration to a cloud provider or account logout. Ordinary Calendar still offers local-only storage; cloud choices remain disabled.

- Added `src/computerStorageContext.ts`; `ComputerWorkspace` owns the selected mode and exposes it to StorageSettings and App text. The App remains mounted during changes so unsaved drafts survive.
- `src/notes.ts` stores selection in account-specific IndexedDB metadata under `sync-enabled`, separately from the service epoch/cursor. Selection loads before sync starts. Default is enabled for existing staging accounts.
- Selecting This device waits until no sync is in flight, commits the preference and stops future note uploads/downloads, timers, save/focus/reconnection triggers and manual Sync now. Existing notes, history, pending operations and computer copies remain untouched. Authentication/session requests can still occur on page opening. Selecting Your computer commits the preference and resumes queued edits using existing IDs/cursor.
- The Automatic sync checkbox remains a separate scheduling control: unchecked still permits Sync now, while local-only selection disables both. Fixed its effect scheduling so unchecking does not start an extra run after earlier manual syncs. Controls retain their previous mode if preference persistence fails.
- Lint, typecheck, all 15 application tests, normal/staging builds and whitespace checks passed. Expanded staging storage test covers selection metadata without clearing pending records. The full two-client Calendar suite passed again, including unsaved draft retention across selection, paused save/reload/offline/reconnect with zero note API requests, peer remaining unchanged while paused, successful pending upload on resume and enabled selection surviving reload. Existing large-chunk warning remains. Python service code did not change in this step.
- Review remains `http://127.0.0.1:8791/calendar/` (service was confirmed listening); reload the page to load rebuilt assets. Private test credentials remain at `prototype/sync/.data/calendar-stage/test-credentials.json`. No retained service data was changed by automated scenarios, which used temporary data. No public deployment or cloud connection was made.

Next: physical phone/computer acceptance of these controls, then improve production account/session recovery, offline app-shell support and multi-tab consistency. Provider migration and cloud connector selection remain separate unfinished work. One tab per browser profile and synthetic notes only still apply.

## Physical Calendar test preparation — 2026-11-17

Owner asked to proceed and confirmed Chrome on the Xiaomi 13. Prepared physical-device acceptance, but no phone result has been reported for the integrated Calendar build yet. Checklist/results: `docs/COMPUTER_SYNC_ACCEPTANCE.md` (all physical results pending).

Confirmed computer Wi-Fi IP `192.168.68.58`. Restarted only the port-8791 staging service with `--host 0.0.0.0 --allow-host 192.168.68.58 --port 8791 --data-dir prototype/sync/.data/calendar-stage --calendar-dist prototype/sync/calendar-dist`. The existing staging data directory and credentials were preserved; port 8790 was untouched. LAN and loopback Calendar URLs returned HTTP 200. Service is a session-local process, not installed autostart.

Use `http://192.168.68.58:8791/calendar/` on both the computer and phone, account-a with its private staging token. Different origin from loopback/public Calendar means separate browser storage; do not call missing loopback notes data loss. Use fake notes, one tab per profile, same home network and an awake computer. Next user-facing step: open/login on both devices, save a synthetic computer note on 2026-11-17 and confirm it reaches the phone. Then run the remaining checklist incrementally. Record actual owner observations; never mark physical acceptance complete from automated checks or an HTTP 200 alone.

## iPad Chrome reachability — 2026-11-17

Owner reported port 8790 was unreachable on iPad Chrome. Inspection found no listener on 8790 and a LAN listener on 8791. Computer Wi-Fi remained `192.168.68.58`; current Calendar returned HTTP 200 at both loopback and LAN URLs. After using `http://192.168.68.58:8791/calendar/`, the owner confirmed "It works." Record as iPad Chrome page reachability only; sign-in, note sync, pause/resume and Xiaomi checks remain pending. Next: sign in as account-a on both devices, save a synthetic note on the computer and confirm it appears on iPad.

## Computer-to-iPad sync observation — 2026-11-17

After the account-a computer/iPad sign-in and computer-save instructions ("Computer test 1", 2026-11-17), the owner reported "It works as expected." Computer-to-iPad saved-note synchronization is therefore owner-reported successful for the integrated Calendar on port 8791, using iPad Chrome. Reverse iPad-to-computer edits, pause/resume, draft/recovery and Xiaomi acceptance remain pending. Next instruction: edit/save the same date on iPad, then verify it appears on the computer. Updates since commit bd6b737 are local documentation changes unless separately committed.

## Bidirectional iPad sync observation — 2026-11-17

Owner confirmed "It works as expected" after editing/saving "iPad test 2" for 2026-11-17 on iPad and checking the computer. Combined with the preceding report, integrated Calendar computer↔iPad Chrome saved-note synchronization is owner-reported successful. Do not mark all physical acceptance complete. Next: on iPad choose Settings → This device, save "iPad paused test 3", verify the computer stays at "iPad test 2"; then test paused reload and resume incrementally.

## iPad pause observation — 2026-11-17

Owner reported that after the instructed iPad local-mode save and a 20-second wait, the computer stayed unchanged. Paused non-propagation is owner-reported successful; exact iPad saved text and disabled control were not separately reconfirmed. Next: reload iPad while connected, confirm Settings still selects This device and 2026-11-17 still shows "iPad paused test 3", with the computer unchanged. Resume is not tested yet.

## iPad paused reload observation — 2026-11-17

Owner confirmed that reloading iPad Calendar retained This device selection and the unchanged November 17 note; computer remained unchanged. Online reload persistence and continued non-propagation while paused are owner-reported successful. Next: iPad Settings → Your computer, then verify the saved paused note reaches the computer within approximately 20 seconds. Resume and remaining physical scenarios are still pending.

## iPad resume observation — 2026-11-17

Owner reported that after selecting Your computer on iPad, the computer quickly showed the updated iPad text. Physical local/computer mode acceptance now covers bidirectional computer↔iPad Chrome saved edits, pausing with no propagation, online reload retaining selection/note and successful pending upload on resume. This does not establish all remaining scenarios or Xiaomi acceptance. Next: test an unsaved draft surviving Settings/local-computer selection, followed by explicit Save and convergence. Documentation changes since bd6b737 remain uncommitted unless subsequently saved by the owner.

## iPad draft preservation observation — 2026-11-17

Owner answered yes to the draft-preservation check after switching This device → Your computer: iPad unsaved text remained and computer saved text was unchanged. Storage selection therefore did not implicitly save/upload the draft. Next: explicitly Save note on iPad (Your computer selected) and verify the computer receives "Unsaved draft test". Physical delete/recovery and offline save/reconnect remain pending.

## iPad explicit draft save observation — 2026-11-17

Owner confirmed "Unsaved draft test" appeared instantly on the computer after explicitly saving on iPad. Draft retention, no implicit upload during mode selection, and subsequent explicit-save convergence are owner-reported successful. Next: delete the synthetic November 17 note on iPad and confirm computer blanking; then separately recover via Note history → Use this version → Save note. Offline save/reconnect remains pending.

## iPad deletion observation — 2026-11-17

Owner initially erased editor contents and saw Save note disabled; explained that deleting a saved record requires Delete note and confirmation. In response to that instruction and computer-blanking check, owner reported "The computer changes quickly." Record as owner-reported deletion propagation, not completed history recovery. Next: on iPad open November 17 Note history, select "Unsaved draft test", Use this version, then Save note; confirm the computer receives the restored text.

## iPad recovery observation — 2026-11-17

Owner confirmed expected behavior after restoring "Unsaved draft test" through Note history → Use this version → Save note and checking the computer. Physical deletion/recovery with synchronized restoration is owner-reported successful. Next: with Your computer selected and the page already open, disconnect iPad Wi-Fi (ensure no alternate connection), save a synthetic offline edit, verify computer unchanged, then reconnect and confirm convergence. Do not reload offline: the app shell is not yet available offline.

## Guided iPad sequence complete — 2026-11-17

Owner reported "It works as expected" for offline save/reconnect: with the page open and Your computer selected, save "Offline iPad test" while disconnected, confirm computer unchanged, then reconnect and confirm computer receives it. The guided physical computer/iPad Chrome sequence is now complete by owner report. Consolidated checklist covers bidirectional edits, local-mode pause, paused online reload, resumption, unsaved draft retention/no implicit save, explicit Save propagation, deletion/recovery and offline save/reconnect. Do not generalize to production readiness, Xiaomi or offline app-shell reload. Precise untested details are in `docs/COMPUTER_SYNC_ACCEPTANCE.md`.

Implementation commit `bd6b737` is on `sync-prototype` and tracks `origin/sync-prototype`. Physical-test documentation accumulated after that commit and is not yet committed/pushed. No implementation tests were rerun for these documentation-only observations.

## Physical-test documentation repository update — 2026-11-17

Owner authorized proceeding after the guided iPad sequence. This documentation-only update preserves the acceptance checklist, validation evidence and current handoff on sync-prototype. Implementation remains bd6b737; no code, credentials, test databases, main-branch files or public deployment were changed. Earlier entries describing uncommitted observations are historical. No application test rerun is needed for these documentation-only changes; whitespace and staged-file checks are the relevant verification.

## In-page session recovery — 2026-11-17

After discussing main/public deployment, the owner explicitly chose "Continue developing synchronization." Remain on sync-prototype; do not merge or deploy main. Implemented same-account reconnection for the isolated Calendar without reloading/unmounting App, preserving unsaved drafts and the durable local outbox.

- `ComputerApiError` carries HTTP status; 401 stops sync scheduling/retries and shows Reconnect same account above Calendar. An incorrect token clears the input and displays an error. Tokens remain transient form state.
- Reauthentication posts only the current account, then verifies both account and service epoch. It cannot switch accounts or silently bind an old outbox to a replacement service. Changing service identity retains pending data and instructs backup/investigation.
- Successful reconnection resumes saved edits if computer mode is enabled. Selecting local-only while authentication is missing, then reconnecting, remains paused until explicitly enabled. App stays mounted; no draft is implicitly saved.
- Unit guard covers changed account/epoch. All 16 application tests, lint, typecheck and normal/staging builds passed; existing large-chunk warning persists. Ordinary build asset hash remained unchanged from before this step. Python service code/tests were not changed or rerun.
- Expanded `prototype/sync/calendar-clients.cjs` passed the complete existing suite plus session recovery. It simulated missing authentication by clearing one test browser's cookies: queued saved edit + unsaved draft retained; focus/reconnection events caused no authenticated note retries; other-account token rejected/cleared; correct token uploaded the saved edit without uploading/replacing the draft; explicit draft save synchronized; cookie-account mismatch stayed isolated; reconnecting in local-only mode remained paused until explicitly enabled. Separate unit guards reject account/epoch changes. These are automated browser checks, not new physical-device acceptance or production authentication.
- Inspected desktop reconnect/error screenshot `/tmp/calendar182-reconnect.png`; form and error remained readable. The retained LAN staging service continues serving rebuilt assets; reload only after preserving any current unsaved draft. No service restart or retained test-note writes were needed.

Changes are local/uncommitted after ba1cc79. Next review the recovery UX on iPad without repeating completed basic sync acceptance, then save the implementation on sync-prototype. Full-page reload while unauthenticated, offline app-shell loading, production accounts, logout/account migration and general multi-tab consistency remain unfinished.

## Session-recovery repository update — 2026-11-17

Owner authorized proceeding after the completed session-recovery implementation/tests. Preserve the eight reviewed implementation, test and documentation files on sync-prototype with commit subject `feat: recover computer sync sessions without losing drafts`. The preceding local/uncommitted descriptions refer to the development checkpoint before this repository update. No main merge, public deployment, server credential/data change or new physical-device acceptance is part of this update. Next review the recovery form on iPad; existing basic sync acceptance need not be repeated.

## Physical reconnect check in progress — 2026-11-17

Following commit 224d8fc, owner asked to test reconnection on iPad. Instructed save/reload, Your computer + automatic sync, then type "Reconnect draft test" on November 17 without saving. Owner replied Ready. Expired five active account-a sessions only in `prototype/sync/.data/calendar-stage/sync.sqlite3` by setting expires=0; accepted-operation count was unchanged. The old experiment/production notes were not touched. Both staging devices using that account may now require reconnection.

Await owner confirmation that iPad displays the reconnect form while retaining the unsaved draft. Do not reload the iPad or claim physical recovery has passed. Then reconnect the same account with its private token, check draft retained and no implicit draft upload; explicit Save can follow. This controlled expiration is a test action, not data deletion.

## iPad expired-session draft observation — 2026-11-17

After controlled account-a staging session expiration, owner confirmed seeing Reconnect same account. Asked to inspect the note without reloading, owner reported its text was unchanged. Record as owner-reported reconnect-form appearance and preservation of the prepared unsaved draft after real session expiry. Actual reauthentication and post-reconnect draft preservation remain pending. Next: enter the private account-a token on iPad, reconnect without reloading/saving, confirm form disappears and note remains. Computer account-a session was also expired and may need reconnection before any cross-device verification.

## iPad same-account reconnection observation — 2026-11-17

Owner confirmed that entering the private account-a test token and tapping Reconnect same account made the form disappear while the note contents remained unchanged. Owner-reported physical expiry/reconnect now covers form appearance and unsaved-draft retention before and after reauthentication without reload. Do not claim post-reconnect explicit Save convergence yet. The computer's account-a session was also expired; next reconnect it, confirm its saved text still excludes the unsaved iPad draft, then explicitly Save note on iPad and confirm propagation.

## Physical reconnect sequence complete — 2026-11-17

After computer reauthentication the owner confirmed its saved text was unchanged, excluding the unsaved iPad draft. Following the explicit Save note instruction on iPad, owner reported expected propagation of "Reconnect draft test" to the computer. The guided real-expiry recovery sequence for 224d8fc is complete by owner report: form appearance, draft retained before/after iPad reconnection without reload, no implicit draft upload after computer reconnection, then explicit-save convergence.

No implementation changes or test reruns were needed; only HANDOFF, COMPUTER_SYNC_ACCEPTANCE and VALIDATION documentation changed. These updates remain uncommitted after 224d8fc. Next save these results on sync-prototype, then develop offline app-shell support or multi-tab consistency. Main/public deployment and cloud-provider selection remain unchanged. Physical wrong-token/local-only reauthentication tests, full-page unauthenticated reload recovery and Xiaomi checks are not established by this sequence.

## Recovery test documentation repository update — 2026-11-17

Owner authorized saving the completed physical session-recovery results on sync-prototype. This documentation-only update includes HANDOFF, COMPUTER_SYNC_ACCEPTANCE and VALIDATION; implementation remains 224d8fc. Earlier uncommitted references describe the test-recording checkpoint. No application code, credentials, database contents, main branch or deployment changes are part of this repository update. Whitespace/staged-file review is sufficient; no implementation tests were rerun.

## Offline app loading and local HTTPS — 2026-11-17

Owner authorized offline app-shell work. Implemented it only for the isolated staging build; main/public build remains unchanged. Source changes are currently uncommitted after 716a6c9.

- Vite post-build plugin emits a content-versioned `offline-worker.js` only with VITE_COMPUTER_SYNC=1. `tools/offline-worker.js` precaches the shell/generated assets/favicon/license, never API data or credentials. Versions wait for all old tabs to close; no skipWaiting/forced reload. Failed installs discard their incomplete cache, and activation cleans only this app's obsolete shell caches without touching IndexedDB.
- `src/OfflineStatus.tsx` shows ready/update status on secure origins and honestly explains HTTP LAN cannot reopen offline. Update instructions require saving drafts, closing Calendar tabs, then reopening; unsaved drafts are still not persisted across intentional close/reload.
- `src/rememberedComputer.ts` stores only validated last-confirmed account/service labels in `calendar182.computer-device.v1`, never tokens. Failed/expired startup can open account-local saved notes without server authentication; same-account/epoch verification is mandatory before uploading pending edits. Network return/focus or Check computer connection restores a valid session, otherwise the reconnect form is available. Local-only mode stays paused. First use still needs a connected sign-in.
- Extended Python server to allow the worker and optional local HTTPS. Correct scheme is required for Origin; HTTPS uses a distinct Secure/HttpOnly/SameSite cookie so the old HTTP cookie remains independent. Public certificate/profile routes serve only parsed certificate bytes, not key files.
- Added `prepare_local_https.py`: local 365-day CA + 90-day server cert (SANs current LAN IP, 127.0.0.1, localhost), owner-only keys under ignored `.data/local-https`, and a one-certificate iPad profile with no MDM/VPN payloads. Existing keys are preserved. No system/browser/device trust setting was changed. Certificate/profile/key paths are ignored by Git.
- Prepared CA fingerprint and user trust/removal instructions are in `docs/OFFLINE_LOADING.md`. Installing/trusting it on iPad is an explicit user step. Asked asynchronously whether the user wants iPad HTTPS guidance or localhost-only testing; do not infer trust approval from silence.
- Retained services now run HTTP `http://192.168.68.58:8791/calendar/` and HTTPS `https://192.168.68.58:8792/calendar/`, sharing the existing staging server database/account tokens. Public profile `http://192.168.68.58:8791/calendar/local-ca.mobileconfig`; raw certificate `/calendar/local-ca.cer`. Both endpoints were refreshed with final server code. HTTPS verified using explicit CA with normal certificate/hostname verification; profile HTTP 200 and payload checked against prepared certificate. No insecure browser flags used. These remain session-local LAN processes, not autostart/public hosting.
- HTTPS is a separate browser origin: HTTP local notes/drafts/outbox are not moved or cleared; accepted synthetic server records download after HTTPS sign-in. Do not reload HTTP while an unsaved draft is present. iPad Chrome needs trusted HTTPS before service workers; the old HTTP address cannot prove offline reload.
- All 17 unit tests, lint/typecheck, ordinary/staging builds passed. Normal build still has the same JS asset as before this task and does not emit/register the offline worker. Existing large-chunk warning remains. All 10 Python tests passed, including inherited protocol/auth/asset checks over TLS, trusted/untrusted certificate behavior, Secure cookie, Origin enforcement, and public certificate/profile payload checks.
- New `prototype/sync/offline-clients.cjs` passed in isolated real Chrome workers/temp service data: offline reload/edit/reload/reconnect, no API in Cache Storage, saved local access after expired-auth reload, failed cache-install rollback, waiting update with two tabs + draft, saved note retained across activation, and updated shell reopening offline. Existing full sync/session-recovery suite passed after adapting its specific sync-panel selector for the extra banner. Screenshot `/tmp/calendar182-offline.png` inspected. These are automated loopback results, not physical iPad offline acceptance.

Next: if user elects to trust the prepared certificate, guide profile install and full-trust setting using Apple instructions, then first HTTPS login/cache-ready and incremental iPad offline tests. Otherwise keep secure-loopback testing and document physical limitation. Do not install device/system root trust automatically. Full PWA/home-screen installation, general multi-tab consistency, production auth and cloud migration remain unfinished.

## Offline checkpoint and next scope — 2026-11-17

User answered "No idea" to certificate-trust guidance. Recommended deferring installation and keeping existing HTTP sync; user then authorized "Please proceed" with saving offline work and developing multiple-tab consistency. No certificate trust approval is present. Preserve tested offline/optional-HTTPS implementation on sync-prototype; no main merge/public deploy. The next step was implementing account/database-scoped cross-tab refresh, draft preservation and sync/mode coordination; this is now covered by the multiple-tab update below. Do not claim existing independent-browser tests establish multiple-tab behavior.

## Multiple-tab implementation — 2026-11-17

Owner authorized saving offline work and continuing with multiple-tab consistency. Offline checkpoint ed5610b was pushed first (19 source/test/doc files; no certificates, keys or data). Multiple-tab changes are preserved as a separate tested implementation checkpoint on sync-prototype. Main/public deployment is unchanged.

- `src/storageSignals.ts`: account/database-scoped post-commit hints via BroadcastChannel + deduplicated storage events, with focus refresh and visible five-second polling if BroadcastChannel is absent. Signals carry no note text or tokens, and IDs/timestamps do not determine note order.
- Notes, delete/import, remote pages and mode changes publish only after transaction completion. useNotes rereads saved data while retaining drafts; App shows a peer-change notice for a dirty draft. NoteHistory refreshes while preserving selected versions. Ordinary local Calendar gets this tab refresh too, with the same database name.
- `computerLock.ts` scopes Web Locks to the database; both sync and mode writes use it. No-lock origins use server deduplication, exact acknowledgements, per-request stored-mode checks and transactional cursors. Already-sent requests can finish after pause; new requests check the shared preference. Stale completed pages are ignored rather than rolling back the cursor/tombstone; sync resumes from the latest committed cursor.
- All tabs for the same account/browser/origin refresh their local/computer selection, saved data and history. New tabs read the selection. Reconnection emits a non-secret same-account hint; peers verify their cookie/epoch before resuming and preserve drafts. Different-account tabs cannot upload through another account's cookie. No permanent leader or new backend protocol is required.
- `prototype/sync/multiple-tabs.cjs` passed in real shared-profile tabs + independent peer, with BroadcastChannel/Web Locks and with those APIs deliberately absent: saves/history/draft protection, deletion, concurrent writes/sync without duplicate accepted operations, peer-download fan-out, shared pause/resume/new tab, uploader close after commit before ack with later competing remote write, cross-tab session recovery, and account isolation. These are automated browser results, not physical-device acceptance.
- Lint/typecheck, all 17 application tests, ordinary/staging builds and diff check passed. Unit coverage now includes stale page vs newer tombstone/cursor. Independent-device sync/session suite, offline/update suite and ordinary navigation/notes/import/history browser suites passed. Python service code did not change and was not retested in this step. Large-bundle warning remains.
- HTTP staging serves rebuilt assets without a restart; save current drafts before reloading old tabs. Cached secure-origin builds use the existing waiting-update instructions. Current docs: docs/MULTIPLE_TABS.md, STORAGE_OPTIONS, VALIDATION and prototype/sync/README.md. The standalone editor still has its old one-tab limitation.

Next: preserve multiple-tab implementation on sync-prototype and optionally guide a simple same-browser two-tab acceptance check, without repeating basic independent-device tests or asking again to install iPad certificates. Physical iPad offline/HTTPS remains deferred. Production accounts, history/outbox retention, home-screen installation and provider migration remain unfinished.

## Multiple-tab repository checkpoint — 2026-11-17

After all relevant checks passed, preserve the completed tab implementation/tests/docs with commit subject `feat: keep Calendar tabs consistent without losing drafts`. Offline prerequisite ed5610b is already pushed. This checkpoint includes only application/test/documentation changes; no generated keys, certificates or test data. Main/public deployment and device trust settings remain unchanged. Earlier local/uncommitted references describe the development checkpoint. Next optional physical check: save/reopen two same-account tabs in the existing HTTP Calendar, verify saved-note fan-out, draft preservation and shared local/computer selection.

## Manual shared-tab acceptance started — 2026-11-17

Owner authorized proceeding after b5a7dee was pushed. Confirmed HTTP staging listener on port 8791 and clean working tree, then instructed two same-profile computer Chrome tabs, account-a, November 17, save "Shared tab test 1" in Tab 1. Owner reported four tabs showed that text without reload or Sync now. Record as successful owner-reported four-tab saved-note fan-out; device/browser identity was not restated in the response. Next: leave an unsaved draft in Tab 2, save different text in Tab 1 and verify draft retained only in Tab 2 while other tabs receive the saved text. Do not claim all manual multi-tab acceptance complete. Certificate setup remains deferred.

## Manual four-tab draft observation — 2026-11-17

Owner confirmed expected behavior for the prepared Tab 2 unsaved draft vs Tab 1 saved change: Tab 2 kept "Private draft in Tab 2", while the other three tabs showed "Shared tab test 2". This establishes owner-reported draft preservation without implicit save during peer updates. Next: explicitly Save note in Tab 2 and verify all four tabs converge to that text; then test shared local/computer selection. Manual results remain documentation-only changes after b5a7dee.

## Manual four-tab explicit-save observation — 2026-11-17

Owner confirmed expected four-tab convergence after explicitly saving "Private draft in Tab 2". Manual shared-tab checks now cover saved-note fan-out, unsaved draft preservation during peer changes, and explicit-save convergence. Next: select Settings → This device in one tab and confirm all four tabs reflect local-only mode with Sync now disabled. Then resume via another tab. Certificate trust remains deferred.

## Manual shared-pause observation — 2026-11-17

Owner confirmed selecting This device in Tab 1 updated all four tabs and disabled Sync now in each. Next: while still paused, save a synthetic note in one tab and check it appears across local tabs but not on the independent iPad/browser; then select Your computer in a different tab and verify all tabs resume and the independent device receives the pending edit. No new device trust is needed.

## Manual paused-local-sharing observation — 2026-11-17

Owner confirmed "Four tabs paused test" saved in Tab 1 appeared across the four local tabs while the independent iPad remained unchanged, under the instructed computer-sync-enabled iPad condition. Shared local data and paused outbound propagation are owner-reported successful. Next: in Tab 2 select Your computer, confirm all four tabs reflect it with Sync now enabled once idle, and verify the iPad receives the saved paused text.

## Four-tab resume/iPad delivery investigation — 2026-11-17

Owner reported iPad did not show the paused-test text after the resume instruction. Read-only diagnostics initially showed no marker accepted and current November 17 revision 18; subsequent checks showed marker accepted and current at revision 20, not deleted. No service restart, forced sync, note mutation or code change was made. The delay/intervening user actions are unknown. Source upload has now reached the server; iPad receipt is pending. Async question asks all-four selection and exact Tab 2 sync status. Latest instruction: keep iPad Calendar visible up to 20 seconds, then tap Sync now if absent and report its status, without reloading or clearing its note. Do not assume a client bug or mark physical resume complete yet.

## Four-tab/iPad final observation — 2026-11-17

Owner reported that after saving the text in Tab 2, all four tabs and iPad showed the same text. Answered yes to the async all-four Your computer selection question; exact status was not provided. Post-resume explicit-save convergence is owner-reported successful. No implementation change was required or made. Do not label the earlier resume-only delay as fixed or fully explained: the extra Save prevents an isolated conclusion about automatic upload of the original paused operation. Automated resume coverage remains separate.

Manual multiple-tab checks now cover four-tab saved refresh, draft privacy during peer writes, explicit-save convergence, shared local-only settings/disabled controls, local sharing with no iPad propagation while paused, shared resume selection and final four-tab/iPad convergence after Save. Results in HANDOFF and MULTIPLE_TABS remain local/uncommitted after b5a7dee. Next preserve these observations; optionally isolate resume-only behavior later if needed, without treating it as an established code defect.

## Manual tab-record checkpoint and controlled resume scope — 2026-11-17

Owner authorized the proposed next steps: preserve the manual four-tab records, then isolate resume-only delivery before moving on to backup/recovery. This documentation checkpoint includes HANDOFF, MULTIPLE_TABS and VALIDATION only, on sync-prototype. Earlier uncommitted/pending observations are historical. No code, credentials, data, main branch or deployment change is part of the checkpoint.

Next controlled test, not yet performed: in computer Tab 1 select This device; on November 17 replace the test note with "Resume-only check 1" and explicitly Save. Require confirmation of the Saved on this device status and local-tab visibility before resuming. Then select Your computer from Tab 2 with automatic sync enabled on the receiving iPad; do not Save again, reload or press Sync now during the observation. Inspect server acceptance read-only to distinguish upload from download if needed. Keep iPad visible and confirm exact text. Do not mark this isolated scenario passed before observing it.

## Resume-only controlled check awaiting iPad view verification — 2026-11-17

Manual records were pushed as bdeaf78, then instructed Tab 1 This device + explicit saved "Resume-only check 1" on November 17 before any resume. Owner reported all four tabs and iPad showed it. Owner separately confirmed computer Tab 1 still selects This device. Read-only checks show no marker accepted anywhere in staging changes (also compared without spacing/punctuation); latest server revision 21, integrity ok. No pause-bypass defect is established: source/server evidence is consistent with pause, while iPad display report needs verification. Next ask for the iPad page address and exact November 17 note text without reloading/editing. Keep sync paused and retain drafts. The controlled resume test remains pending; no code or data mutation was made.

## Controlled pause setup confirmed by corrected observation — 2026-11-17

Owner clarified the iPad did not change and the prior report was a misreading. This resolves the initial paused-save discrepancy without a code/data change. Tab 1 is This device, saved marker is "Resume-only check 1", local save status was reported, local tabs show the edit, and server had no matching marker. Next: select Your computer in computer Tab 2, leave the iPad visible with its computer/automatic sync enabled, and observe up to 20 seconds without saving again, reloading or Sync now. Confirm exact iPad note text. Automatic resume delivery remains pending.

## Controlled resume-only result complete — 2026-11-18

Owner replied "Yes, it shows the same" after the explicit instruction to resume from computer Tab 2 and observe the iPad for "Resume-only check 1" without another Save, reload or Sync now. Record as successful owner-reported automatic pending-edit delivery on resume. The earlier paused iPad-change report was a misreading corrected by the owner; no pause bypass or code defect was established and no code fix was made. The first uncontrolled delay remains unexplained, but the new controlled scenario passed.

Guided manual four-tab acceptance now covers saved-note refresh, private draft protection, explicit-save convergence, shared pause settings/disabled controls, saved local sharing with iPad unchanged while paused, and resume-only iPad delivery. New observations are uncommitted documentation changes after bdeaf78. Next preserve these records on sync-prototype, then develop automatic server-database backups and a tested restore path as previously recommended. Do not repeat the completed resume test, merge main, or revisit deferred iPad certificate trust by default.

## Work resumed — 2026-11-19

Owner authorized continuing: preserve the completed controlled resume observations on sync-prototype, then implement automatic SQLite snapshots and non-destructive restore drills. Do not overwrite the live service/database during recovery testing. Main/public deployment and deferred iPad trust remain unchanged.

## Automatic database snapshots and safe restore — 2026-11-19

Owner asked to continue. Resume-test docs were first committed/pushed as ed0dd2c. Implemented `prototype/sync/backups.py`, `test_backups.py`, service scheduling and BACKUP_RECOVERY.md. No frontend code/schema or main/public deployment changed.

- CLI service defaults to snapshots about hourly (3600s), up to 168 retained; worker checks on startup and at most minute intervals. Flags --backup-interval / --backup-keep; interval 0 disables. Factory tests opt in explicitly. Session-local service must be running/awake; no OS startup scheduler installed.
- SQLite online backup API, verified integrity/current-vs-accepted-history, cleared snapshot sessions, owner-only files/directories, fsync+atomic rename before pruning strictly generated files. Process flock+recent-snapshot checks coordinate HTTP/HTTPS. Failed snapshots retain older files and retry without breaking saves. Same-disk only; independent destination and richer monitoring remain future work.
- Restore refuses any existing destination and never replaces live data. Verified copy gets a new service epoch and no sessions; preserved immutable IDs/revisions, history and tombstones retain original retry acknowledgements. Credentials/keys are not included. Real cutover/client reconciliation remains manual; retain/export original client outboxes and drafts rather than clearing them to bypass identity mismatch.
- All 16 Python tests (six backup tests + ten service tests) passed. Backup tests reran after final cadence adjustment. Shared-tab suite passed with automatic startup snapshots in both secure-API and no-lock/no-BroadcastChannel branches. Lint/diff checks passed. No frontend tests/builds rerun because client code was unchanged.
- Actual retained-data snapshot: `.data/calendar-stage/backups/calendar182-20261119T153619671190Z-29a6a8bd.sqlite3`; restore drill: `.data/restore-drill-20261119-dffa01e5`. Verified 25 operations/one current record, rotated restore epoch, empty restored sessions; live epoch/operation/session counts unchanged. Ignored evidence: `.data/calendar-stage/last-backup-drill.json`. No live restore was performed.
- Restarted both HTTP 8791 and optional HTTPS 8792 with the same staging data, certificate paths and default backup scheduling; both returned HTTP 200 (HTTPS validated using explicit CA). Post-restart epoch matches snapshot and operation counts remain 25. No sign-ins were deliberately expired, and no certificate trust was changed. Backups/drill data are ignored and not served.

Current docs: docs/BACKUP_RECOVERY.md and prototype/sync/README.md. Preserve this tested checkpoint on sync-prototype. Next choose an independent backup destination if desired, and improve backup monitoring/client reconciliation before production use. iPad certificate setup stays deferred; do not merge main or repeat completed manual tests.

## Destination-copy preparation — 2026-11-19

Owner asked to proceed with off-computer backup copies. Read-only inspection found a local OneDrive folder but no mounted external drive (do not use /Volumes/.timemachine). Asked asynchronously which root to use: existing OneDrive, external drive, or a supplied path. No answer/destination is present yet. Do not select a provider or copy readable note snapshots outside the project without that choice.

Implemented optional verified bundle export in `backup_copies.py`, CLI copy/verify-copy and bundle-aware restore, plus --backup-copy-root for optional periodic latest-snapshot copying. It is disabled by default. Existing roots only; target subfolder Calendar182Backups, per-snapshot database + SHA-256/count manifest, verified temp copy then publish, idempotent identical copies, no overwrite of conflicting copies, no automatic external pruning. Missing/unavailable roots leave local backups running and retry later. Local filesystem verification is not proof of cloud upload or off-computer recoverability.

Five new copy tests and the six existing backup tests passed using synthetic notes/temp folders. All 21 Python service/backup/copy tests and lint/diff checks passed; no frontend code changed. Current work remains local/uncommitted after 9b868e4. Docs: BACKUP_COPIES.md and BACKUP_RECOVERY.md. No actual OneDrive/external copy or configuration was made. Next obtain destination choice, verify specific root and request needed filesystem permission only for the concrete selected copy, then checksum and restore a retained-data snapshot from it into a new ignored drill directory. No main/deployment/trust changes.

Destination-copy implementation is preserved as a tested, disabled-by-default checkpoint with commit subject `feat: prepare verified copies to a selected backup folder`. No provider/path choice or real external copy is implied by that checkpoint. Await the pending destination question.

## iCloud Drive selected and enabled — 2026-11-19

Owner indicated they often use iCloud Drive. Used its existing root `~/Library/Mobile Documents/com~apple~CloudDocs`, dedicated Calendar182Backups subfolder, with concrete external-folder copy approved through the filesystem tool. Do not use OneDrive; no new cloud account/backend was selected.

- Created fresh verified local snapshot `calendar182-20261119T161642588269Z-e25adc78.sqlite3` with 25 operations/one current record, copied to the iCloud folder as a checksum/database-verified bundle.
- Restored that bundle into ignored `.data/icloud-restore-drill-20261119-7efbc388`: counts match, epoch rotated, sessions empty; live epoch/operation/session counts unchanged. No live restore or browser-data clearing.
- Targeted Foundation URLResourceValues reads reported BOTH manifest.json and snapshot.sqlite3: isICloud true, uploaded true, uploading false, no upload error/conflict. This confirms macOS-reported upload, not independent device download/restore. No unrelated cloud documents inspected. Temporary metadata helper `/tmp/calendar-icloud-status.swift`; official Apple API linked in BACKUP_COPIES.md.
- Restarted retained HTTP 8791 and optional HTTPS 8792 using their same options plus `--backup-copy-root '/Users/ruixingshi/Library/Mobile Documents/com~apple~CloudDocs'`. Both returned 200, HTTPS using explicit CA validation. Shared copy lock prevents duplicate workers; periodic latest-copy retries are enabled. No device trust settings changed.
- Ignored selection/evidence: `.data/calendar-stage/backup-copy-config.json`, including uploaded confirmation source and independent_device_restore_verified=false. This record is not auto-loaded by the server; manual restart commands must include --backup-copy-root. No OS autostart installed. Destination copies are not automatically pruned; local snapshot retention remains 168.

Docs updated: BACKUP_COPIES, BACKUP_RECOVERY, VALIDATION and HANDOFF. No implementation source changed, so no test rerun; local copy/restore and actual service availability are the relevant checks. Preserve these setup records on sync-prototype. Next optional check: user opens iPad Files → iCloud Drive → Calendar182Backups and checks bundle/manifest availability. Do not overstate remote restore readiness or revisit deferred certificate setup. Main/public Calendar remains unchanged; computer-hosted sync still handles live synchronization independently of iCloud backups.

## iPad iCloud folder observation — 2026-11-19

Setup docs were committed/pushed as 4529d54; working tree was clean before this observation. Owner confirmed Calendar182Backups is visible in iPad Files/iCloud Drive ("See it"). Record folder visibility, not independent database download/restore. Next ask to open the bundle ending e25adc78 and manifest.json, checking operations 25 / records 1. Ignored backup-copy-config.json now includes ipad_folder_seen=true; independent_device_restore_verified remains false.

## iPad iCloud manifest read verified — 2026-11-19

Owner supplied manifest JSON from the selected iPad bundle: expected format, operations 25, records 1, SHA-256 5469c09d5fe92314c8932b55db26a55bf2c6ef2c1a8f7bf7f24fe91e779c6541. Mac re-verification of the copied database matched exactly and counts validated. This establishes independent-device manifest readability, not an independent database download/restore. Local evidence now records ipad_manifest_read=true and matching checksum; independent_device_restore_verified remains false.

Folder + manifest observations are uncommitted docs after 4529d54. Next preserve verification records; the iCloud copy setup, checksum/local restore drill, OS upload status and iPad manifest access have all been checked. Do not require SQLite tools on iPad or claim an iPad restore. Main and deferred device trust remain unchanged.

## iCloud verification repository checkpoint — 2026-11-19

Owner authorized preserving the iPad folder/manifest verification. This documentation-only update records the checksum/count match and accurately separates local restore, OS-reported upload and iPad manifest access. No snapshots, configuration, keys, credentials or note contents are staged. Earlier uncommitted references describe the observation checkpoint. Main/public deployment remains unchanged.

## Owner-tested UI checkpoint — 2026-11-25

Owner reports testing mode works well with no obvious problems, and accepted the compact Week/read-only full-note layout. Changes include Health Calendar import help; Month/Week two-tap date navigation; selected-date week navigation; Today selection; removal of note dots; and full saved notes in read-only Month/Week details with editing in Day. This is owner-reported everyday acceptance, not production authentication or exhaustive device/recovery certification.

Owner authorized a repository checkpoint, account/security review and isolated backup recovery verification. Scheduled portable exports and automatic pillars/Shensha are explicitly deferred until after publication. Existing hourly service backups remain active. Do not publish or change live authentication as part of this review.

### Checkpoint validation and recovery outcome

On 2026-11-25: 33 TypeScript tests and 73 Python tests passed; Python socket tests required sandbox escalation. Lint, production build and diff whitespace checks passed (existing large-bundle advisory remains). Updated the note browser regression to enter Day before editing; it passed save/reload, draft preservation, injected write failure/retry, export/history and delete/reload at mobile width. Month/Week selection regressions were previously passed after read-only detail changes.

Latest selected-folder snapshot restored separately with exact 81 note-operation / 41 current-record / one settings-operation match; see BACKUP_RECOVERY.md. No live replacement or independent-device download performed. PUBLICATION_SECURITY_REVIEW.md records options and conditional recommendation: Supabase is optional, production synchronized login is still unfinished, and owner account/access scope answers remain pending. Do not infer open registration or Internet exposure. Scheduled exports and automatic pillars/Shensha deferred until after publication.

### December 12 — one-profile Shensha milestone (local only)

Owner approved a dedicated Shensha settings page and starting with one test account rather than twelve. Owner answered that no second GitHub account exists yet. Do not describe the local profile as authenticated or broaden the live allowlist without a specific second identity and review.

Implemented `#shensha-settings`, explicit initialization preview/apply, natal-target-only 命 selections, source-without-hit 运, no-source Off, missing pillars excluded, custom preservation, optional `review=1` admin evidence, display defaults/disabled checkboxes, per-date Day overrides/reset, and `?testProfile=01` separated local storage. Fictional fixture: 癸未、壬戌、丁酉, no hour, independent 甲戌旬. Loading it requires an explicit button; opening/signing in never reruns initialization.

Preview: http://127.0.0.1:8770/?testProfile=01&review=1#shensha-settings, served from `/tmp/calendar182-one-test-preview`. Regular local workspace is not the live owner's cloud account. No source data was imported or migrated. No deployment, provider credentials, registration, or live invitations changed.

45 unit and 7 Worker tests pass, including new authenticated simulated-identity isolation/expiry coverage. New `tests/one-profile-browser.cjs` passed initialization, editor save/reload, isolated notes/settings, display defaults/day overrides/reset, admin visibility and mobile widths. Lint/typecheck/build pass. Existing broad browser scripts now navigate to Shensha settings when editing those settings. See `docs/ONE_TEST_ACCOUNT.md` for review and remaining live second-account acceptance. Health Calendar's 羊刃 N+T count display is not ported in this milestone.

The existing full Shensha browser regression subsequently passed. Its test navigation was updated for the dedicated page; synthetic swipes now include their trailing click, and the note-save assertion uses the current “Saved.” UI message.

### December 13 — local profile acceptance and custom names

Owner reports Test profile 01 works as expected. Subsequent local UI refinements: empty pillar/旬 options show blank; item labels omit “Enable”; target pickers/removal remain editable even while an item is unchecked. Saved unchecked items still produce no calendar encounters.

Custom items now accept optional names (40 characters maximum), retained by settings validation, backups and the shared sync payload. Blank names fall back to 自定义①／②／③. Names render as text in day/month/week results, appear in import/conflict descriptions, and are searchable. No automatic enable occurs when typing a name. Initialization preserves custom names/targets. Local build is refreshed at port 8770. Live frontend/Worker deployment is unchanged; live support requires releasing compatible frontend and shared Worker validation together.

### December 13 — calendar-date pillar display

Owner chose to keep Clean unchanged. Added day-pillar lines to With contents month cells and existing week content columns. Day details show year/month/day together in a labeled Calendar pillars block above the note editor. Uses the calendar date and saved calculation zone (year/month solar-term conventions); does not read natal pillars for the display. New `DatePillars.tsx` and `tests/date-pillars-browser.cjs`. Lint/typecheck/build and browser checks passed; inspected phone Month/Week/Day screenshots. Test fixture 2026-10-22 displays 丙午年、戊戌月、己巳日. Port 8770 preview rebuilt; live deployments unchanged.

December 13 follow-up: owner supplied Health Calendar screenshot and approved year · month · day in each Month With contents and Week date cell. Replaced the compact day-only display with `DatePillarLine`, using each date's context and saved calculation zone. Accessible label identifies year/month/day; the three values wrap on narrow phone cells. Clean and the full Day block are unchanged. Updated date-pillar browser check passed and inspected desktop/phone captures. Local port 8770 build refreshed, no deployment.

### December 14 — accepted local checkpoint

Owner reports checklist sections 1–10 and follow-up fixes complete. Week date details now omit the 神煞 block when no visible encounters remain, including when defaults hide all matches. A settings-page export button is available directly under the editor; existing backup/import page is retained. Final checks: 46 unit tests, seven backend tests, lint/typecheck/build, and isolated one-profile/date-pillars/backup browser scripts passed. Checkpoint records local development only: no push, deployment, live invitation, or personal-data migration. Section 12 (real second identity) and section 13 (publication) remain pending.

### December 16 — invitation-only password accounts (local, not deployed)

Owner chose direct Calendar182 username/password login for testers; GitHub remains the owner's existing method. Added feature-off-by-default auth routes, explicit GitHub owner role for invitation/recovery issuance, additive `001_password_accounts.sql`, random c182 account namespace, salted PBKDF2-SHA256/600k, one-use/expiring codes, per-IP/username limits and credential-version session/recovery revocation. No email provider, open registration, paid plan, live schema or invitations were changed.

New isolated preview uses port 8781, cloud app build `/tmp/calendar182-password-preview`, local SQLite `/tmp/calendar182-password-local/test.sqlite`, and `tools/password_preview.mjs`. Local-only synthetic owner shortcut `/local-test-owner` is in this harness alone, never the deployable Worker. Use fictional data/test-only passwords. Normal profile preview at port 8770 is separate.

47 unit tests and 16 backend tests pass. Password browser test passed invitation UI, real hash/SQLite registration/login, owner separation, note sync, expiry/reconnect, recovery and responsive layout. Bundled Worker password flow passed native 600k hashing in local workerd. Hosted iteration/CPU/free-tier support is still a release gate: never silently reduce work factor or upgrade plans. Before real testers, review migration/backup, owner IDs, isolated hosted destination and China connectivity. Details/checklist in `docs/INVITED_PASSWORD_LOGIN.md` and checklist section 12.

Final December 16 checks: existing GitHub browser regression passed popup/proof exchange, account separation, two-client sync, offline reopening, queued edits, portable restore and expiry recovery. Password browser regression passed again after the route fix. Local preview `/auth/options` confirms password login enabled on port 8781. The GitHub test now expects the current “Saved.” note status. Returning from the dedicated settings page clears its route fragment before a calendar reload.

### Development branch for reading on other computers

Owner wants code/docs accessible from other computers. Prepare and push `dev/invited-login-preview`, carrying the accepted local milestone plus the invitation-login implementation. Existing workflows deploy Pages only on `main`; this development branch does not trigger that deployment. Do not push `main` or apply a live migration as part of this upload. Personal data, credentials, generated archives/PDF and historical drafts are excluded. See `docs/READ_ON_ANOTHER_COMPUTER.md` for GitHub and clone instructions. Latest local-preview server repair reads missing static files before sending headers and handles 404 without crashing; verified missing-file 404 followed by root 200 and enabled auth options.

### December 18 — preserve username capitalization

Owner requests original capitalization for displayed usernames. Registration now stores `display_username` separately from the lowercase unique lookup key. Sign-in and recovery lookup remain case-insensitive; case-only duplicate registration is rejected. New migration `002_username_display.sql` adds a nullable display field; fresh schemas include it. The local harness applies this additive migration automatically on startup, retaining existing data. Legacy accounts adopt preferred spelling only on their first successful password login with a NULL display field; subsequent login casing does not rename them. Reauthentication input is editable, but client still verifies the same opaque account/epoch and updates the displayed session identity without losing drafts. Username rules are shown in the form: 3–32 English letters/digits/underscore/hyphen, start with a letter, no spaces. Existing original capitalization cannot be reconstructed automatically. 17 backend tests and the full password-login browser flow pass, including registered mixed case, lowercase login, duplicates and legacy adoption. Typecheck/lint/build pass. Local port 8781 restarted preserving its database; live service and remote branch are not updated by this change.

December 18 UI follow-ups: Day pillars are now a 13px regular-weight text line directly beneath the lunar date, without the bordered panel. The note-save confirmation is “Saved” without punctuation. Month With contents and Week have independent Expand all 神煞 / Collapse 神煞 toggles. Expanded previews show every enabled matching item, still respecting default 命／运 filters; Clean remains unchanged. Expansion preferences persist per storage workspace and per view, including navigation through Settings. Typecheck/lint and both local builds pass. New `tests/shensha-expand-browser.cjs` passed expanded counts/names, disabled items, phone visibility/no overflow, collapse, Clean and filter preservation. These follow-ups remain local pending commit/push.

December 18 reset controls: Four-pillar check has Reset inputs (clears all birth fields and 旬, drops initialization preview, preserves selections). Shensha editor has Reset selections beside Save/Load (all items disabled, targets emptied, origin choices cleared; preserves birth/旬/zone/custom names and effects). Each asks a scope-specific confirmation and changes draft only; standard Save persists and Load saved selections undoes unsaved reset. Both inherit model loading/busy restrictions. Browser `tests/shensha-reset-browser.cjs` passed cancellation, separate scopes, preview invalidation, unchanged storage before Save, undo, saved reset persistence and custom metadata preservation. Typecheck/lint/build passed; both local previews rebuilt. Not committed or pushed by this follow-up.

December 18 Day encounter layout: owner approved 年／月／日／时 columns with vertical badge lists. Added responsive four-column desktop/two-column tablet/one-column phone grid, persistent four pillar positions with “—” for empty visible lists, Hour time selector inside 时, and expandable 时段 below the grid. Existing 命／运 filters/colors/borders and calculations are preserved; Week details still omit the whole block when no visible encounters remain. `tests/shensha-columns-browser.cjs` passed match-list equivalence, selected-hour changes, filters, empty placeholders and 1280/820/390/320 layouts. Inspected desktop/phone screenshots. Typecheck/lint/build pass; both local previews rebuilt. Follow-up is local, uncommitted and unpushed.

December 18 hourly layout refinement: moved all matching hourly groups into the 时 column, ordered by time with each range/pillar heading followed by a vertical Shensha list. Removed the separate 时段 disclosure and duplicate selected-hour list. Retained time input and marked the selected matching range. Browser checks verify group membership/order, filters and responsive layouts; typecheck/lint/both preview builds and diff check pass. Local preview 8781 rebuilt; not committed or pushed.

December 18 reset correction: owner expects custom definitions to clear as well. Reset selections now replaces every selection with disabled/empty targets, clearing custom names and effects as well as origins. Confirmation reflects scope; birth/旬/zone remain. Updated reset browser regression passes cancellation, undo, persistence and clearing custom metadata; typecheck/lint/both preview builds/diff check pass. Local only.

December 18 empty Day block correction: ShenshaDay now returns null when every saved item is disabled, including after Reset selections + Save. Day controls remain available when enabled items are hidden only by display filters. Reset browser regression now verifies empty saved settings remove the Day region; passes along with typecheck/lint/both preview builds/diff check. Local only.

December 19 hour selector removed at owner request: fourth column heading is simply 时, with each matching period retaining its own range/pillar heading and vertical list. Removed time state, selected-range styling and obsolete control CSS. Browser regression confirms no selector and unchanged chronological group matches, filters and responsive columns. Typecheck/lint/both preview builds/diff check pass. Local only.

December 19 branch-period display: owner requests twelve periods beginning 子 23:00–01:00, 丑 01:00–03:00 through 亥 21:00–23:00. Day display now combines the duplicate 子 slots into one overnight heading first, using the existing date-based hour pillar calculation. Core civil-day context remains unchanged. Only matching periods render. Browser verifies twelve groups with the all-target fixture, order/range labels and match membership; typecheck/lint/both preview builds/diff check pass. Local only.

December 19 editable nature for every item: regular 神/煞 groups combined into 神煞 with Positive/Negative/Neutral choices on every row, independent of enabled/targets/origin. Usual category defaults remain except 驿马/华盖/桃花 unspecified; 空亡 stays Neutral. Explicit unclassified effect persists an unchecked nature instead of reverting to fallback; validation/export/sync use existing settings payload. Four-pillar initialization preserves overrides. Reset disables/clears all selections, restores regular nature defaults, clears custom names/effects, retains pillars/xun/zone. Nature overrides determine badge colors and signs. Unit suite (48) and updated browser reset flow pass including exclusive nature selection, unspecified save/reload and resets. Typecheck/lint/both preview builds/diff check pass. Local, not committed/pushed.

December 19 direct period navigation: calendar heading opens a compact picker with typed Year (1901–2100, nearby-year datalist) and 12-month select; Year view only exposes Year. Go preserves current view/display settings and clamps day to destination month end. Cancel/Escape close without navigation. Existing arrows/Today retained; direct navigation clears stale previews and preserves notebook drafts. Added shared CalendarDateNavigation and chooseYearMonth helper. 49 unit tests pass; calendar-period browser flow passes all four views, invalid year refusal, Jan31→leap Feb29, unsaved draft retention and 1280/390/320 width. Typecheck/lint/both preview builds/diff check pass. Local only, uncommitted/unpushed.

December 20 Merge notes import: added third mode alongside Keep/Replace, with add/merge/unchanged counts and per-overlap expandable resulting text preview. Existing text first, separator, imported text appended; exact/already-contained imported text skips repeat append. Imported tombstones ignored in merge, notes restore over local tombstones. Previous local versions retained in history; resulting writes queue normally. 20k limit blocks UI and transaction aborts atomically if current storage changes after preview. Existing boolean import API retained for callers/tests. 51 unit tests pass including history, tombstones, repeated imports and oversized all-store rollback. Isolated merge browser passes preview/result persistence/repeat skip. Typecheck/lint/both preview builds/diff check pass. Local only, not committed/pushed.

December 20 reset nature clarification: owner expects Reset to clear nature checkboxes too. Reset now explicitly saves effect=unclassified for all items, overriding regular default fallback. New/legacy untouched settings retain usual defaults. Confirmation updated. Reset browser verifies zero checked item/nature/origin boxes immediately and after Save/reload, while pillars/xun/zone stay. Typecheck/lint/both preview builds/diff check pass. Local only.

December 20 grouped Shensha controls and full reset: Settings (Save/Load/Reset selections), Transfer (Export/Import/Sync status), Calendar defaults and visually separate Reset all now share a top controls block. Four-pillar Initialize/Reset inputs stay beside inputs; admin tools remain there. Removed bottom duplicate actions/export-only section. Backup input uses unique IDs across page/Backups instances. Reset all clears birth/xun/zone/selections/targets/origins/natures/custom names in draft, stages defaults On until successful Save; Load undoes staged reset. Save/reload models return success to avoid changing defaults after failure/cancel. Notes/account/day overrides untouched. Full-reset browser passes cancel/draft-only/undo/save/reload/defaults/day overrides/320px; smaller reset regression passes. 51 unit tests, typecheck/lint/both builds/diff check pass. Local, not committed/pushed.

December 21 Jade & Ivory phase A: added semantic tokens, native CJK font fallbacks, warm ivory/jade palette, lighter selected states, today circles and month weekend color; reduced panel radius/shadow, stronger control boundaries/focus, reduced motion, clearer Shensha nature row layout. Mapped repeated existing interface colors to tokens while preserving nature/border semantics. Added small default-theme refinement sheet; Appearance preferences, four-theme switching, Monday-first and sidebars remain deferred. Updated review checklist section14 (unchecked). Both local previews rebuilt. Browser screenshots inspected for desktop Month/Day and phone Month/settings; tests pass 1280/390/320 all views/settings and reduced motion, plus date navigation, full reset and Shensha columns regressions. Typecheck/lint/build/diff check pass. Local only, not committed/pushed.

December 21 Month desktop workspace: >=1280px Month uses 180px view navigation, flexible central calendar, 320px selected-day panel; app max-width1760 for this workspace. Shared DOM stacks modes/calendar/details below threshold. Sidebar sticky with bounded scrolling; compact note text and one-column Shensha within narrow right panel. Existing selected details moved into CalendarViews rather than duplicated in App; empty state prompts selection and Open Day uses existing navigation. Day remains wide, Week unchanged. Desktop/phone screenshots inspected. New workspace browser passes 1680/1280/1024/390/320 grid/no overflow, selection updates, Day save/return, month clearing, Clean. Existing period/expand regressions pass. Typecheck/lint/both builds/diff check pass. Review checklist section15 unchecked. Local only.

December 21 workspace refinement: removed app max-width/centering, retained small gutters, desktop left modes now borderless/background-free panel and flat text buttons with pale selected fill. Center/right panels retained. Typecheck/lint/both builds/diff check and Month workspace browser pass. Local only.

December 21 frame alignment follow-up: Month date navigation (Today, arrows and year/month picker) moved into one full-width framed header between Calendar brand and Profile. Center panel now titled Monthly calendar. Desktop header columns align with workspace while keeping borderless left modes and small outer gutters. Phone header wraps navigation below brand/Profile; other views retain their own navigation. Both builds, typecheck/lint, workspace/period browser tests pass; desktop and phone frame screenshots inspected. Local only.

December 21 sidebar contents: Month left navigation now includes Tools shortcuts to Shensha settings, Search notes and Backups & data below Year/Month/Week/Day. Uses existing profile routes; Search focuses and scrolls to existing input. Flat desktop styling retained and shortcuts wrap on smaller screens. Workspace browser verifies all destinations/search focus and returning to Month, plus existing layout/navigation checks. Typecheck/lint/both builds/diff check pass. Local only.

December 21 sidebar refinement: left modes/tools have larger 18px desktop labels, generous 50px rows and clearer group spacing while staying flat/borderless. Month Selected day now reuses DatePillarLine directly beneath lunar date, matching Month cell formatting/values; saved note heading removed in Month/Week details, with subtle note divider in Month sidebar. Workspace browser checks sidebar pillars equal selected cell, no Daily note heading, layout/shortcuts/navigation. Typecheck/lint/both builds/diff check pass. Local only.

December 21 typography/frame follow-up: restored left navigation to16px/44px rows and matching white/bordered rounded panel. Removed Selected day visible title and Month sidebar Shensha heading (accessible region labels retained; Day/Week heading unchanged). Sidebar date20px, lunar14px, pillars13px, note/badge14px regular system font, with less duplicate framing. Typecheck/lint/both builds/diff check and workspace browser pass. Local only.

December 21 Month controls simplification: removed Monthly calendar title and Display label; accessible Month display grouping retained. Clean/With contents/Expand-Collapse share14px font/44px height/padding/border/radius and pale jade active style. Typecheck/lint/both builds/diff check and expand browser pass. Local only.

Shared Month/Week editor frame: Month Clean/With contents/Expand now in left Content group; Week shares framed modes/tools/right selected-day editor and header week-range navigation. HorizontalCalendar suppresses duplicate Week toolbar; common calendarWeek helper retains boundary conventions. Right pane now uses existing notebook editor/save/preview/history in Month and Week; all-date drafts retained and Save persists all edits. Year/Day editing retained. 16px navigation/editor,14px supporting,13px sidebar pillars,20px date heading. Week center retains intentional horizontal scrolling at narrower widths. 51 units, typecheck/lint/both builds/diff check pass; new Week workspace browser covers draft retention across dates/views, Save all/reload and1680/1280/1024/390/320; Month workspace/expand regressions pass. Screenshots inspected; checklist16 pending owner. Local only.

December 22 guided imports: shared BackupFilePicker hides native filename-reset display and uses Choose backup file/Change file with persistent filename. Notes and Shensha imports now have contained choose/review/confirm panels, explicit preview-only message, busy protection, persistent selection on errors and cancellation cleanup. Notes technical history/sync prose moved into Import details; completion reports imported/unchanged counts using actual restore result. Import rules remain unchanged. 51 units, typecheck/lint/both builds/diff check pass. Notes browser verifies filename/reselection/merge/repeat skipping/result/error/change/cancel/phone screenshot; Shensha browser verifies download, preview/cancel, independent import, dirty guard, concurrent change and storage failure. Updated older test locators for header/multiple panels. Phone import screenshot inspected; checklist17 pending owner. Local only.

December 22 optional note titles: separate Title(optional) input above editor,120char limit; first-line Markdown heading stores title in existing plain text, so all sync/backups/history/search remain compatible without schema/API changes. Existing # headings recognized; plain notes unchanged. NoteTitleFields parses/combines title/body with20k combined limit; distinct React field/history keys prevent duplicate editors on date changes. Month/Week show title then body; reading preview/search show formatted title. Title-only notes supported.53 unit tests pass, including backup/import/merge/history/sync payload/apply; title browser covers editing/previews/title-only/export/replace/search/Day/phone, existing Week draft/save regression passes. Screenshots inspected; typecheck/lint/both builds/diff check pass. Checklist18 pending owner. Local only.

December 23 owner panel clarity: Invitations and Account recovery now separate labeled sections. Issued code/expiry/Hide and errors render directly in originating section; recovery result includes submitted username. Only one issued result retained as before; busy guards retained. Typecheck/lint/both builds/diff check pass. Full isolated password browser passes invitation/recovery placement plus registration/login/sync/recovery/expiry/responsive flow. Local only.

December 23 import cancellation fix: reproduced identical operation content with differing device-local sync timestamps aborting imports. Import comparison now checks immutable date/text/deleted only, retains existing local metadata, and reports genuine content conflicts explicitly. Regression proves new dates import while identical synced versions remain unchanged; true collision rollback remains tested.54 units including7 import tests pass; typecheck/lint/both builds/diff check pass. User screenshot uses Keep existing (does not overwrite dates); explained Replace/Merge for updating overlaps. Exact user backup not inspected. Local only.

December 23 sidebar categorization: Month/Week Selected day/date/Open Day grouped first; Lunar and details and Daily notes in matching initially open disclosures; Health records and Tasks & reminders placeholders follow; Shensha in its own initially collapsed bottom disclosure. Existing editor/save/history/title/shensha handlers preserved and other views unchanged. Typecheck/lint/both builds/diff check pass; Week editor and title browser regressions pass. Local only.

December 23 shared category display: SelectedDayCategories keeps all category controls above a single display area. Exclusive category selection/toggle closed; initial state closed. Panels stay mounted hidden so local UI state and parent notebook drafts survive switching. Placeholder rows noninteractive; Open day view remains navigation. Active pale jade, normal weight. Browser checks content below full menu, exclusive visibility, drafts, toggle and1680/390/320 no overflow. Typecheck/lint/both builds/diff check pass. Local only.

Multiple-entry preparation: checkpoint f0209b4 committed on dev/invited-login-preview, not pushed; unrelated TODO/historical drafts excluded. Concrete ENTRY_V2_CONTRACT.md defines owner-partitioned legacy-date IDs, random new entry IDs, operation mapping, v2 capabilities/barrier/CAS and explicit cross-account copy ledger. Added pure read-only entryMigration planner plus fixture tests; application does not invoke migration or submit planned pending operations. Existing user data unchanged. Typecheck/lint and56 unit tests pass. Next: isolated v2 storage/migration transaction implementation, then backend/sync/UI.

Entry v2 foundations: independent EntryStore trial DB with ID keys/date index/history/outbox and atomic idempotent planner install; additive003 entry-change table and feature-gated Worker capabilities/entries/changes routes. Per-entry CAS, immutable retry checks, owner partition isolation, tombstone validation tested. Existing preview flag remains off, no user data conversion.58 frontend/storage tests plus backend suite and Worker build checked. Remaining integration: browser sync adapter, legacy server barrier/bootstrap, multiple-entry UI and versioned backups. Uncommitted foundation changes; checkpoint f0209b4 retained.

Entry trial integration: EntryStore now persists epoch/revision/outgoing-base/cursor and applies downloaded history without overwriting queued edits. entrySync handles capability/epoch binding, immutable acknowledgements, ordered pages and retained conflicts. EntryTrialPanel exposed only via entryTrial=1 in Daily notes, separate scoped DB, +New entry/list/save/delete/history restore/export; draft cache survives date remounts. Local harness ENTRY_V2_TRIAL=1 uses dedicated8782/entries-local DB and entry preview build; running session77422. UI browser test passes; real backend two-store sync test passes, full cloud suite19 passes, typecheck/lint/build pass. Legacy cutover/barrier, v2 archive import, normal calendar summaries and conflict review UI still pending. See MULTIPLE_ENTRY_TRIAL.md. Local/uncommitted.

Shared Save selected-date UX: SelectedDayCategories now places Save changes below complete menu, above content. Legacy saves filter selected date; trial atomic saveMany validates/commits all selected-date entry drafts together, leaves other-date drafts intact. Trial auto blank editor without persisted empty note, oldest-first stacked entries, New entry after last, title placeholder only; entry history/export/sync moved to trial Day view. Global chart settings unchanged; Health/Tasks placeholders no writes. New browser passes full workflow, unit atomic rollback test passes, typecheck/lint/builds/diff pass. Trial8782 and normal8781 remain separate.

December 23 calendar entry previews/readout restoration: useEntryPreview loads saved v2 entries in trial mode and refreshes after save/sync/focus. Month With contents/Week cells show count and title/body summaries; Clean retains note dot. Selected date contents full read-only panel restored below Month/Week, showing lunar/pillars, all saved entries (legacy fallback) and chart indicators; right editor retained. Preview compact rendering avoids redundant headings/status. Browser verifies immediate saved count, both entry bodies, reload, Week count/readout, existing entry editing/Day tools and phone width. Typecheck/lint/all three builds/diff check pass. Local only.

December 23 individual entry Save: each trial entry now has Save and independent Saving/Unsaved/Saved/error status; saves filter by entry ID and retain other drafts. Shared selected-date control and trial Day bulk action renamed Save all. Existing atomic bulk path retained. Browser verifies saving first of two notes yields1 saved entry while second remains unsaved, then Save all/reload yields2. Typecheck/lint/all3builds/diff check pass. Local only.

December 23 trial Day organization: date/lunar/pillars/festivals precede entry editors and full note reading previews, then chart indicators and entry management (history/export/sync). Each entry retains its Save; Save all remains available. Fixed malformed jade stylesheet and rebuilt trial8782. Typecheck/build, lint, responsive entry browser regression and diff check pass. Local only.

December 23 settings backup picker: unsaved chart indicator drafts no longer disable file selection or preview/cancel. Preview compares saved settings; applying replacement remains guarded until draft saved/loaded. Clear inline guidance replaces inaccessible picker instruction. Browser backup regression passes including dirty preview and blocked replacement, cancel, roundtrip, concurrent changes and storage failure. Trial8782 rebuilt; lint/build/diff pass.

December 23 Daymark chart settings import: parseShenshaBackup accepts daymark-shensha v1 flat selections plus _fourPillars birth/xun, validates allowed targets and rejects unknown IDs. Preserves missing origin/effect without inference, device zone used and export date explicitly unavailable. Review explains conversion. Actual selected Downloads/daymark-shensha_3.json parses read-only; no settings applied. Five parser tests and backup browser regression (Daymark review/confirmation included) pass; lint/typecheck/build/diff pass,8782 rebuilt.

December 24 restored Open day view at top of Selected date contents below Month/Week grids. Uses existing changeView with selected date; right category action retained. Trial8782 rebuilt; typecheck/build/lint/diff pass.

December 24 trial note cell summaries: removed entry-count heading in Month/Week. Each saved v2 note contributes one compact normal-weight ellipsized title line, falling back to first nonblank body line (Untitled note only for wholly empty record). Full text remains in date details/editors. Clean note dot unchanged. Browser regression verifies Month immediate save summaries and Week two summary lines, Day and responsive checks. Typecheck/build/lint/diff pass;8782 rebuilt.

December 24 padded cell note previews: shared CalendarEntryPreview gives each trial entry a light surface, subtle border, rounded corners and padding. Compact screens show one title/first-nonblank line; desktop>=1280 allows two heading lines plus two body lines (three in Week), with overflow wrapping/clamping. Untitled entries use first body line as heading and remaining body as excerpt. Full hover text retained. Entry browser responsive regression passes; typecheck/build/lint/diff pass and8782 rebuilt.

December 24 multiple-entry loss investigation: four Downloads/calendar182-backup-2026-12-24*.json files have only68 legacy records/no v2 entries; no entry export files found and local8782 c182_entry_changes count0. Screenshot Incognito; cannot recover removed private browser storage from those sources. Root cause: general notes export omitted v2 store, entry sync previously manual only. Fixed general export embedding validated entriesBackup, general importer handles bundled and standalone v2 files with review, existing IDs keep/replace/merge; atomic v2 current/history/new outbox restore, no source pending replay. Auto entry sync after saving when enabled plus initial/focus/general sync completion download. Root8782 redirects into trial mode, same existing server DB retained on restart. Parser/storage roundtrip test passes and actual UI download→fresh browser import→reload verifies both notes; full unit and19 cloud tests pass, lint/build/diff pass. Missing existing entries unrecovered. Legacy+v2 restore are separate transactions, error asks reload if partial failure.

December 24 first-note display: calendarEntries merges the original daily note with saved v2 notes until its legacy:<date> entry exists, preserving creation order even when untitled. Tombstones suppress the original and converted entries do not duplicate it. Previously any second saved v2 entry hid the original legacy note in cells/below readout. Pure regression covers two untitled notes/conversion/deletion; browser covers imported first note plus separately saved untitled second and reload. Trial8782 rebuilt, lint/build/diff pass.

December 24 desktop sidebar styling: left Month/Week navigation now matches right category rows (14px normal weight, pale surface,12px padding,8px radius,10px gaps). Active/hover rows use selected jade. Removed left group divider rules in favor of spacing, retained section labels. Trial8782 rebuilt; typecheck/build/lint/diff pass.

December 24 independent cell content toggles: Month/Week sidebar now Notes and Chart indicators, stable labels, aria-pressed, normal weight jade active style. Clean/With contents/Expand/Collapse controls removed. Notes and full indicator lists independent; both off shows date only. Per-view preferences stored in scoped cell-content v2 key; legacy Month clean choice supplies initial defaults. Below-grid/right details remain available. Typecheck/lint/build/diff checked;8782 rebuilt.

December 26 renamed Chart indicator settings to Chart settings in Tools/Profile navigation, related links, accessible labels, backup controls and status/help text. Chart indicators content toggle unchanged; existing #shensha-settings hash/storage keys unchanged. Matching browser selectors updated. Trial8782 build/typecheck/lint/diff pass.

December 26 adjacent-month cells: Month grid fills existing leading/trailing slots with actual adjacent civil dates (December2026 Nov29–30/Jan1–2). Muted number/subtle header background distinguishes outside-month cells; standard click/previews/toggles retained. Year mini calendars unchanged; dates outside1901–2100 remain blank. Calendar unit checks cover leap/year/range boundaries, browser assertions cover adjacent cells and existing entry/responsive flow. Trial8782 rebuilt; build/lint/diff pass.

December 26 adjacent date selection fix: Month single-click changes selected details only, keeping displayed month unchanged. Repeat click/Open day view still enters selected Day; Year clicks navigate as before. Browser verifies Nov29 selection retains December grid. Trial8782 rebuilt; build/lint/diff checked.

December26 adjacent-date visual refinement: removed special background rules; adjacent cells now use same surfaces as current-month cells, lighter gray date/lunar header text only. Selection jade and note/indicator colors retained.8782 build/typecheck/lint/diff pass.

December27 ERR_FAILED fresh-window fix: reproduced actual Chrome reload failure after service-worker install. Root HTTP302 into ?entryTrial=1 was cached as redirected response; Chrome navigation rejected it. Local harness now serves root200 and sets trial query using history.replaceState before app load, no HTTP redirect. Worker rewraps any cached redirected navigation response. Added /refresh-preview unregister-only recovery page (no IDB/localStorage/cache deletion); active tabs retained. Fresh-context test verifies bare/trial URLs, repeated SW reloads, recovery and localStorage+IDB sentinels.8782 restarted same SQLite DB (session51814). Build/lint/diff pass.

December27 local-owner reconnect: expired synthetic github-900000001 session in password-preview now offers Reconnect local owner instead of invalid GitHub OAuth local-fixture. Local harness POST/local-owner-session restricted exact Origin/loopback host; returns expiring same-owner token. Client validates local8781/8782 owner, verifies session/account/epoch before establishment; renews in place preserving drafts. Invited password accounts unchanged. Browser test simulates expired token, reconnect without GitHub/navigation, verifies draft retained and cross-origin403.8782 restarted session53064 same DB; build/typecheck/lint/diff pass.

December27 cross-device hosted preparation: tools/build_hosted_trial.mjs assembles ignored private-transfer/hosted-trial-package plus zip. Isolated proposed /calendar182/trial/, calendar182-trial Worker, calendar182_remote_trial.sqlite; guards existing destinations, no local data/accounts/credentials copied. Hosted mode pins entryTrial query via main initialization. Password remains off pending native600k hosted runtime/real registration gate; temporary no-input probe prepared and locally checked. Docs/HOSTED_TRIAL_SETUP.md records exact provisioning/acceptance and blocker. Browser access host unavailable; no Cloudflare/SQLite deployment connector/local Wrangler authentication. No remote deployment/database/access changes or paid resources. Build/lint/63unit/19cloud pass. No active remote URL.

December28 generated12 importable demo chart settings from screenshot-supplied pillar/xun table. tools/fixtures/demo-pillars.json source; tools/export_demo_chart_settings.mjs initializes through existing rules, validates every JSON roundtrip, writes ignored private-transfer/demo-chart-settings plus zip. Hourblank01–04, device zone, emptycustom, suppliedxun independent retained. README table allows source review and importinstructions; manualfine-tuning not reconstructed. No accounts/data changed.

December28 hosted runtime verified: official Wrangler4.177.0 temporary probe deployed to a disposable preview account; HTTPS/check returned503 supported:false for native600k password operation. No calendar data/credentials uploaded; temporary account expires in60min and claim URL not retained in docs. Cloudflare password deployment blocked. Prepared production Node24 HTTP adapter + Render Free blueprint preserving GitHubPages frontend/SQLiteCloud DB, no synthetic owner routes, strips caller Cloudflare-IP header, bounded requests. Local HTTP invitation/registration/login/isolation plus63unit/20backend tests pass; build/lint/diff pass. Package now defaults illustrative Node URL and includes adapter; no Render service or remote DB provisioned. Hosting connector required next.
