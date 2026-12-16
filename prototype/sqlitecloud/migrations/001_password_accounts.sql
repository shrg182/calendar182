-- Additive migration. Apply only after backup/review; never resets existing data.
BEGIN;
CREATE TABLE c182_users (
 account TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, invitation_hash TEXT NOT NULL UNIQUE,
 disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1)),
 credential_version INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE c182_password_sessions (hash TEXT PRIMARY KEY, account TEXT NOT NULL, credential_version INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE c182_invitations (
 hash TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('invite','recover')),
 account TEXT, expires INTEGER NOT NULL, issued_by TEXT NOT NULL, credential_version INTEGER
);
COMMIT;
