# Calendar182 todo list

## SQLite Cloud inactivity and wake-up

Added: 2026-12-04. Status: deferred for future consideration. The owner will manually use **Wake Up Project** in SQLite Cloud when the free project is paused after 12 hours of inactivity. No automatic keep-alive or wake-up schedule is enabled.

- [ ] Evaluate optional scheduled activity or automatic wake-up for the free SQLite Cloud project. Verify the provider's policy, which requests count as activity, and whether a supported API can resume an already paused project. Consider a small Cloudflare scheduled query with a margin below 12 hours only if supported; review free quotas and failure handling before implementation. Keep credentials private and avoid downloading the full notes collection for an activity check.

## Current priority — GitHub Pages and SQLite Cloud

December 2 implementation: GitHub-login cloud preview and Cloudflare Worker prepared locally, using synthetic test data. Owner chose free Cloudflare setup and has no account yet. See [setup/acceptance](GITHUB_SQLITECLOUD_SETUP.md). Next: owner signs into a free Cloudflare account, then configure the reviewed GitHub OAuth app and isolated database/key, complete hosted acceptance, and only then review publication/migration. China access is deferred, not a blocker. Existing Mac sync/iCloud exports remain active.

December 2 owner clarification: defer China connectivity until Calendar182 is running reliably and in order. The prior failed China test is historical evidence, not a blocker for outside-China design and evaluation. Prioritize secure login, account isolation, cloud sync integration, offline/retry/conflict behavior, and verified recovery for the GitHub Pages + SQLite Cloud candidate. Verify whether hosted functions and user-token issuance cover backend needs before promising that no separate backend is required. Keep the existing free-only budget, computer service and iCloud backups. This priority change does not itself authorize personal-data migration, paid resources or production cutover. China tests remain deferred.

## Mainland China testing and hosting

December 2 owner decision: postpone storage/cloud service testing in China, including the Nutstore follow-up. Preserve prototypes; do not resume provider tests or connections without a new instruction. Current computer sync/backups remain in use.

Read-only relay checkpoint: `prototype/webdav/relay.py` provides a loopback-only Nutstore connection page, fixed HTTPS destination, Depth-0 PROPFIND, strict origin/host guards, no credential persistence and no cloud writes. Eleven Python checks passed and Chrome displayed the empty Ready form. Owner credential entry/read-only acceptance remains pending; no actual cloud account is connected.

WebDAV transport checkpoint: isolated dependency-free GET/conditional-PUT module and synthetic tests added under `prototype/webdav/`; not imported by Calendar. Live endpoint/relay, authenticated provider behavior, durable sync ordering and migration remain outstanding.

WebDAV follow-up: compact planned list includes Nutstore and Other WebDAV server (Nextcloud). Isolated preflight probe and four harness tests implemented; Nutstore returned HTTP 401 for both browser preflights. Next integration gate is a verified CORS-enabled endpoint or reviewed backend relay with a free hosting path. No cloud connection, personal-data transfer or deployment occurred. See [WebDAV feasibility](../prototype/webdav/README.md).

November 27 owner update: provide a user-selectable list of international and Chinese cloud storage services and allow later switching. This supersedes the earlier no-provider-chooser/deferred-drive-adapter direction below. The Settings roadmap now includes OneDrive, Google Drive, Dropbox, Baidu Netdisk, Quark Drive and Aliyun Drive. Actual connections and safe migration remain pending; see [storage requirements](STORAGE_OPTIONS.md).

- [ ] Evaluate official API/OAuth access, app review, free limits and actual regional reachability for each listed service; do not equate a listed option with an available connector.
  Initial public-source review completed in [cloud connector review](CLOUD_CONNECTOR_REVIEW.md). Official domestic app access and authenticated tests remain pending; China Mobile's usable independent-app contract was not verified.
- [ ] Implement verified provider connection and switching for notes, saved settings, history and deletions, with resumable transfer, destination review, retained source copies and multi-device coordination. Preserve local drafts and pending edits on cancellation/failure.

Next-path review: [mainland hosting evaluation](MAINLAND_HOSTING_EVALUATION.md) compares Tencent/Alibaba Linux hosting with reusing an existing server, identifies production authentication/proxy gaps, and defines staged acceptance. Existing free-only budget remains active; no qualifying permanent free mainland host is verified and no resource has been provisioned.

November 27 follow-up: owner reports the SQLite Cloud test connection in China failed. Hold further token creation and integration for this candidate; provider selection remains open. Endpoint, network, error and failure stage are not yet recorded, so the cause is undiagnosed. See [SQLite Cloud evaluation](../prototype/sqlitecloud/README.md). One accepted primary sync provider is sufficient; retain portable exports and independent recovery copies. Baidu Netdisk/Quark Drive integrations remain deferred.

Evaluation progress: supplied Weblite gateway returned HTTP 200 on three direct HTTPS probes (median 95 ms) outside mainland China. Revised probe and disposable two-user SQL fixture passed four local harness checks. Administrative synthetic-note persistence and RLS policy deployment were verified in the dashboard. User-token isolation, Calendar integration and recovery remain unverified; mainland connectivity failed in the owner's test. Outside-China success does not satisfy this gate.

Added: 2026-11-27. Status: requirement recorded; provider selection and implementation pending.

