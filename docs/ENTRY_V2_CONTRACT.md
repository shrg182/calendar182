# Entry v2 contract and migration mapping

December 23, 2026. Concrete design for isolated implementation. No live migration, backend deployment or automatic conversion is enabled.

## Checkpoint

The reviewed daily-note app is committed as `f0209b4` on `dev/invited-login-preview`. This checkpoint is local, not pushed. Typecheck, lint and54 unit tests passed at capture; historical browser scripts need adaptation to the latest category-menu UI before the full suite is a release gate.

## Identity and payload

The server derives the owner from authentication. Every entry, operation and query is partitioned by owner; entry IDs alone never authorize access.

- Legacy daily note: `entryId = legacy:YYYY-MM-DD`. The owner partition supplies account scope. Two devices for the same owner/date get the same entry; different accounts remain isolated.
- New entry: `entryId = entry:<crypto.randomUUID()>`, assigned once when the draft is created and retained until saved/discarded. Never derive new-entry identity from its date or an edit operation.
- New operation: independent random UUID, stable across retries. Legacy pending operation mapping: `legacy-op:<oldOperationId>` within the owner partition.
- Fields: entryId, civil date1901–2100, title0–120 characters, body, optional HH:mm time or null, deleted flag, createdAt, updatedAt. Empty title+body is not a live entry. Combined title/body retains the existing20000-character limit.
- Preserve exact original legacy text in migration provenance; split first-line Markdown title with the current parser. No whitespace normalization of the retained original.
- Untimed entries sort after timed entries; ties use creation timestamp then entryId. Time is a floating civil time for display, not a scheduled reminder.

## Storage and protocol

New entry stores are keyed by entryId with a date index. Retain legacy stores and use a migration-state record containing source scope, source snapshot identity, target version and phase. Upgrade creates stores first; a separate transaction installs entries/history/outbox and marks completion together. Never mark completion before all validation succeeds.

Version2 endpoints advertise `entriesV2` capability. Entry writes include operationId, entryId, baseRevision and complete content. Check an existing operation ID for immutable retry acknowledgement before revision checks. Reject reused IDs with different content. Reject stale edits with409 and retain the client draft; do not silently overwrite a concurrent entry. Deletions are entry-specific tombstones. Moving dates keeps entryId.

At account migration, the server transaction establishes a legacy change-stream barrier, bootstraps the canonical legacy snapshot and records deterministic mappings, then disables legacy writes for that account with an actionable upgrade response. Old clients must retain their pending data. V2 clients reconcile the server snapshot with local history and translated pending operations; the server assigns migrated base revisions. Legacy numeric revisions are provenance only, never reusable v2 base revisions.

`src/entryMigration.ts` is a pure planner for fixture review. Its output is NOT a submission-ready outbox and must not be posted to the server blindly. It preserves pending order, deduplicates identical retry IDs and refuses genuine content conflicts. No application path invokes it automatically.

## Imports, exports and local workspaces

New backups explicitly use version2 and include entries, operations/history and provenance. Continue accepting supported v1 daily-note backups via legacy mapping. Repeated imports to the same destination must be idempotent.

Same-owner backups preserve IDs. Cross-account imports are explicit copies: allocate destination IDs once and retain a source-identity-to-destination mapping in the import ledger so retries do not duplicate entries. Unprovenanced legacy imports map to the destination owner's legacy-date entry and require review when it already exists. Never infer same ownership from display usernames.

Different entry IDs on the same date coexist. Different content for the same entry/version requires review; retain-both creates a new entry ID. Keep/Replace/Merge must describe entry-level effects rather than concatenate every entry on a date.

Keep local-only, fictional-profile, computer-staging and SQLite Cloud workspaces isolated. The Python computer-sync service, portable archive tooling and cloud Worker all need explicit v2 support before their corresponding clients enable entry editing. Unsupported services fail closed; keep the old daily-note app usable until a coordinated migration is ready.

## Next implementation gate

1. Review planner output against synthetic legacy snapshots, including tombstones, titles, history and pending operations.
2. Implement isolated v2 browser storage and atomic migration/resume tests.
3. Implement isolated backend bootstrap/barrier/capabilities and entry CRUD/revision tests.
4. Connect v2 sync and test two devices, offline queues, conflicts and account separation.
5. Connect entry list/+ New entry/editor, search and versioned backups; review layouts.
6. Verify backups and a data rollback procedure before any regular-account cutover.

Health records and Tasks & reminders remain noninteractive placeholders with no Coming later text, matching the owner's latest UI choice.

## Foundation implementation status

Isolated EntryStore now provides entry-ID persistence, same-date entries, history/outbox and atomic once-only installation of a migration plan. The cloud Worker has feature-gated v2 capabilities/write/change-stream endpoints, separate additive tables and per-entry revision checks. ENTRY_V2_ENABLED remains unset/off in normal and local preview configuration; existing test databases have not had migration003 applied. The browser sync adapter, authoritative legacy bootstrap/barrier, entry UI, and v2 backup format remain to be connected. Do not enable migration or the API for regular accounts at this stage.
