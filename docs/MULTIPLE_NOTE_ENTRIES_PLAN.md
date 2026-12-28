# Multiple note entries per date — proposed design

December 23, 2026. Specification for review; multiple-entry storage and migration are not implemented. The current one-note-per-date system remains active. Health records and Tasks & reminders are display-only placeholders in Month/Week's right panel.

## Interface

Keep the current shared Month/Week frame. Left: views, content controls, notes/search shortcuts, Shensha settings and backups. Center: calendar with compact entry titles and an entry count. Clean keeps its current minimal content.

Right: selected Gregorian date, lunar date and 干支; a list of note entries showing optional title/time and a short excerpt; the selected entry's editor; a full-width + New entry action; date-specific Shensha; Health records and Tasks & reminders placeholders. Preserve the owner's removed headings and normal-weight active navigation styling.

+ New entry creates an unsaved draft for the selected date and focuses its title/body fields; it must not clear another entry's draft or create a saved empty record. Each entry has Save, Edit and recoverable Delete. Switching dates or entries retains drafts. Clearly label whether Save saves the current entry or all drafts; retain a separate Save all action if changing the current save-all convention. Open Day view provides a wider list/editor. Mobile stacks panels with readable controls and intentional Week scrolling.

Use Notes as the initial working category. Do not offer Health/Task creation, collect category-specific data, or imply reminders are scheduled. Placeholders are noninteractive; the owner requested no Coming later text.

## Entry model

An entry needs a stable opaque entry ID independent of date, owner/account, civil date, optional title, optional local time, body text, created/updated timestamps and a deletion flag. Operation IDs remain separate from entry IDs: each edit creates an operation, not a new entry. Server revision controls synchronization order. An entry keeps its ID if moved to another date.

Use explicit title/body fields in the new versioned format. The current UI represents titles as first-line Markdown headings in plain note text; preserve the exact legacy text during migration and use the existing title parser to populate new fields without discarding it. Keep current limits initially: title120 characters, combined legacy-equivalent text20000 characters. Define timezone semantics before adding reminders; an optional displayed time alone is not a reminder.

## Migration and compatibility

1. Export and verify backups of local notes, history, pending operations and Shensha settings. Inventory all supported clients/services before migration.
2. Use a new IndexedDB version with entry-ID keys and a date index. Do not overwrite the legacy store. Stage and validate the conversion before switching reads.
3. Convert each legacy daily note into one entry. Legacy tombstones stay deleted; history versions attach to that same entry. Preserve timestamps, exact original text and provenance.
4. Assign deterministic legacy-entry mapping scoped to account/workspace plus date so migrating two devices does not create duplicate entries. Specify and test that mapping before coding. Do not use an operation ID as the stable entry ID.
5. Preserve unsynchronized legacy operations. Define explicit translation and acknowledgement rules; do not replay old history as new edits. Fail safely on unsupported service versions rather than dropping entry IDs.
6. Add backend tables/API capability and format versions for entries, operations, history and deletion. Migrate the isolated test database first; coordinate SQLite Cloud and any supported computer-sync service.
7. Validate counts, content, history relationships and pending queues. Make conversion idempotent and transactional; interrupted migration must leave the old workspace usable.
8. Retain the legacy backup/store until owner acceptance. A code rollback alone cannot undo changed remote data; define a data restore plan and stop incompatible clients from writing.

Shensha settings and calendar calculations remain independent. Do not combine appearance or date-specific display preferences into entry records.

## Backup, import and synchronization

Introduce a new backup version with entries and their histories. Continue reading supported old daily-note backups via the deterministic legacy mapping. Do not write multiple entries into the old format silently. An explicitly labeled flattened plain-text export may be offered separately for old readers.

Match by stable entry ID, never date alone. Repeated imports must not duplicate entries. Different entries sharing a date coexist. Identical versions skip; concurrent changes to one entry require review or an explicit retain-both operation with a new entry ID. Adapt Keep/Replace/Merge terminology to entry-level effects; do not automatically concatenate unrelated entries just because their dates match.

Keep existing choose/review/confirm import UX with counts, optional collapsed per-entry previews below Confirm, visible blocking errors, atomic writes and retained selection after failure. Validate account/provenance boundaries without copying access credentials. Deletion affects only the selected entry, with recoverable history.

## Search and ordering

Search title and body, display date/title/time and open the exact entry. Sort dated entries by optional time, then creation order and stable ID for ties. Specify where untimed entries appear and keep it consistent. Calendar previews cap visible titles and show a remaining-entry count. Editing one entry must not replace the rest of that date's entries.

## Isolated implementation checkpoints

- [x] Inventory legacy storage, backups, sync APIs, exports and clients; finalize ID mapping and version contract. See [Entry v2 contract](ENTRY_V2_CONTRACT.md).
- [ ] Implement migration with fixtures for plain notes, Markdown titles, tombstones, histories, pending operations and multiple devices.
- [ ] Implement entry CRUD/history locally and the list/editor/+ New entry interface.
- [ ] Implement versioned backend and sync, duplicate-operation acknowledgement, conflict handling and account isolation.
- [ ] Implement old/new backup import/export and per-entry preview/search/calendar summaries.
- [ ] Verify migration interruption/retry, repeated imports, two entries on one date, move/delete/recover, offline changes, session expiry and cross-device editing.
- [ ] Review desktop/phone layouts and all existing Shensha/navigation regressions.
- [ ] Complete owner review in the isolated test workspace before any regular-account migration or hosted publication.

No live account or database migration is authorized or performed by this specification.
