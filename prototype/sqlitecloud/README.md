# SQLite Cloud evaluation

Prepared November 27, 2026. Existing cloud project accessed through the signed-in native Chrome UI; isolated synthetic database created. No personal data migrated. This is a separate evaluation, not an application integration.

## GitHub-login cloud preview — December 2

Owner authorized proceeding with GitHub sign-in and chose preparation of a free Cloudflare setup (no Cloudflare account yet). A separate cloud UI and Worker now implement login/session handling, account-scoped notes/history/settings sync, pause/retry and portable recovery. See [setup and verification](../../docs/GITHUB_SQLITECLOUD_SETUP.md). Local tests use synthetic identities/storage; no real GitHub OAuth app, scoped cloud key, hosted Worker or personal-data migration exists yet. The existing free SQLite Cloud project was awakened; a harmless Weblite `SELECT 1` confirmed the current binding/result contract. The new cloud schema has only been prepared locally, not uploaded or applied remotely.

The November 27 hold below is historical and superseded for outside-China development by the owner's December 2 instructions. China testing remains deferred. The current Mac service and iCloud exports remain in use. Public Pages remains local-only until a reviewed deployment change.

## Current priority — December 2

Owner deferred China connectivity until the main Calendar182 setup is working reliably. The failed China test below no longer blocks outside-China architecture evaluation of GitHub Pages + SQLite Cloud. It remains undiagnosed and must not be described as resolved. Secure login/token lifecycle, tested account isolation, sync-protocol integration and recovery remain required; no new cloud connection, data migration or deployment is implied by this clarification. Existing free-only budget and current computer/iCloud recovery copies remain in place.

## Mainland connection failed — November 27

Owner reports the SQLite Cloud test connection in China failed. The tested endpoint, network, error and failure stage have not yet been supplied; the cause is undiagnosed. This result fails the current mainland connectivity gate and takes precedence over successful probes outside China. It does not establish failure on every Chinese network.

Historical November 27 hold (superseded for outside-China work December 2): hold further token creation and integration work for this candidate. No temporary user tokens were created. Reconsider only with successful in-region evidence; provider selection remains open. Preserve the isolated fixture and existing Calendar service/backups. Next deployment evaluation must cover the complete frontend, authentication, sync API, database and recovery path on actual mainland networks.

## Authenticated dashboard checkpoint — November 27

Native Chrome automation worked even though the browser-tab connector was unavailable. Created `calendar182_eval.sqlite` in the existing project, executed `fixture.sql` and confirmed two synthetic Chinese-text notes. Updated A's note to `测试笔记 A — updated synthetic only`, revision 2; B remained revision 1. A full dashboard reload independently read both persisted rows (displayed read time 117 ms). These requests used the owner's administrative dashboard session, so they do not establish user isolation or CloudSync.

Enabled RLS only for `calendar182_eval_notes` and deployed all four owner policies from `ACCOUNT_TEST.md`; dashboard reported Policies Deployed. No test tokens were created. The Test panel requires an access token. Next: obtain action-time approval for creating temporary synthetic-user tokens, inspect the current token contract/expiry options, then test separate-user authorization. Existing auth/edge/sample databases, live Calendar service, credentials, CloudSync and backup settings were not changed. Administrative persistence passed; RLS behavior, offline sync and China acceptance remain pending.

## Initial gateway observation — November 27

Owner supplied the existing project's Weblite gateway. An unauthenticated curl GET to `https://cpoixs1gok.g4.gateway.sqlite.cloud/v2/health` returned HTTP 200 in approximately 97 ms with successful TLS certificate verification from the execution environment, after network sandbox escalation. The response identifies gateway version 1.0.989. This checks gateway health only, not database-node availability, authentication, sync, or mainland-China access. The earlier Python probe returned transport errors even outside the sandbox; do not treat those errors as proof the service is unavailable. Its transport compatibility needs investigation before relying on it for tester results. Use a browser or curl for the first mainland check.

The owner's dashboard screenshot lists the project in `us-east-2`, with free Hosting and CloudSync plans. CloudSync was disabled for the selected sample database `chinook.sqlite`. No application integration or cloud settings were changed.

