# GitHub sign-in and SQLite Cloud preview

Updated December 2, 2026. The separate cloud workspace is published at https://shrg182.github.io/calendar182/cloud/. The main calendar remains browser-local and links to the cloud workspace from Profile → Account. No personal-data migration has occurred. The existing Mac service and iCloud backup/export schedules remain in use. China connectivity is deferred.

## Hosted setup checkpoint — December 2


### Current live acceptance — supersedes the preparation details below

Both private Worker secrets were installed by the owner and verified by name/type only. A dedicated `calendar182_worker_svc` user has only `calendar182_worker_test`, scoped to all tables in `calendar182_cloud_test.sqlite`. Its private API key is stored as the Worker secret `SQLITE_CLOUD_API_KEY`; the admin API key is not used. Invocation logging remains excluded. `/health` returns configured:true but deliberately reports storageVerified:false; actual `/auth/start` succeeded with HTTP 302 after the correct database key was installed.

Owner authorized Calendar182 on GitHub, with public-profile access only and no repository/email scope. Actual sign-in and a second separately authenticated tab succeeded as the allowed owner. A temporary note was created and updated in the live cloud app. The first tab retained its unsaved draft while the second saved an update. SQLite Cloud Studio independently verified two accepted note revisions and saved Shensha zone UTC. Cleanup used ordinary app Save to retain a deletion marker/history and restored the zone to blank; a final read-only server query verified three retained note versions, deleted=1 and an empty zone. Normal sign-out returned the tested session to the login screen. No personal notes, Mac service data, or other databases were changed. The two tabs share browser storage; this is not an independent-device synchronization claim. Physical phone acceptance remains required.

`npm run build:pages` builds the ordinary calendar at the existing root and a separate cloud app under `dist/cloud`. Pages deploys both. The cloud service worker's scope is `/calendar182/cloud/`; it does not control the main local calendar. Private secrets never enter either artifact. The cloud entry is owner-only preview access; production migration still requires the recovery gate below. No provider backup/independent export restore, physical mobile or real denied-second-GitHub-identity test has been claimed. Local automated tests cover isolation, offline replay, expiry, immutable retries, settings CAS and portable restoration.


### Using the cloud preview on iMac and phone

1. Open https://shrg182.github.io/calendar182/cloud/ on both devices, or follow Profile → Account → Open cloud calendar from the main site.
2. Sign in with the same allowed GitHub account (`shrg182`). Login to the SQLite Cloud management dashboard is not needed on the phone.
3. Create a short test note on a previously empty date and Save. Leave both pages open. The other page should receive saved changes automatically, normally on its next foreground sync (idle polling is about 15 seconds); Sync now can request an immediate check.
4. Edit/Save on the phone and verify the iMac receives it. Unsaved drafts remain private to their tab; resolve/save deliberately if a remote change arrives while editing.
5. Keep using the existing Mac calendar for original personal notes until the migration/recovery gate is completed. The cloud test note may be deleted using clear-and-Save, preserving history. Do not clear browser data as a refresh step.

Cloud sessions currently expire after one hour; use Sign in again with GitHub to resume under the same identity. The cloud workspace supports offline local saves/queued upload, but the physical phone's offline reopen behavior still needs acceptance. The existing Mac iCloud backup jobs do not protect this separate cloud dataset.

### Earlier preparation record (historical)