- [ ] Support multiple users without making Supabase mandatory. Evaluate a China-based hosting and storage option so users in mainland China can test Calendar182.
- [ ] Select one initial deployment path covering the frontend, authenticated sync API, persistent notes/settings, and backups. Object storage alone does not provide account authentication or the existing sync protocol. Do not build a provider chooser before one path works.
- [ ] Compare current official provider documentation, regional availability, costs, deployment requirements, and compatibility with the current backend before selecting a provider. Confirm the intended test-user scope and data location before provisioning or moving personal data.
- [ ] Verify actual mainland-China device access to the app, login/recovery, and every required asset/API dependency. Test separate user accounts, two-device sync, offline edits/retries, settings, and isolated backup restore. Do not infer reachability from tests outside mainland China.

This request establishes a China-accessible testing requirement, not a selected provider or a completed deployment. Preserve the existing service and data while evaluating the new path.

## Scheduled data exports

Added: 2026-11-23. Updated December 2: implemented and activated for computer account-a; monthly, America/Detroit, first due January 1, 2027. Selected iCloud Drive destination; keep all portable archives. See [portable exports](PORTABLE_EXPORTS.md) for verified scope and limits. Public reminder/download source is implemented but not deployed to Pages.

- [x] Add an optional automatic export schedule: monthly, quarterly, or yearly, with an on/off control in Settings → Data & synchronization.
- [x] Recommend monthly as the starting choice. Run after the calendar period ends, using a saved schedule time zone. Show the next due date and last successful export.
- [x] Export a complete cumulative archive of saved notes and retained history each time, rather than only notes dated within the last period. Include saved Shensha settings in a versioned bundle with a supported import path. Exclude credentials and unsaved drafts; identify the account, included data, and any known sync limitations.
- [x] Use the owner-selected private destination folder and retention policy (existing iCloud Drive; keep all archives). Keep monthly, quarterly, and yearly archives separately from short-term hourly snapshots. Never overwrite the last good export or prune older exports until the new file is validated successfully.
- [x] Run unattended exports in the computer-hosted service while it is running. After sleep or downtime, create one catch-up export of the current state and record the actual capture time; do not claim to reconstruct missed period-end snapshots. Prevent duplicate exports across workers and retries.
- [x] For the local-only browser build, offer an export-due reminder and manual download when the app is opened. Do not promise unattended downloads while the browser is closed. Explain that server exports omit device-only and not-yet-synchronized edits.
- [x] Validate each export, use an atomic write, and show failures with a retry option. Provide Export now using the same format. Explain that files contain readable personal data and that a local cloud-folder write does not prove remote upload.
- [x] Verify month/quarter/year boundaries, leap years, time-zone changes, restart catch-up, duplicate prevention, unavailable destinations, safe retention, account isolation, and import/restore into a separate test workspace.

Existing hourly SQLite snapshots and selected-folder copies protect the computer service; see [backup and recovery](BACKUP_RECOVERY.md) and [destination copies](BACKUP_COPIES.md). Portable JSON exports now provide longer-term archives and user-facing schedule controls. Hourly SQLite backup/copy configuration is unchanged. Portable retention is keep-all, per owner choice; deletion/pruning choices are not implemented. Future unattended execution and physical-device UI acceptance remain to be observed.

## Automatic four pillars and Shensha

Added: 2026-11-24. Status: deferred until after calendar publication; not implemented.

- [ ] When a user completes valid year, month, day, and hour pillar inputs, automatically generate the corresponding Shensha. Recalculate when the inputs change and explain invalid or incomplete inputs.
- [ ] Allow birthday information as an alternative input. Generate the four pillars from the supplied birth date, birth time, and applicable birth-place time zone, then automatically generate the corresponding Shensha. Show the calculated pillars for review.
- [ ] Support an explicitly unknown birth time: calculate the year, month, and day pillars, omit the hour pillar, and generate Shensha using only the available three pillars. Do not substitute a guessed birth time or generate hour-pillar-dependent results. Clearly label the birth time as unknown and results as based on three pillars.
- [ ] Document the supported birth-date calendar and calculation conventions, including solar-term boundaries, time zone, and day rollover. Verify manual-pillar and birthday-derived results against agreed fixtures, including boundary dates and unknown birth times.

## Privacy and security

Added: 2026-11-25. Status: initial review completed; account/access scope and implementation pending. See [account and security review](PUBLICATION_SECURITY_REVIEW.md).

- [ ] Investigate how to provide secure registration and login without depending on a hosted database platform such as Supabase. Distinguish avoiding a hosted database from avoiding all persistent identity storage; document what each option needs for accounts, sessions, and recovery.
- [ ] Determine whether Supabase is necessary for Calendar182. Compare an independent authentication service, authentication managed by the computer-hosted backend, and Supabase against the actual privacy, security, cross-device access, cost, and maintenance requirements. Record a recommendation and tradeoffs before implementation.
- [ ] Include account isolation, secure transport, credential/session protection, sign-out and revocation, account recovery/deletion, and protection of personal notes, birthday information, and exported backups in the review. Explain the difference between a local device lock and authenticated access to synchronized data.

This is a planning item, not authorization to create accounts, connect a provider, or migrate existing data. No provider decision has been made.
