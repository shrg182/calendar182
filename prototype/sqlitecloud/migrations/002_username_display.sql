-- Preserve registered casing separately from the case-insensitive username key.
BEGIN;
ALTER TABLE c182_users ADD COLUMN display_username TEXT;
COMMIT;
