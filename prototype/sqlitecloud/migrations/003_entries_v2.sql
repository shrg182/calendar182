-- Additive, isolated-entry trial only. Does not alter legacy notes.
CREATE TABLE IF NOT EXISTS c182_entry_changes (
 revision INTEGER PRIMARY KEY AUTOINCREMENT,
 account TEXT NOT NULL, operation_id TEXT NOT NULL, entry_id TEXT NOT NULL,
 base_revision INTEGER NOT NULL, payload TEXT NOT NULL,
 UNIQUE(account,operation_id)
);
CREATE INDEX IF NOT EXISTS c182_entry_account_revision ON c182_entry_changes(account,revision);
CREATE INDEX IF NOT EXISTS c182_entry_identity ON c182_entry_changes(account,entry_id,revision);
