# Practice without touching personal data

These exercises use reading, invented examples and an in-memory database. Do them from the project root. You do not need a cloud account or any secret.

## 1. Locate the project and its history

Run each command separately:

```sh
pwd
```

```sh
git status --short --branch
```

```sh
git log -3 --oneline
```

Write down the current folder, branch and most recent commit subject. These commands read information; they do not save a commit or publish a website. Your output can differ from screenshots because the project continues to change.

## 2. Follow one feature through the code

1. Open [`src/App.tsx`](../../src/App.tsx), find the Save button and its `notebook.save()` call.
2. Open [`src/useNotes.ts`](../../src/useNotes.ts), find `save()`, and locate its call to `saveNotes(updates)`.
3. Open [`src/notes.ts`](../../src/notes.ts), find `saveNotes()`, and identify the three stores in its write transaction.
4. Find the success and failure messages in `useNotes.ts`.

Expected stores: `notes`, `history` and `outbox`. Expected lesson: a local database commit produces local save feedback; the network sync result is a later event.

You can open these files without editing them. The chain is a small example of reading a codebase by following one user action rather than trying to understand every file at once.

## 3. Run the database demonstration

The script uses Python's standard library and SQLite `:memory:`. It creates no database file, opens no Calendar database, uses no credentials, and makes no network request.

```sh
python3 education/practice/transactions_demo.py
```

Expected output:

```text
1. Accepted two different edits.
2. Retrying the first edit returned its original revision; the newer edit stayed latest.
3. A failed transaction rolled back its earlier insert; both existing edits survived.
All checks passed. No project database was opened or changed.
```

Open [the script](transactions_demo.py) after running it. Find the unique operation ID, the immutable-identity trigger, and the explicit `ROLLBACK`. An `assert` checks that an expected condition holds; an unexpected result stops the demonstration instead of printing success.

This is a teaching model of two project mechanisms, not the production schema or full synchronization engine.

## 4. Predict the failure before reading the answer

| Situation | What should Calendar182 preserve/do? |
| --- | --- |
| Save fails while editing seven dates | Keep every draft; avoid a partial local batch |
| Upload succeeded, but its reply was lost | Keep the pending operation until an exact retry is acknowledged |
| A different GitHub account appears during reconnect | Refuse to submit the old account's pending edits as the new account |
| A scheduled-export destination is unavailable | Retain older archives and report/retry the failure |
| A laptop changes time zones | Keep a note's civil-date identity stable |
| The Mac's LAN IP changes | Preserve old-origin browser storage while checking the new address |

Explain each answer in your own words. Then locate one corresponding test in [`tests/`](../../tests/) or [`prototype/sqlitecloud/worker.test.mjs`](../../prototype/sqlitecloud/worker.test.mjs).

## 5. Make a learning note

Optionally create a new Markdown file in this folder, using only invented examples. Record:

```markdown
# My learning notes

## Term I learned

## Problem it solves in Calendar182

## Example I can explain

## Question I still have
```

Saving this file should make it appear in VS Code's Source Control changes. That is a source-file change, not a note uploaded through Calendar. You do not need to commit, push, publish a branch or deploy anything for this exercise.

Return to [the learning map](../README.md).
