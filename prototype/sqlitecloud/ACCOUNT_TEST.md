# Authenticated evaluation setup

December 2 update: the China gate below is historical. Owner authorized outside-China GitHub-login implementation and preparation of a free Cloudflare setup. See [current setup](../../docs/GITHUB_SQLITECLOUD_SETUP.md). The new Worker uses server-side account authorization with a private database-scoped key; it does not claim access-token RLS verification from this older fixture. No new real tokens or keys were created.

On hold November 27: owner reports mainland-China connection failure. Do not proceed with temporary-token creation or integration until this connectivity gate is resolved and the candidate is reconsidered. The procedure below is retained for a possible later evaluation.

Status: fixture executed in isolated `calendar182_eval.sqlite`; administrative update/reload persistence verified. RLS enabled and the four policies below deployed through the dashboard. User-token isolation tests not yet executed. Temporary-token creation requires action-time browser approval. Do not share keys in chat or commit credentials. The gateway URL alone grants no administrative access.

1. Create a new disposable database named `calendar182_eval.sqlite`; leave the existing auth, edge and sample databases untouched. Run `fixture.sql` in that database only. This is a test schema, not a production migration or sync implementation.
2. In its dashboard RLS settings, enable policies on `calendar182_eval_notes`. Proposed policies below follow the vendor's [RLS documentation](https://docs.sqlitecloud.io/docs/rls). Verify against the current dashboard before applying.

| Operation | Policy expression |
| --- | --- |
| SELECT | `user_id = auth_userid()` |
| INSERT | `NEW.user_id = auth_userid()` |
| UPDATE | `OLD.user_id = auth_userid() AND NEW.user_id = auth_userid()` |
| DELETE | `OLD.user_id = auth_userid()` |

3. Through the documented access-token API in Weblite, obtain short-lived tokens with user IDs `calendar182-eval-a` and `calendar182-eval-b`. Keep minting credentials on the server only. These synthetic identities test authorization; token creation is not an end-user registration/recovery system. Do not test RLS using an API key: vendor documentation says API keys bypass it.
4. Use dashboard Test RLS separately as A and B. A must see only `eval-note-a`, B only `eval-note-b`. Also execute actual authenticated SQL/API requests, using the exact request contract shown in this project's Weblite documentation; do not infer correctness solely from a dashboard preview.
5. For A, test SELECT/UPDATE/DELETE explicitly targeting `eval-note-b`; B's record must remain unchanged. Test inserting a row owned by B and changing A's existing row's `user_id` to B; both must be rejected or have no effect. As an administrator, verify both fixture rows afterward. Missing-token and expired-token requests must not expose rows. Repeat with identities reversed. Record status and affected-row counts, never token values.
6. Test persistence of an authorized edit from A in a second session using A's identity. This establishes remote read/write persistence only; offline queueing, CloudSync replication, conflict ordering and Calendar UI integration still require separate tests.

Cloud SQL was executed only in the isolated evaluation database as recorded above. No CloudSync enablement, role changes or credential creation has occurred. Production authentication and migration remain separate work.
