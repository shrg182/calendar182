-- Initialize ONLY a new, empty Calendar182 cloud test database.
-- Deliberately fails on existing tables. Do not run against the Mac database.
BEGIN;
CREATE TABLE c182_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO c182_meta VALUES ('epoch', lower(hex(randomblob(16))));
CREATE TABLE c182_oauth (
 state_hash TEXT PRIMARY KEY, proof TEXT NOT NULL, verifier TEXT NOT NULL,
 expires INTEGER NOT NULL
);
CREATE TABLE c182_handoffs (
 hash TEXT PRIMARY KEY, account TEXT NOT NULL, login TEXT NOT NULL,
 proof TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE c182_sessions (
 hash TEXT PRIMARY KEY, account TEXT NOT NULL, login TEXT NOT NULL,
 expires INTEGER NOT NULL
);
CREATE INDEX c182_session_account ON c182_sessions(account);
CREATE TABLE c182_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE c182_changes (
 revision INTEGER PRIMARY KEY AUTOINCREMENT,
 account TEXT NOT NULL, id TEXT NOT NULL, date TEXT NOT NULL,
 text TEXT NOT NULL, deleted INTEGER NOT NULL CHECK (deleted IN (0,1)),
 UNIQUE(account,id)
);
CREATE INDEX c182_changes_account_revision ON c182_changes(account,revision);
CREATE INDEX c182_changes_account_date ON c182_changes(account,date,revision);
CREATE TRIGGER c182_note_identity BEFORE INSERT ON c182_changes
WHEN EXISTS (SELECT 1 FROM c182_changes WHERE account=NEW.account AND id=NEW.id
 AND (date<>NEW.date OR text<>NEW.text OR deleted<>NEW.deleted))
BEGIN SELECT RAISE(ABORT, 'operation_identity_conflict'); END;
CREATE TABLE c182_settings (
 revision INTEGER PRIMARY KEY AUTOINCREMENT,
 account TEXT NOT NULL, id TEXT NOT NULL, base INTEGER NOT NULL,
 settings TEXT NOT NULL, UNIQUE(account,id)
);
CREATE INDEX c182_settings_account ON c182_settings(account,revision);
CREATE TRIGGER c182_settings_identity BEFORE INSERT ON c182_settings
WHEN EXISTS (SELECT 1 FROM c182_settings WHERE account=NEW.account AND id=NEW.id
 AND (base<>NEW.base OR settings<>NEW.settings))
BEGIN SELECT RAISE(ABORT, 'operation_identity_conflict'); END;
CREATE TABLE c182_users (
 account TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, display_username TEXT,
 password_hash TEXT NOT NULL, invitation_hash TEXT NOT NULL UNIQUE,
 disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1)),
 credential_version INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE c182_password_sessions (hash TEXT PRIMARY KEY, account TEXT NOT NULL, credential_version INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE c182_invitations (
 hash TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('invite','recover')),
 account TEXT, expires INTEGER NOT NULL, issued_by TEXT NOT NULL, credential_version INTEGER
);
-- Additive, isolated-entry trial only. Does not alter legacy notes.
CREATE TABLE IF NOT EXISTS c182_entry_changes (
 revision INTEGER PRIMARY KEY AUTOINCREMENT,
 account TEXT NOT NULL, operation_id TEXT NOT NULL, entry_id TEXT NOT NULL,
 base_revision INTEGER NOT NULL, payload TEXT NOT NULL,
 UNIQUE(account,operation_id)
);
CREATE INDEX IF NOT EXISTS c182_entry_account_revision ON c182_entry_changes(account,revision);
CREATE INDEX IF NOT EXISTS c182_entry_identity ON c182_entry_changes(account,entry_id,revision);

COMMIT;
