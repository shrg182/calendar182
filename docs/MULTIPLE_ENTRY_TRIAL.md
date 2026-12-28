# Multiple-entry trial

Isolated local preview, port8782, separate SQLite test database `/tmp/calendar182-entries-local/test.sqlite`. Existing port8781 data and daily-note stores are unchanged. Feature code is not published.

1. Open http://127.0.0.1:8782/local-test-owner to enter the synthetic owner workspace. It redirects to `/?entryTrial=1`.
2. Select a date in Month or Week and select Daily notes.
3. Choose + New entry, enter a title/body, and Save entry. Add a second entry on that same date.
4. Select entries individually. Drafts survive category/date changes during the current page session; save before closing the browser.
5. Use Sync entries to synchronize this entry store. The general calendar Sync now control still handles legacy notes/settings, not this trial's entries.
6. Entry history can copy a saved version into a draft, including restoration after deletion. Save entry persists the restored version.
7. Export entries downloads a version2 trial archive. Trial archive import, regular-account migration and calendar cell entry summaries are not yet connected. Do not rely on this trial for everyday notes.

For a fresh independent browser context, open the same local-test-owner address and select the same date, Daily notes, then Sync entries; saved entries should download. Testing different accounts uses invitations and passwords in this separate database. Preserve `?entryTrial=1` in the address.

Restart:

```sh
cd /Users/ruixingshi/Python/calendar182
ENTRY_V2_TRIAL=1 node tools/password_preview.mjs
```

This command creates only additive v2 tables in the separate trial database. No live service, legacy conversion or regular-data cutover runs.

Validation: frontend entry CRUD/migration tests; backend feature flag/entry retry/CAS/owner isolation; real-service two-store synchronization including multiple edits, deletion and retained conflicts; isolated browser + New entry, same-date independent notes, draft retention and phone width. Conflict recovery UI and authoritative legacy barrier remain follow-up work before regular-account use.

## Backup and reopen check (December 24)

Save every entry before exporting. In the8782 trial, Export notes backup now includes both original daily notes and saved multiple entries (`entriesBackup`). Import notes backup accepts this combined file and standalone Export entries files. Review reports the multiple-entry count before confirmation. Existing entry IDs follow Keep/Replace/Merge. Old backups created before this fix contain only the original daily notes and cannot recreate omitted entries.

Entry saves synchronize automatically when signed in with sync enabled; initial opening/focus downloads entries. Failed synchronization leaves the local queue for retry in Day view. Use a regular browser window for continued testing: private browsing storage can disappear when its last window closes. Verify a fresh backup by importing it in a separate workspace before relying on it.

## If a window shows ERR_FAILED

Open http://127.0.0.1:8782/refresh-preview once in the affected browser window. This refreshes only the service-worker registration and returns to the calendar; it does not clear notes, settings or browser databases. Keep any working window with unsaved drafts open. The December27 fix removes the root redirect that caused Chrome to reject the cached page.

## Local owner session renewal

The synthetic local-owner workspace uses a one-hour local session, not real GitHub OAuth. On expiry choose Reconnect local owner; this renews the same workspace in place and preserves drafts. Invited test accounts continue using their own username/password. If an older cached screen still says Sign in again with GitHub, save edits and load /refresh-preview first.
