# Read or review this development version on another computer

Development branch: `dev/invited-login-preview`.

This branch contains the accepted Shensha settings milestone and the invitation-only Calendar182 login implementation. Pushing this branch does not trigger the repository's main-branch website deployment. The published calendar and live database are unchanged.

## Read on GitHub

Open https://github.com/shrg182/calendar182/tree/dev/invited-login-preview and confirm the branch selector shows `dev/invited-login-preview`.

Start with:

- [Invitation login instructions and limitations](INVITED_PASSWORD_LOGIN.md)
- [Review checklist](CALENDAR182_REVIEW_CHECKLIST.md)
- [One-profile Shensha milestone](ONE_TEST_ACCOUNT.md)
- [Primary and backup calendar comparison](PRIMARY_AND_BACKUP_CALENDARS.md)

Relevant source files:

- `src/PasswordLogin.tsx`: invited registration, password sign-in, recovery forms.
- `src/InvitationAdmin.tsx`: owner invitation and recovery controls.
- `prototype/sqlitecloud/passwordAuth.mjs`: password-account backend.
- `prototype/sqlitecloud/migrations/001_password_accounts.sql`: additive authentication migration; review before any hosted application.
- `src/FourPillarCheckPanel.tsx`: pillar input and explicit initialization preview/apply.
- `tools/password_preview.mjs`: local-only test server and synthetic owner shortcut; never deploy this development server publicly.

## Download a separate working copy

With Git and Node.js 24 installed:

```sh
git clone --branch dev/invited-login-preview --single-branch https://github.com/shrg182/calendar182.git calendar182-review
cd calendar182-review
npm ci
```

The repository contains source and documentation, not your personal calendar database, credentials, exported backups, or local test accounts.

To run the invitation-login preview, follow the build/server commands in [the login guide](INVITED_PASSWORD_LOGIN.md). Use fictional data and test-only passwords. Each computer gets its own local test database.

`127.0.0.1` always refers to the computer opening the address. An address such as `http://127.0.0.1:8781/` works on another computer only after its own preview server is started; it does not connect to the original computer's preview.

Remote tester access is a later release step. Hosted runtime/password-hashing compatibility, free-tier limits, database migration review and real connectivity still need verification.