- Cloudflare account: `d0ba50466ca0d3b5fdc51b25d4f43b51`; current plan Workers Free ($0), verified in dashboard.
- Worker: https://calendar182-sync.ruixing-shi3.workers.dev ; corrected code deployed with no editor diagnostics, compatibility date `2026-06-16` (same feature set available in the tested local runtime). Six public runtime variables are saved and match `wrangler.toml`.
- GitHub OAuth app: https://github.com/settings/applications/4076903 ; owner explicitly approved registration. Public client ID `Ov23liJ2ok9lyh7jSY72`, exact `/auth/callback` URI, no wildcard matching or device flow. No client secret generated yet.
- SQLite Cloud: new isolated `calendar182_cloud_test.sqlite` created and schema transaction applied successfully. Seven `c182_` application tables plus SQLite/provider internal tables were listed. Existing evaluation/auth/edge/sample databases were not modified. No personal notes were migrated.
- Credential-free HTTPS `/health` check returned HTTP 503 with “GitHub sign-in is not configured.” This is the expected fail-closed state before private secret installation, not a successful end-to-end login test.
- Owner approved and saved restricted role `calendar182_worker_test`, test DB only, READ/INSERT/UPDATE/DELETE. SQLite Cloud also displays the derived READWRITE alias for these four permissions; no administration, schema, PRAGMA or other-database permission was selected. This role has not yet been assigned to a new service user/key. The API-key dialog requires a database user; do not choose the existing admin user.
- Owner approved and saved invocation-log exclusion. Worker logs and persisted application logs remain on; “Include Invocation logs” is off, reducing recording of callback URLs. Local `[observability.logs]` matches. See [invocation-log configuration](https://developers.cloudflare.com/workers/observability/logs/workers-logs/).
- Current handoff: Cloudflare's Add variable form is open, Key `GITHUB_CLIENT_SECRET`, Secret checked, Value empty. Owner must generate the client secret at the registered GitHub app and paste/save it directly in Cloudflare. No client secret has been generated or inspected by the agent. After the owner confirms, verify only the secret name/type in Cloudflare; do not read its value. Then prepare a separate restricted SQLite service user and key, with owner participation for credential generation/entry, before hosted acceptance.
- Cloud UI built successfully with the real Worker URL into ignored `prototype/sqlitecloud/calendar-dist`; it has not been published. Existing Pages remains local-only.

## Architecture and scope

GitHub Pages serves Calendar182 → a Cloudflare Worker handles GitHub login and the Calendar sync API → SQLite Cloud stores the accepted notes, settings and session records. The Worker is a small managed backend; no always-running VM is required. GitHub Pages cannot hold either provider secret. The documented SQLite Cloud database edge-function interface requires API-key authorization, so it has not been used as a public login broker.

The owner created a Cloudflare account using GitHub on December 2. Workers Free ($0) was verified in that account. The Worker and approved GitHub OAuth app are registered. Private secret installation, a database-scoped SQLite Cloud key and hosted end-to-end acceptance remain required. Free-plan coverage and current project limits must be checked at activation; no paid upgrade or add-on is authorized. The existing SQLite Cloud project was awakened and a harmless `SELECT 1` verified its current Weblite response/binding contract. Its dashboard reports automatic free-project pause after 12 hours of inactivity; this preview does not defeat that policy or promise uninterrupted availability.

Initial access is restricted to the owner's immutable GitHub ID `30032890` (`shrg182`, verified against GitHub's public user API). Other users are denied; there is no open registration. OAuth requests no repository or email scope. GitHub supplies account identity and its own account recovery; Calendar182 does not collect a GitHub password. Login to the SQLite Cloud dashboard is separate from Calendar login.

## Implemented behavior

