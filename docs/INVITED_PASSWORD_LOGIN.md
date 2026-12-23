# Invitation-only Calendar182 login

December 16, 2026. Local implementation; not deployed. No live database migration, credential provisioning, invitation delivery, plan upgrade, or GitHub access change has occurred.

## Behavior

- Testers register with a private single-use invitation, username and password. They do not need GitHub accounts or SQLite Cloud dashboard accounts.
- Usernames use 3–32 English letters, digits, underscores or hyphens, beginning with a letter; spaces and Chinese characters are not accepted. Original capitalization is preserved for display. Sign-in and uniqueness checks are case-insensitive: `Calendar182` and `calendar182` refer to the same account. Passwords are 15–128 characters; passphrases/spaces are allowed.
- Existing GitHub sign-in and its account namespaces are retained. The owner administers invitations/recovery through the existing GitHub login, using an explicit separate owner-ID configuration.
- Calendar identities use random opaque `c182-…` IDs. Notes, settings, outbox and history remain scoped to the authenticated account and backend. No existing data is automatically moved into a new identity.
- Sessions retain the existing one-hour lifetime. Reauthentication requires the same identity and service epoch before resuming pending work.
- Registration requires an explicit subsequent sign-in. Forms clear password fields after submission; credentials never enter URL parameters, browser storage, application logs, or GitHub requests.
- The feature is disabled unless `PASSWORD_LOGIN_ENABLED=true`. Administration also requires `PASSWORD_ADMIN_GITHUB_IDS` containing explicitly authorized numeric GitHub IDs. The existing GitHub allowlist remains separate.

## Passwords and recovery

Passwords use native Web Crypto PBKDF2-HMAC-SHA256 with 600,000 iterations and a random 32-byte salt. Unsupported runtimes fail closed; there is no lower-cost fallback. This work factor follows [OWASP password-storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

Invitations expire after 24 hours. Recovery codes expire after 30 minutes. Only hashes of codes and bearer sessions are stored. Both IP and username attempts are rate-limited. Owner issuance is separately rate-limited. User passwords are never visible to the owner.

Recovery is owner-assisted for this testing phase; no email provider or automatic email recovery is connected. The tester contacts the owner privately. The owner verifies their identity by an agreed independent channel, then issues a code for that exact username. The tester chooses the replacement password. Do not send passwords to the owner or put codes in shared URLs.

A completed recovery increments the account's credential version, immediately invalidating all earlier password sessions and older recovery codes; it also removes old session records. Even if record cleanup is interrupted, version checks reject old sessions. A recovery code claimed before a later storage failure may require owner reissue; the UI must not report success on a failed request. Disabling an account also denies its sessions immediately.

This is a testing workflow, not open public registration, email verification, MFA, or a full support/recovery service.

## Local review

Build the isolated application:

```sh
VITE_SQLITE_CLOUD=1 VITE_SQLITE_CLOUD_API=http://127.0.0.1:8781 npm run build -- --mode password-preview --base=/ --outDir /tmp/calendar182-password-preview
node tools/password_preview.mjs
```

Open http://127.0.0.1:8781/ . The page clearly identifies an isolated local preview. Use fictional data and test-only passwords.

1. Open **Open local owner test workspace**. This creates a synthetic owner session in the local development harness only. It is not real GitHub authentication and is never part of the deployed Worker.
2. Expand **Owner · Invitations and recovery** and choose **Create invitation code**. Retain the code privately; it is displayed once.
3. In another browser profile/private window, open the same local address. Choose **Have an invitation?**.
4. Enter the code, a test username, and a test-only password. Confirm the password and create the account.
5. Sign in. Check the dedicated Shensha settings page, initialize fictional pillars, save settings and notes, and verify the owner does not see the tester's data.
6. Repeat with a second invitation and a separate test username for two-tester isolation.
7. For recovery, use the local owner panel to issue a recovery code for the exact username. In the tester login screen choose **Recover account**, enter the code and a replacement test password, then sign in again.

The local harness binds to loopback only and uses `/tmp/calendar182-password-local/test.sqlite` (private directory/file permissions). This is a separate test database, not SQLite Cloud or the existing local profile at port 8770. Its synthetic owner shortcut must never be published or exposed on a public interface. The data survives harness restarts while the `/tmp` database exists, but `/tmp` is not durable backup storage.

## Before hosted testing

- Back up and review the target database; apply `prototype/sqlitecloud/migrations/001_password_accounts.sql` and then `002_username_display.sql` once each. The local harness automatically adds the display-name column to its existing test database. It creates separate authentication tables without changing notes/settings, existing sessions, or the service epoch.
- Review owner IDs and keep the password feature off until schema/runtime verification is complete. No configuration is enabled by default in the checked-in live Worker configuration.
- Verify the deployed runtime supports 600,000 native PBKDF2 iterations and that registration/login fit the permitted free-tier runtime limits under realistic load. Local Node and workerd success is not proof of hosted compatibility or capacity. Cloudflare's default iteration cap has been a known limitation: [upstream discussion](https://github.com/cloudflare/workerd/pull/7550).
- Do not reduce the password work factor or enable paid resources to bypass that gate. If the current free host is unsuitable, choose a compatible authentication backend before inviting remote testers.
- Release compatible frontend and backend versions to an isolated testing destination. Retain the owner's GitHub login and existing workspace.
- Verify real HTTPS access, registration, account separation, recovery, backup, and at least two independent-device sessions. Mainland-China connectivity is a separate physical test requirement.
- Rollback can turn `PASSWORD_LOGIN_ENABLED` off, preserving all data and GitHub access. Code rollback does not restore data or make password users accessible to older clients.

## Verification

Automated coverage includes feature-off behavior, owner authorization, hash-only storage, single-use/expired codes, concurrent registration, normalization, incorrect/unknown login, CSRF/origin rejection, rate limiting, isolated settings, disabled-account rejection, recovery, old-session revocation and old recovery-code invalidation. Client tests check opaque IDs, credential-free storage, and rejection of mismatched reauthentication.

The browser test uses isolated real password hashing/SQLite with synthetic owner identity. It exercises owner invitation UI, registration, login, notes synchronization/isolation, session expiry/reauthentication, recovery and narrow-screen layouts. The runtime checker also exercises the bundled Worker with synthetic Weblite responses. None of these tests logs into a live service.

Final local validation: 47 unit tests and 16 backend tests passed; lint, TypeScript, frontend/Worker builds, password-login browser flow, preserved GitHub-login browser flow, and local bundled-workerd checks passed. The live service was not used.

December 18: legacy accounts only stored lowercase, so their original capitalization cannot be reconstructed automatically. On the first successful sign-in after migration, enter the preferred capitalization; it is retained for future display. The reconnect username field allows editing, while the returned account ID must still match the existing workspace. Changing only the typed case on subsequent sign-ins does not rename the saved display spelling.
