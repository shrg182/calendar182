# 7. Offline work and synchronization

Calendar182 must handle an ordinary situation: you write on one device while another device or the network is unavailable. Reliable sync needs to remember unfinished work and distinguish a retry from a new edit.

## The outbox

An **outbox** is a durable queue of saved edits waiting for server acknowledgement. Here “durable” means saved to the browser database rather than held only in a JavaScript variable; it still needs backup protection against loss of that storage.

```mermaid
flowchart LR
  D[Draft] --> S[Save transaction]
  S --> L[Local note and outbox operation]
  L --> U[Upload operation]
  U --> A[Server accepts and replies]
  A --> R[Remove acknowledged outbox entry]
```

Removing a queued operation after sending it would be too early. The client waits for a matching acknowledgement. If the network fails, the saved queue remains available for retry.

## The lost-reply problem

Imagine this sequence:

1. Device A sends operation `practice-edit-001`.
2. The server commits it as revision 8.
3. The reply disappears before reaching A.
4. Another device saves a newer edit, revision 9.
5. A retries `practice-edit-001`.

The retry must return the original revision-8 acknowledgement. If it created a new revision 10, an old retry could incorrectly become the latest accepted edit.

An **operation ID** identifies one edit. **Idempotency** means repeating that operation does not create an additional effect. Equal note text alone does not establish identity: two deliberate saves at different times may legitimately have the same text.

See the immutable identity rule in [the cloud schema](../prototype/sqlitecloud/schema.sql) and the retry tests in [the Worker test suite](../prototype/sqlitecloud/worker.test.mjs).

## Revisions, cursors and conflicts

A **revision** records server acceptance order. A **cursor** remembers how far a client has read the ordered changes. Incremental reads request only changes after that cursor, rather than repeatedly downloading the whole archive.

For notes, the current protocol uses latest accepted server revision as the canonical order. A late offline edit can therefore become current when it is finally accepted. This is a deliberate ordering rule, not a promise to infer the user's original intention from device clocks. Previous text stays recoverable through history.

For saved Shensha settings, the protocol also checks a **base revision**. If two devices both edit revision 4, the first accepted update advances the state. The second must review the conflict instead of blindly replacing it. This pattern is called **compare-and-swap**, often shortened to CAS.

An **epoch** is the service/data identity used to recognize an incompatible restore or replacement. A cursor of 80 from an old dataset cannot safely be assumed to mean the same thing after a restore lost some accepted revisions.

## Same-browser tabs and other devices

Our tabs coordinate through shared browser storage and notifications, including BroadcastChannel where supported, with fallback mechanisms. Web Locks can serialize cooperating tabs' work. Those browser mechanisms do not send a note to an iPad. Cross-device sync still requires the API and server.

**Service workers** are another separate concept: browser code can cache an app shell so it reopens offline on supported secure origins. Our shell cache excludes API responses and notes. Notes live in IndexedDB. A **Cloudflare Worker**, despite the similar name, runs on Cloudflare's servers. [MDN's Service Worker overview](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) explains the browser mechanism.

Cached files do not guarantee that a browser can run indefinitely in the background or while closed. Our waiting-update behavior also avoids forcing a new shell over an open tab containing drafts.

## Try predicting a failure

The server accepted an edit but the client did not receive its acknowledgement. Should you create a new operation ID to retry? **Answer:** No. Retry the same immutable operation so the server can recognize it. A genuinely new edit receives its own ID.

Explore [`src/computerSync.ts`](../src/computerSync.ts), [`src/shenshaSync.ts`](../src/shenshaSync.ts), [`src/storageSignals.ts`](../src/storageSignals.ts), and [`tools/offline-worker.js`](../tools/offline-worker.js).

Continue with [login and permissions](08-login-permissions-and-secrets.md).
