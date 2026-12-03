# 11. Testing and debugging

“It worked once” is useful evidence, but software also needs to behave correctly when requests fail, devices disagree or storage becomes unavailable. Testing turns specific expectations into repeatable checks.

## Different checks answer different questions

| Check | What it examines here | What it does not establish alone |
| --- | --- | --- |
| Type checking | Whether TypeScript usage fits its declared types | Whether a cloud response is truthful or correctly shaped |
| Lint | Configured coding mistakes and suspicious patterns | Complete correctness |
| Unit/logic tests | Small pieces with controlled inputs | A whole physical-device experience |
| Integration tests | Storage, API and sync parts working together | All hosted-provider behavior |
| Browser tests | The app's actual controls and browser storage | Every Safari/iPad version or network |
| Build | Whether deployment output can be produced | Whether it was deployed and configured |
| Hosted acceptance | Real login, provider requests and devices | Future reliability under every failure |

Our project uses Node's test runner for TypeScript tests, Python's unittest tools for the computer backend, and Playwright-driven Chrome/WebKit checks for browser behavior. A **fixture** supplies repeatable input data. A **mock** or injected dependency substitutes a controlled response for a real external service.

## Read a meaningful test

Open [`tests/batch-notes.test.ts`](../tests/batch-notes.test.ts). Its purpose is to verify grouped saves and retained history/outbox behavior. Open [`tests/cloud-browser.cjs`](../tests/cloud-browser.cjs) and find the part that simulates offline work.

The cloud browser harness uses the real interface and local database protocol, with simulated GitHub identity responses. It therefore checks much more than a drawing of a login button, but it does not prove that real GitHub consent and the hosted SQLite account are configured correctly.

**Fault injection** deliberately creates a controlled failure. Examples include a failed storage transaction, a lost acknowledgement or an unavailable export destination. The interesting result is whether drafts, queues and previous backups survive correctly. That is stronger than merely checking that an error message appears.

## A test can be stale too

Calendar changed so that one tap selects a date and a second tap opens Day. An older browser test still assumed one tap opened the editor. That test needed to use the intended interaction.

A failing test is a finding to investigate, not an instruction to weaken assertions until it passes. Determine whether the application or the test expectation is wrong. Preserve the requirement either way.

## Debugging a failed connection

Work through the layers:

```text
Address → DNS/host reachability → TLS → HTTP response
        → authentication → permissions → data/protocol → interface
```

A timeout is different from HTTP 401. A 401 shows that a server answered but rejected authentication. A 200 health response proves only what that health route checks. Changing a database password is not a sensible first response to a wrong LAN IP address.

**Logs** record diagnostic events. **Metrics** summarize counts, latency or errors. Keep credentials and note contents out of logs. For the new Worker, invocation-log collection was excluded by owner approval because callback URLs can contain temporary login codes; application logging remains a separate setting.

## Try a small read-only investigation

1. Read the `scripts` section of [`package.json`](../package.json).
2. Find which command invokes `tsc`.
3. Read [`tests/labels.test.ts`](../tests/labels.test.ts) and identify the year its exhaustive fixture covers.
4. Read [`worker.test.mjs`](../prototype/sqlitecloud/worker.test.mjs) and find one rejected cross-account request.

Expected answers: type checking uses `tsc -b`; the exhaustive lunar/term fixture covers 2026; a session for one account must reject a conflicting account header. Passing those tests does not establish all-year calendar accuracy or completed hosted login.

For optional test execution after dependencies are installed, `npm test` and `npm run test:cloud` use isolated test data. Browser harnesses require their additional runtime and temporary ports; follow the project's setup instructions rather than copying every browser command indiscriminately.

Continue with [dates and calendar rules](12-dates-and-calendar-rules.md).