- GitHub authorization-code flow with SHA-256 PKCE, short-lived single-use state and an HttpOnly/SameSite=Lax/Secure callback cookie. The cookie is used only in the login popup; API calls do not depend on third-party cookies.
- The callback verifies GitHub's numeric identity. It sends a one-minute, single-use handoff code to the configured calendar origin. A browser-generated verifier is required to exchange the code; the browser checks popup source and origin. No API key or GitHub access token is sent to the calendar browser.
- Calendar sessions last one hour and are reauthenticated through GitHub when expired. Only hashes are stored server-side. Opaque Calendar tokens live in tab session storage, with a separate credential-free identity record for reopening that tab offline. Logout and all-device logout revoke server sessions. Reauthentication checks the original account and service epoch before resuming pending edits. GitHub grant revocation does not by itself revoke an already-issued Calendar session; use Calendar logout-all or remove the allowed ID for immediate server denial.
- The Worker binds all SQL parameters and derives account ownership from the verified session. Every notes/settings/history query is scoped to that account; a conflicting client account header is rejected. This implementation uses a private, database-scoped server API key and server-side authorization. It does **not** claim to enforce SQLite Cloud access-token RLS: vendor documentation says API keys bypass RLS. No arbitrary SQL endpoint is exposed by Calendar.
- Append-only note history, immutable retry IDs, server-accepted revision ordering, incremental pagination, deletion markers and atomic compare-and-swap settings updates preserve the existing protocol. Service epochs detect a restored/replaced cloud dataset.
- Notes, history, outbox and settings use a separate provider/service/account namespace in browser storage. No automatic import of local-only notes or Mac account-a/account-b data occurs. Offline edits remain queued. Cloud sync can be paused/resumed across tabs for that account.
- Portable export/import retains cloud account provenance. The cloud preview offers manual downloads and due reminders, not the Mac's unattended export worker. Browser downloads include only this browser's saved data/history and pending saved operations; they are not a complete server backup. Browser storage and downloaded JSON are readable local data, not an encrypted device lock.

## Files and local checks

- `prototype/sqlitecloud/worker.mjs`: Worker, login, authorization, REST adapter and sync routes.
- `prototype/sqlitecloud/schema.sql`: initialize a new empty test database only. It intentionally fails on preexisting tables; never run it against the live Mac database or existing provider auth/edge/sample databases.
- `prototype/sqlitecloud/wrangler.toml`: public configuration template. It enables no paid bindings.
- `src/CloudStaging.tsx` and `src/cloudClient.ts`: separate cloud workspace and browser login.

Run from the repository root:

```sh
npm test
npm run test:cloud
npm run lint
npm run typecheck
npm run build
npm run build:cloud-worker
```

The single-file dashboard upload bundle is generated at `prototype/sqlitecloud/.wrangler/worker.js`. It contains no real secrets. `.wrangler`, `.dev.vars` and generated cloud app files are ignored by Git. Do not use a `VITE_` variable for any secret.

Build the isolated cloud UI after obtaining the Worker URL:

```sh
VITE_SQLITE_CLOUD_API=https://YOUR-WORKER.workers.dev npm run build:cloud
```

This writes `prototype/sqlitecloud/calendar-dist`, not the live computer bundle or ordinary public `dist`. The normal `npm run build` remains local-only. No deployment script pushes main or replaces the existing service. The `cloud-test` Vite mode permits loopback HTTP only for the local harness; production cloud URLs must use HTTPS.

## Free setup, in order

1. Owner creates/signs into a free Cloudflare account at https://dash.cloudflare.com/sign-up. Account creation/terms acceptance must be completed by the owner. Do not select a paid Workers plan.
2. Reserve a Worker named `calendar182-sync` and record its actual `workers.dev` URL. Keep only a harmless default response until configuration is complete. The Worker must run on the Free plan; verify it before activation.
3. Register a dedicated GitHub OAuth app at https://github.com/settings/applications/new. Use name `Calendar182`, homepage `https://shrg182.github.io/calendar182/`, and callback `https://YOUR-WORKER.workers.dev/auth/callback`. No repository or email permission is needed. Registration/access approval and creation/entry of the OAuth client secret require the owner's participation at that step. Do not paste the secret into chat or Git.
4. In SQLite Cloud, create a **new empty** `calendar182_cloud_test.sqlite` database and apply `schema.sql`, or upload the prepared empty SQLite database after inspecting it. Leave `calendar182_eval.sqlite`, auth, edge and sample databases untouched. Create a dedicated role/key restricted to the new test database and required table operations. This is a security-access grant: review and approve it at action time. The application does not need project-management or token-minting privileges. Test that this key cannot access other databases before using it.
5. Set public Worker variables: `CLIENT_URL=https://shrg182.github.io/calendar182/`, `BACKEND_URL` to the actual Worker origin, `GITHUB_CLIENT_ID`, `ALLOWED_GITHUB_IDS=30032890`, the current dashboard's `SQLITE_CLOUD_GATEWAY`, and `SQLITE_CLOUD_DATABASE=calendar182_cloud_test.sqlite`. The provider dashboard warns that old gateway URLs will be deprecated; copy the current value during setup.
6. Add `GITHUB_CLIENT_SECRET` and `SQLITE_CLOUD_API_KEY` as private Worker secrets. Keep observability/request-body logging off for authentication and note payloads; never put secrets in URLs. Deploy the tested single-file Worker bundle. No secret belongs in the Pages artifact, Worker public variables, repository or chat.
7. Test actual GitHub consent/login, expiry, logout/revocation and rejected identities against the hosted Worker with synthetic notes. Use a temporary frontend served from the configured allowed origin; a staging origin must be configured deliberately. Verify actual SQLite Cloud inserts/RETURNING, immutable triggers, settings CAS, concurrent retries, isolation and restart/recovery. Local SQLite/mocked-provider tests do not establish those hosted behaviors.
8. Review and publish the cloud-enabled Pages artifact only after hosted acceptance. This needs an explicit deployment configuration change: the existing Pages workflow still runs the ordinary local-only build. Use the same GitHub Pages URL on each device for cloud sync. The old plain-HTTP Mac calendar remains a separate backend until a reviewed migration/cutover; it is not silently bridged.

