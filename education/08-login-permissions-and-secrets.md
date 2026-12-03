# 8. Login, permissions and secrets

Signing into SQLite Cloud or Cloudflare with GitHub lets you manage those services. It does not automatically sign the Calendar182 website into your personal database. Calendar needs an explicit identity and permission flow of its own.

## Three separate questions

| Concept | Question | Calendar182 example |
| --- | --- | --- |
| Authentication | Who is making this request? | GitHub identifies the account |
| Authorization | What may this identity do? | The Worker allows only the invited numeric GitHub ID |
| Account isolation | Which records belong to it? | Every notes query uses the session's account |

Hiding another user's note in the page is not authorization. The backend must reject requests for that user's records, including requests constructed outside the interface.

## OAuth in this project

**OAuth** is a framework for delegated access. Calendar uses GitHub's OAuth authorization-code flow and then calls GitHub to verify the user's identity. The browser does not need to give Calendar a GitHub password. [GitHub documents the web application flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps).

Here is the project's simplified flow; the implementation adds validation, expiry and error handling:

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Cloudflare Worker
  participant G as GitHub
  B->>W: Start sign-in with a browser proof
  W-->>B: Redirect login popup to GitHub
  B->>G: User signs in and reviews authorization
  G-->>W: Return to the registered callback with a code
  W->>G: Exchange code and verify user identity
  W-->>B: Short-lived handoff code to the allowed origin
  B->>W: Exchange handoff using the browser verifier
  W-->>B: Expiring Calendar session
```

The **callback** is the registered return address. **State** binds a callback to the sign-in attempt. **PKCE** uses a random verifier and its SHA-256 challenge to bind the authorization exchange. Our browser-to-Worker handoff has its own verifier as well. You do not need to implement these from memory; read the tested flow in [`worker.mjs`](../prototype/sqlitecloud/worker.mjs) and [`cloudClient.ts`](../src/cloudClient.ts).

## IDs and credentials have different jobs

| Item | What it is | Where it belongs here |
| --- | --- | --- |
| GitHub client ID | Public identifier for the registered app | Public configuration |
| GitHub client secret | Credential used by the backend in the exchange | Private Worker secret |
| GitHub user ID | Stable numeric account identifier | Server allowlist/account mapping |
| Calendar session token | Temporary bearer credential for a Calendar session | Tab storage in this preview; hash on server |
| SQLite Cloud API key | Credential for the backend's database access | Private Worker secret, scoped to the test database |

**Bearer** means possession of the token can authorize requests within its scope and lifetime. **Hashing** produces a one-way check value; storing a session hash avoids keeping the raw session token in the session table. Hashing is not encryption and does not make ordinary notes unreadable.

The preview issues one-hour Calendar sessions. Expiry leads to sign-in again, with account and epoch checks before queued edits resume. Reauthentication can retain an open draft. Explicit sign-out reloads the workspace after a warning, so save or copy drafts first. Revoking a GitHub grant is separate from revoking already-issued Calendar sessions.

## Least privilege

The prepared database role allows reading and changing rows in the isolated test database. It does not need administration or schema changes. A database API key with broad administrator access is not a suitable substitute.

The Worker uses server-side account checks with a private database-scoped key. This is distinct from SQLite Cloud's access-token **row-level security**, or RLS. Vendor API keys bypass those RLS restrictions; we must not claim RLS protection merely because a role exists. See [the vendor's RLS scope](https://docs.sqlitecloud.io/docs/rls).

## Try sorting configuration

Which may appear in a frontend build: the Worker URL, client ID, client secret or database key? **Answer:** The URL and client ID can be public. The two secrets belong on the backend. In Vite, `VITE_` variables are intended for client exposure, so that prefix is not a secret-storage mechanism.

Live credential setup is still governed by [the current handoff](../calendar/HANDOFF.md). This lesson does not authorize creating keys or transferring notes as a learning exercise.

Continue with [hosting and cloud services](09-hosting-and-cloud-services.md).
