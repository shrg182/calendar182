# 10. Backups and recovery

Synchronization makes devices agree. A backup lets us recover an earlier usable state. A mistaken deletion can synchronize perfectly to every device, so agreement alone is not protection against that mistake.

## Different forms of recovery

| Mechanism | What it helps recover | Relevant limit |
| --- | --- | --- |
| Git history | Earlier source code | Does not include ignored private note databases |
| Note history | Previous saved text | Depends on the surviving application data |
| SQLite snapshot | A consistent database copy | Needs a verified restore procedure and protected destination |
| Portable JSON archive | Notes/history and saved settings in a supported format | Browser and server exports have different scopes |
| iCloud destination copy | An independent location for selected recovery files | A local write alone does not prove remote upload or retrieval |

A **snapshot** captures a database state at a time. A **portable export** translates application records into a versioned format the app can import. We retain both because they serve different recovery situations.

## Why use a database-aware backup

A running SQLite database can have active writes and journal-related state. Our backup code uses SQLite's online backup interface rather than treating an arbitrary copy of a live file as verified recovery data. [SQLite explains its backup API](https://www.sqlite.org/backup.html).

In [`backups.py`](../prototype/sync/backups.py), a temporary copy is validated, sessions are cleared from the recovery copy, and the verified file is published with an atomic rename. Old snapshots are pruned only after a good replacement exists. **Retention** means the rules for how many or how long to keep recovery copies.

**Atomic rename** prevents readers from mistaking a half-written temporary file for the completed archive. Flushing data and checking the directory also matter for durability; a reassuring filename is not itself evidence of a valid database.

## Verification has levels

1. A destination file exists.
2. Its checksum matches the expected bytes.
3. Its structure, integrity and expected records validate.
4. A restore into a separate workspace succeeds.
5. An independent device can retrieve the intended recovery material.

These establish different facts. A **checksum**, such as SHA-256, helps detect changed bytes. It does not prove the original data was correct, and it does not encrypt readable notes.

In our project, an iPad's ability to open a backup manifest was recorded separately from restoring a downloaded database. This precision prevents a partial observation from becoming an overstated recovery claim.

## Scheduled portable archives

The recorded computer setup has monthly cumulative portable exports for the owner account, using `America/Detroit`, with the first due boundary January 1, 2027. The selected retention choice is keep all portable archives. These settings are a dated checkpoint, not an instruction to change your schedule.

The Mac worker must be running. If it sleeps across a boundary, it can later capture one current cumulative archive. It cannot recreate the exact contents that existed during every missed period. The public/local-only and cloud preview browser paths offer reminders and manual downloads rather than unattended exports while closed.

Scope matters: a server archive omits drafts and edits not yet accepted by that server. A browser archive cannot claim to include all server history it has never downloaded. Our server protocol also lacks original note timestamps; server exports label capture-time timestamps accordingly. Read [the portable-export specification](../docs/PORTABLE_EXPORTS.md) before interpreting an archive.

## Try reviewing a recovery plan

Suppose the cloud database becomes unavailable tomorrow. Does an existing Mac backup automatically contain the new cloud notes? **Answer:** No. It protects its source dataset. Before migrating personal notes, the cloud path needs its own verified export/backup and isolated restore.

A **restore drill** restores into an unused destination and checks results while the working service remains intact. Do not learn recovery by overwriting the only live copy. A real cutover also needs account/session handling and client reconciliation, including the correct service epoch.

Further project instructions: [backup recovery](../docs/BACKUP_RECOVERY.md) and [destination copies](../docs/BACKUP_COPIES.md).

Continue with [testing and debugging](11-testing-and-debugging.md).
