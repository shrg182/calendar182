-- Run only in a new disposable calendar182_eval database, never in auth/edge/live DBs.
-- Deliberately fails if the table already exists; no destructive cleanup.
BEGIN TRANSACTION;
CREATE TABLE calendar182_eval_notes (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    note_date TEXT NOT NULL,
    body TEXT NOT NULL,
    revision INTEGER NOT NULL DEFAULT 1 CHECK (revision > 0)
);
INSERT INTO calendar182_eval_notes VALUES
    ('eval-note-a', 'calendar182-eval-a', '2026-11-27', '测试笔记 A — synthetic only', 1),
    ('eval-note-b', 'calendar182-eval-b', '2026-11-27', '测试笔记 B — synthetic only', 1);
COMMIT;