## Decision under test

Use one synchronization service if SQLite Cloud passes. Defer Baidu Netdisk and Quark Drive adapters while evaluating it. Preserve existing service backups and portable JSON export/import; an independent recoverable copy remains useful even with one primary provider. Do not delete existing backups or retire the current backend before migration and rollback are verified.

## Prerequisite

Create or select an isolated SQLite Cloud test project, record its actual region and plan limits, and confirm costs before provisioning paid resources. Use synthetic accounts and notes only. Keep privileged keys server-side and outside Git; do not paste them into chat. A public project gateway hostname is enough for the first connectivity probe. Full application testing needs a reviewed server integration and user-scoped authentication; it is not supplied by this probe.

## Connectivity probe

The probe now uses system curl rather than Python urllib. Three subsequent credential-free health checks returned HTTP 200 in 94–99 ms (median 95 ms) with certificate validation enabled. This resolves the probe transport issue for this execution environment; it is still not China evidence. Curl configuration files, proxies and redirects are disabled to measure direct access.

Run with Python 3 from the repository root on a mainland-China computer, without a VPN. Repeat on home broadband and mobile tethering, at different times. Probe the actual hosted app and actual project gateway separately. Do not use the vendor marketing site as a substitute.

```sh
python3 prototype/sqlitecloud/probe.py https://YOUR-PUBLIC-PROJECT-HOST/ --network mainland-broadband
```

The probe sends up to ten unauthenticated GET requests by default, validates TLS, follows no redirects, reads no response bodies, and prints a JSON summary. It sends no notes or credentials. HTTP 401/403/404 means an HTTP server answered, not that login or database access works. DNS/TLS/timeouts count as transport failures. A successful probe is only a first gate; it does not prove sustained reliability or access across all Chinese networks. Review network labels before sharing output.

Authenticated synthetic-data setup is prepared in [ACCOUNT_TEST.md](ACCOUNT_TEST.md) with a non-destructive [SQL fixture](fixture.sql). Cloud execution is pending authenticated access; do not mark these checks passed from the health response. Run local harness checks with `python3 -m unittest discover -s prototype/sqlitecloud -p 'test_*.py'`.

## Full acceptance after connection

Use synthetic users A and B and two isolated browser profiles for A. Keep results separate from the live calendar.

1. Load the app and all required assets from mainland networks; complete login, token refresh, logout, and account recovery. Record region, network, time, failures, and latency without credentials or note contents.
2. A saves a synthetic note and Shensha settings on device 1; device 2 receives both. Reload and verify persistence. Repeat with Unicode Chinese text and deletion/history.
3. Edit offline, reload, reconnect, and retry an interrupted save. Confirm queued edits and drafts survive. Repeat competing edits and verify the Calendar182 latest-successful-sync policy and recoverable history. Vendor conflict resolution must not silently replace our policy.
4. Verify B cannot read, change, delete, or sync A's records, including by submitting A's record identifiers. Confirm sign-out/account switching does not expose cached data or submit A's pending changes as B.
5. Measure request counts and bytes with representative history; unchanged refreshes must not fetch the full archive. Agree on latency and traffic targets before acceptance. Record actual plan costs/limits from current provider information.
6. Export synthetic notes/settings/history and restore separately. Exercise provider backup restore in a disposable database and verify counts/content. Test provider outage and recovery without discarding local work.

Proceed only after these results and the authentication design are reviewed. Historical November 27 status: candidate on hold after owner-reported mainland connection failure. December 2: isolated outside-China implementation is authorized; hosted acceptance and production cutover remain pending.

## Official references checked

- https://docs.sqlitecloud.io/ — database and sync overview.
- https://docs.sqlitecloud.io/docs/rls — row policies apply to access-token users; API keys/admin access bypass these restrictions. Never put an administrative key in the browser.
- https://docs.sqlitecloud.io/docs/backup-commands — configurable continuous backup and restore commands. Verify enabled settings and retained recovery points for the actual project; do not assume backups are active.

No mainland hosting region or mainland availability assurance was verified in this evaluation.