## Migration and recovery gate

First verify the cloud system with synthetic data. Export the current owner data, review destination/account and overlap handling, then import only after approval of that concrete transfer. Keep the Mac database and iCloud snapshots/portable exports. Existing Mac backup jobs do not back up the new cloud database automatically. Configure and verify provider backups and an independent cloud-data export/restore before moving personal notes or retiring the Mac backend. A restored cloud dataset that loses accepted revisions must receive a new `c182_meta.epoch`; old outboxes/drafts remain available for reviewed reconciliation.

For rollback before migration, continue using the existing Mac calendar and ordinary local-only Pages build. After any migration, reconcile edits made on each side before reverting; rolling back UI files alone does not merge databases. Saved credentials and sessions are not recovery data and must not be exported. The preview has no account-deletion UI or automatic cloud-backup scheduler yet.

## Verified checkpoint — December 2

All 40 application tests and six cloud backend test groups passed. Lint/typecheck and ordinary, isolated computer, cloud UI and Worker builds passed. The credential-free Worker bundle also passed session/write/read/origin checks in Cloudflare's local workerd runtime. Chrome and WebKit cross-origin cloud UI suites passed, including isolated portable-data restoration; only Chrome verified actual offline reload. Existing computer two-client and offline/update/session-recovery browser suites passed against a temporary build without replacing the served computer bundle. Visual inspection of the narrow cloud Settings screenshot confirmed fitting controls and truthful cloud/manual-export labels. The existing large-JavaScript-bundle build advisory remains.

The cloud browser harness is `tests/cloud-browser.cjs` and uses the existing external Playwright runtime path convention. It builds an ignored cloud-test UI automatically and starts temporary local servers. `tools/check_sqlitecloud_worker.mjs` uses Miniflare from the existing isolated `prototype/cloudflare` dependency installation (install with `npm ci --prefix prototype/cloudflare` if absent). No real provider credentials are needed by either harness.

## Verification boundary

Application and backend tests use disposable local databases and synthetic GitHub identities. Browser tests run the real app and popup/proof/session code with simulated GitHub responses and a local SQLite service. Chrome tests actual offline reopening; WebKit tests network failure while open because its Inspector blocks network-disabled reloads. Physical Safari/iPad offline reopening and real hosted OAuth/provider writes remain acceptance work.

Official references: [GitHub OAuth flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps), [SQLite Cloud edge functions](https://docs.sqlitecloud.io/docs/edge-functions), [access tokens](https://docs.sqlitecloud.io/docs/access-tokens), [RLS scope](https://docs.sqlitecloud.io/docs/rls), [Workers Free pricing](https://developers.cloudflare.com/workers/platform/pricing/).
