# Scheduled portable exports

Activated December 2, 2026 for the owner's existing computer account (`account-a`). Monthly is enabled in `America/Detroit`; the next due boundary is January 1, 2027 at 00:00. Account-b stays off. The selected destination is the existing iCloud Drive root, in a separate `Calendar182PortableExports` folder. Keep all archives; no portable archive pruning is implemented or enabled. Existing hourly SQLite snapshots and their copy retention are unchanged.

## Use

Save drafts before refreshing the same calendar URL. Open Settings → Scheduled portable exports to turn the schedule on/off, select Monthly (recommended), Quarterly or Yearly, or change the saved IANA schedule time zone. Choose Save export schedule to apply changes. Export now uses the same cumulative archive format and reports verification or a retryable destination error. It does not save or upload drafts.

The Mac must remain running and signed in. The service checks due schedules every minute. It exports after each calendar period finishes in the saved zone. After sleep/downtime, one current cumulative capture catches up; the scheduler cannot reconstruct missed period-end states. Changing frequency/zone or re-enabling starts with the next boundary, rather than inventing missed historical captures. An unchanged schedule save retains its existing due boundary. Manual exports do not advance the automatic schedule.

The initial archive was verified with 49 current records (including retained deletions), 113 historical note versions, and saved Shensha settings. It was restored into isolated in-memory browser storage; note content/deletions/history and validated settings matched. No live notes/settings were imported or replaced. Verification is of the local iCloud folder and its contents, not remote upload or an independent device download.

## Contents and import

`calendar182-portable`, version 1 JSON contains the account, actual capture time, scope/limitations, `notesBackup`, `settingsBackup` (null when the account has no saved settings), and `settingsHistory`. Notes are cumulative across all dates; prior note versions and deletions are included. Saved Shensha settings and prior accepted settings versions are included. Credentials, sessions and unsaved drafts are excluded. Server exports omit device-only notes/settings and edits not accepted by the computer service.

The existing sync protocol does not retain original note timestamps. Server archive note timestamps are explicitly capture timestamps, not asserted original dates. Archive operation IDs are scoped to the capture to avoid collisions with original browser versions or later captures; original source operation IDs remain in the JSON for reference. Captured history stays ordered in the archive. The service epoch and accepted cursor identify the source.

To restore with review:

1. Export current data first and use a separate test browser/workspace for a recovery drill.
2. In Import notes backup, choose the portable JSON. Review overlaps and default Keep existing notes; use replacement only intentionally. Current imported notes get new operation IDs and can synchronize when computer sync is enabled. Retained historical operations are not replayed.
3. In Import Shensha settings, select the same JSON, review the settings differences and explicitly choose Replace Shensha settings. This is a separate operation, not an atomic combined import. A file with no saved settings cannot replace settings. Prior settings snapshots remain in `settingsHistory` for recovery, but the normal UI imports the latest saved settings.

The existing 25 MB browser import limit applies to the complete archive. Latest settings remain limited to 128 KB. If data exceeds supported import limits, export fails visibly and existing archives remain intact; the scheduler must not claim an unusable archive succeeded.

## Safety and storage

Schedules and status are private account-keyed JSON files under the service data directory's `portable-export-state`, outside the SQLite schema. They are not recovery credentials and are not included in portable archives or SQLite snapshots. A restored service starts with schedules off until configured. Authenticated same-origin API requests are scoped to the signed-in account and expected service epoch; the API accepts no arbitrary destination path. Destination choice comes from the existing server `--backup-copy-root` configuration.

HTTP and HTTPS workers share a filesystem lock across configuration, capture and publish. A SQLite read transaction captures the account's notes/current/history/settings consistently. Private temporary JSON is flushed, reread and checked before atomic publication. Scheduled filenames are deterministic per due boundary so a crash after archive publication can resume without a duplicate. Missing/unmounted roots are not recreated; symlink destinations are refused. Corrupt preexisting scheduled files are not overwritten. The latest good archive is never deleted by this feature. Monthly/quarterly/yearly archives use separate folders within the account's folder; manual and scheduled filenames differ.

Public/local-only build source offers opt-in reminders and a manual combined download. A due reminder appears when the app is opened, plus in Settings. It cannot download while the browser is closed and labels the last download as requested, not verified. Public GitHub Pages has not been deployed with this change.

## Verification

37 application tests, seven dedicated Python export tests, typecheck, lint, and both builds passed. All 80 service tests passed under installed Python 3.12. With system Python 3.14, six existing HTTPS certificate-fixture tests fail because generated fixture certificates lack Authority Key Identifier; the export tests pass. The live services continue using their existing Python 3.14 interpreter/certificates; no certificates or trust settings were regenerated. HTTPS activation was checked with certificate validation under Python 3.12.

Chrome and WebKit browser checks cover schedule configuration, export/import parsing, deletion/history/settings contents, account/epoch/origin guards, unavailable destination/retry, retained drafts, 320/1280 widths, public manual download and due reminders. Actual initial owner data also passed the isolated in-memory restore above. The new settings UI still awaits physical-device acceptance; future unattended period-boundary execution has been simulated, not observed on January 1.
