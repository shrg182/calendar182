# 6. Browser storage and databases

A note can exist in several places at different times. “I can see the text” is not enough to identify whether it has been saved or synchronized.

## Three places in a save's life

| Place | Example in Calendar182 | What it establishes |
| --- | --- | --- |
| In-memory draft | Text currently being edited in a React state object | The open page has the text |
| Browser database | Saved IndexedDB note and pending operation | This browser committed the save |
| Server database | Accepted operation in SQLite | That service accepted the edit |

Our drafts are kept while navigating within the open app. They are not a promise of recovery after closing or reloading the page. Save before doing either. A local save and a successful upload have separate feedback.

## Browser storage tools

**IndexedDB** is a browser database API for structured records and transactions. Calendar182 uses it for notes, retained history and the ordered outbox. It is associated with a browser origin and profile. [MDN introduces IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API).

**localStorage** and **sessionStorage** are simpler key/value interfaces used for other state. In our cloud client, an expiring Calendar session token is kept in tab session storage, while the application stores notes separately. Different storage APIs do not have identical lifetimes or security properties. Browser storage can be cleared or become unavailable; it is not an independent backup.

## SQLite and SQL

**SQLite** is a database engine. The computer service stores data in a local SQLite database. **SQLite Cloud** is a hosted service used by the separate cloud preview. **SQL** is the language used to define tables and read or change records.

Think of a table as organized records with named columns. Unlike a spreadsheet, a database can enforce rules such as “this account and operation ID must be unique.” A **schema** defines tables, columns, indexes and constraints.

This teaching example asks for one account's changes:

```sql
SELECT id, date, text
FROM c182_changes
WHERE account = ?
ORDER BY revision;
```

The `?` is a **bound parameter**. A value is supplied separately from the SQL structure. This avoids treating a note's apostrophe or other text as part of the command. The real Worker derives the account from its authenticated session; the browser cannot choose ownership by typing an account ID into a request.

## Transactions and atomic saves

Suppose you edit seven dates and choose Save once. Writing three dates and then failing on the fourth would leave a confusing partial save. Our [`saveNotes()` implementation](../src/notes.ts) uses one IndexedDB transaction covering notes, previous versions and outbox entries.

**Atomic** means the grouped changes commit together or the transaction aborts. When our save fails, the drafts remain available for retry. SQLite also supports transactional all-or-nothing changes; the local teaching demo uses that property. [SQLite's transaction explanation](https://www.sqlite.org/transactional.html) describes the database guarantee.

A **constraint** is a stored rule. An **index** helps find records efficiently. A **trigger** is database logic run on a defined event. In the cloud schema, an insert trigger rejects reusing an accepted operation ID with different content. The database enforces that rule even if a request handler makes an unfortunate retry.

## Try an isolated database

Use the [in-memory transaction demonstration](practice/README.md#3-run-the-database-demonstration). It creates invented records in RAM, shows a transaction rollback, and demonstrates retry acknowledgement. It opens no project database and makes no network request.

**Check your understanding:** Why save the outbox entry in the same transaction as the note? **Answer:** A saved local note must retain the operation needed to upload it. Committing one without the other could lose the synchronization work.

Code to explore: [`src/notes.ts`](../src/notes.ts), [`prototype/sync/server.py`](../prototype/sync/server.py), and [`prototype/sqlitecloud/schema.sql`](../prototype/sqlitecloud/schema.sql).

Continue with [offline synchronization](07-offline-sync-and-conflicts.md).
