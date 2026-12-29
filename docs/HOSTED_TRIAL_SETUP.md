# Hosted multiple-entry trial — deployment handoff

Updated December 28, 2026. **Not deployed. No remote testing URL is active.**

## Runtime check result — December 28

An actual temporary Cloudflare Worker was deployed using official Wrangler temporary-account support. Its `/check` request returned HTTP503 with `supported:false` for the required native600,000-iteration password operation. This is an observed hosted failure, not an inference from local tests. Password login remains disabled on Cloudflare; do not deploy the password-account trial to the Worker configuration below. The credential-free probe expires with its temporary account; it contains no accounts, secrets or database connection. Its claim link is not part of this package.

The updated package targets **Node24** instead. A Node HTTP adapter and `prototype/sqlitecloud/render.trial.yaml` prepare a separate Render Free service. The separate Render backend is now live; GitHub Pages and SQLite Cloud retain their roles. The owner provisioned the separate trial database, scoped service credentials and GitHub OAuth application.

### Node deployment path

1. Connect a Render workspace (or another compatible Node24 host). Select only the Free web-service plan; do not attach a paid disk/database. Render Free sleeps after15 idle minutes, and wake-up can take about a minute: [official free-service limits](https://render.com/docs/free).
2. Publish the reviewed source branch to a repository accessible to that host. Use `prototype/sqlitecloud/render.trial.yaml` as its blueprint, or set Node24, build `node --check prototype/sqlitecloud/node-server.mjs`, start `node prototype/sqlitecloud/node-server.mjs`, health `/health`. The adapter listens on0.0.0.0:$PORT and never opens a local SQLite file or synthetic owner route.
3. Provision the new empty SQLite Cloud database/schema and scoped service key described below. Store secrets only in host environment fields. All persistence uses SQLite Cloud because free host filesystems are ephemeral.
4. Register a separate trial owner GitHub OAuth app with the actual Node-service `/auth/callback` URL; set public client ID and private secret. `BACKEND_URL` defaults to Render's `RENDER_EXTERNAL_URL`; set an explicit HTTPS value on other hosts. Use the actual assigned URL, not the illustrative name below.
5. Keep `PASSWORD_LOGIN_ENABLED=false` initially. Test owner sign-in/database/session, then enable password login on the isolated Node service and complete fictional invitation/registration/sign-in/recovery before sharing invitations. Do not expose the trial to testers until this acceptance passes.
6. Rebuild with `TRIAL_BACKEND_URL=https://ACTUAL-SERVICE.onrender.com npm run build:hosted-trial`, then publish `site/` under the separate trial path. Confirm two physical devices using the acceptance checklist below.

The Node adapter strips caller-supplied Cloudflare IP headers and rate-limits using the socket address. Behind a shared proxy this is a stricter shared bucket; it is suitable for a small invited trial but must be revisited for a larger release. Legacy and multiple-entry backup restores remain separate transactions; a failure should be checked before retrying.

## Prepared destinations

These are proposed destinations, not claims that resources exist:

- Site: `https://shrg182.github.io/calendar182/trial/`
- API: `https://calendar182-trial.onrender.com`
- Separate new database: `calendar182_remote_trial.sqlite`

The regular site, existing `/cloud/` application, `calendar182-sync` Worker and `calendar182_cloud_test.sqlite` database are excluded. Local 8782 accounts/data are not copied. Testers register new invited accounts in the hosted database. Import notes/settings only deliberately after export/restore verification.

## Deployment package

Run `npm run build:hosted-trial`. The ignored `private-transfer/hosted-trial-package/` contains:

- `site/`: built current app, hosted-trial mode; multiple entries enabled automatically; no synthetic owner shortcut.
- `worker.mjs`: production backend bundle with invitation/password and entry-v2 support.
- `wrangler.toml`: isolated proposed Worker configuration; password feature deliberately disabled pending validation; contains no secrets.
- `new-empty-database.sql`: complete schema for a NEW EMPTY database. Do not apply the fresh schema and numbered migrations together.
- `password-runtime-probe.mjs`: temporary, credential-free native password compatibility probe.
- `readiness.json` and this handoff.

Override `TRIAL_CLIENT_URL`, `TRIAL_BACKEND_URL`, `TRIAL_DATABASE` for a different isolated destination. Existing cloud destinations are rejected. Building does not deploy, register an OAuth app, create a database, enable a paid plan or publish data.

## Historical Cloudflare gate — failed; use Node path above

Cloudflare's [Free limits](https://developers.cloudflare.com/workers/platform/limits/) currently list 10 ms CPU per HTTP request. The native PBKDF2 iteration limit also has an [open upstream issue](https://github.com/cloudflare/workerd/issues/1346). Local Node/workerd success does not establish hosted compatibility.

In an authenticated Cloudflare session, create a disposable probe Worker on the existing free plan using `password-runtime-probe.mjs`, then call `/check`. No database credentials or real password are needed. A failure or CPU-limit error blocks password login. A success is only the first check: repeat actual synthetic registration/sign-in/recovery on the hosted service and verify runtime metrics. Do not lower the password work factor or enable a paid plan to make the check pass. If this host cannot run it, choose a compatible backend before provisioning remote tester accounts. Remove the disposable probe when finished.

## Historical Worker provisioning reference — superseded by Node path above

1. Create the separate empty SQLite Cloud database above. Apply `new-empty-database.sql` once. Verify tables and the service epoch. No local/test personal notes are uploaded.
2. Create a database-scoped service identity/key with only the application's necessary read/insert/update/delete access. Put it directly into the trial Worker as `SQLITE_CLOUD_API_KEY`; never paste credentials into chat, Git or frontend environment variables.
3. Register a separate trial GitHub OAuth application for the owner only. Callback: `https://calendar182-trial.onrender.com/auth/callback`. Enter its public client ID into the trial config; store its secret privately as `GITHUB_CLIENT_SECRET`. Testers use Calendar usernames/passwords, not GitHub.
4. Deploy only `calendar182-trial`, leaving the existing Worker untouched. Invocation URL logging stays off. Verify HTTPS, allowed origin, session and database access with the owner.
5. After real runtime registration/login/recovery succeeds, enable `PASSWORD_LOGIN_ENABLED=true`. Keep owner IDs restricted to `30032890`; create invitations through the real owner sign-in. Never publish the local harness or `/local-test-owner` shortcut.
6. Upload `site/` at the exact trial site path, preserving the regular site's files. Confirm backend `CLIENT_URL` matches. The existing Pages workflow currently deploys the normal site; the trial package is deliberately not added to automatic production publishing.

## Two-device acceptance

Use fictional notes and test-only passwords in regular browser windows:

1. Device A registers from a single-use invitation and signs in.
2. Device A saves two entries for one date and Chart settings.
3. Device B signs into the same account, receives all entries/settings, edits one entry and saves; A receives the update.
4. Close and reopen both browsers. Verify saved entries remain and expired sessions reconnect to the same account.
5. Verify tester B cannot see tester A's data.
6. Export notes backup, verify its multiple-entry count, and import in a separate test workspace. Repeat with Chart settings.
7. Test offline save/reconnection, deletion/history, conflict behavior and recovery. Report physical-device results separately from automated browser tests.

## Published trial — December 28, 2026

- Frontend: https://shrg182.github.io/calendar182/trial/
- Backend: https://calendar182-trial.onrender.com
- Pages release: `6e4915c1085270070c55497cd3f70e84cef95d24` on main; only the Pages workflow changed. It builds the existing normal/root and cloud pages from main, then adds trial source pinned to `bd84858d211243ae9798694004ac11e529e2224d` under `/trial/`.
- GitHub Actions run `52430478812` completed successfully. Root, cloud and trial HTML return HTTP 200; trial assets return 200 and reference the separate Render backend.
- Backend health returns 200/configured; auth options report password login disabled. Owner auth/start reaches GitHub with the Render callback. This does not establish completed owner sign-in, sessions or full synchronization acceptance.
- Separate database initialization produced 11 application tables. No local accounts or notes were migrated.

Next: owner opens the trial page and signs in with GitHub. After confirming the owner session, enable password login on the isolated Render service for controlled invitation/registration/login/recovery checks. Complete those checks before inviting testers, then follow the two-device checklist above. Local testing accounts do not automatically exist on the hosted service.
