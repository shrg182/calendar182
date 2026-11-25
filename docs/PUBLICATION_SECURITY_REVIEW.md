# Account and security review

Date: 2026-11-25. Status: review complete; deployment/account scope awaiting owner answers. No authentication implementation or provider activation authorized by this document.

## Recommendation

Supabase is not required by the existing computer-sync architecture: the current Python service stores notes, settings and sessions in SQLite. Avoiding a hosted database is feasible; avoiding all persistent identity and recovery state is not a useful goal for this synchronized application. Browser-only local notes can run without registration, but that does not authenticate access to synchronized notes or protect against someone using the same browser profile.

Preserve the current service and data during the decision. Do not launch the shared test-token login as production authentication. Separate publication of a public calendar from publication of private-note synchronization: a static public calendar can keep notes local, while production synchronized accounts require the gates below.

## Options

| Option | Fit | Responsibility and tradeoffs |
| --- | --- | --- |
| No accounts, browser-local notes | Public calendar with local personal use | No cross-device synchronization; browser/profile access and backup loss remain relevant. |
| Computer backend with established authentication library | Owner-only or invited users | No hosted database dependency; identities, credential verifiers, sessions and recovery state can live in SQLite. We operate enrollment, recovery, abuse prevention, updates, uptime and HTTPS. Avoid building cryptographic login primitives ourselves. |
| Independent managed identity provider with current notes backend | Public or invited synchronized accounts | Provider handles identity flows; backend must verify tokens and bind immutable identity to account ownership. Notes need not move to the identity provider. Adds provider availability, pricing and privacy dependencies. |
| Supabase Auth | Integrated managed account option | Offers password, passwordless and federated login. Requires deliberate identity/data integration and recovery design; choosing it does not automatically require migrating notes, nor guarantee low sync traffic. |

Supabase capabilities are documented in its [Auth overview](https://supabase.com/docs/guides/auth). The [changelog](https://supabase.com/changelog.md) was reviewed; no Supabase code or CLI is being changed in this review. No pricing or quota estimates have been verified.

## Conditional first-publication plan

For owner-only home use, prefer restricted enrollment with a well-maintained authentication implementation and trusted HTTPS, without adding Supabase solely for login. For open registration or remote access, evaluate a managed identity provider against operating authentication ourselves before choosing a provider. Invitation-only is a useful initial scope if multiple people need accounts. These are recommendations, not a final scope decision.

Owner questions remain pending: (1) owner only, invited users or anyone can register; (2) home-network only or access from anywhere. An unanswered question is not approval for open enrollment, Internet exposure or a provider subscription.

## Required publication gates for private synchronized data

- Trusted HTTPS on actual target devices and a stable origin; do not publish private login over the current plain HTTP test address. Document hosting, remote access and service availability separately.
- Replace generated shared test tokens with individual identities. Define enrollment, verification, account recovery, credential rotation and device/session revocation before enabling registration.
- If passwords are supported, use maintained password hashing and recovery mechanisms; if passkeys/federated login are selected, define additional-device enrollment and lost-device recovery.
- Verify authorization on every notes/settings/history/backup route with stable server-side account ownership. Test account isolation and rejected cross-account identifiers.
- Use secure session handling, CSRF/origin protections, expiry, logout/revocation, rate limits and reauthentication for sensitive account changes. Avoid leaking whether an account exists in login/recovery responses.
- State where notes and birthday data reside, who can access them, retention and account-deletion behavior, and how history/backups age out. Do not describe existing readable SQLite/JSON files as encrypted or end-to-end encrypted. Protect backup destinations and exclude credentials from exports.
- Keep logs free of note contents, credentials and session tokens; provide useful failure status. Test expired sessions, offline edits, recovery and safe account changes without losing drafts/pending operations.
- Perform independent-device backup retrieval and a separate recovery drill before claiming off-computer disaster recovery.

These gates follow [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) and [session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). They are implementation/acceptance requirements, not a claim that the current prototype satisfies them.

## Scope preserved

Scheduled portable exports and automatic four pillars/Shensha are deferred until after publication. Existing hourly snapshots continue. No cloud account was created, no provider connected, no live credential or trust setting changed, and no production site deployed by this review.
