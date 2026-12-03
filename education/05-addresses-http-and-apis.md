# 5. Addresses, HTTP and APIs

Two pages can look identical while using different storage and servers. The address helps explain which system you are using.

## Read an address in parts

Consider the existing computer-calendar address:

```text
http://192.168.68.52:8791/calendar/
│      │             │    └─ path inside the service
│      │             └────── port
│      └──────────────────── host address
└─────────────────────────── scheme
```

The **scheme** identifies HTTP or HTTPS. The **host** identifies a computer or service. A **port** identifies a listening service on that host. A **path** identifies a resource within the service.

`localhost` and `127.0.0.1` refer to the device making the request. On an iPad, `localhost` means the iPad, not your Mac. A `192.168...` address normally belongs to a private local network. A `.local` hostname can help find a machine on a supporting home network, but it does not make that machine publicly reachable.

## An origin is a browser boundary

An **origin** is the combination of scheme, host and port. These addresses are different origins:

| Address | Why it differs |
| --- | --- |
| `http://localhost:8791/calendar/` | Uses the hostname `localhost` |
| `http://127.0.0.1:8791/calendar/` | Uses a different host spelling |
| `http://localhost:4173/calendar182/` | Uses a different port |
| `https://shrg182.github.io/calendar182/` | Uses HTTPS and a different host |

Changing only `/calendar182/` to another path on the same scheme/host/port does not create another origin. Separate repositories under one `github.io` hostname are not automatically separate browser security boundaries. [MDN's same-origin explanation](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy) defines this distinction.

Calendar182's browser records also have application-specific provider/account namespaces. Both the browser origin and that namespace matter. A change of IP address can leave local-only edits in the old origin even if the new address reaches the same server.

## Requests and responses

**HTTP** is the request/response protocol used between the browser and a server. An **API**, or application programming interface, defines operations software can request. Our sync API includes routes such as:

```text
GET  /api/session
GET  /api/changes?cursor=12&limit=100
POST /api/operations
```

GET reads information. In this API, POST submits an action or edit. The part after `?` contains query parameters. The operation's actual JSON payload goes in the request body; credentials should not be added to the URL.

**JSON** is a text format for structured data. This is an invented operation, not a command to run:

```json
{"id":"example-operation-0001","date":"2026-12-02","text":"Practice note","deleted":false}
```

| Status | Meaning to investigate |
| --- | --- |
| 200 | That request succeeded; examine what it actually checked |
| 401 | Authentication is missing, expired or rejected |
| 403 | The request is forbidden, for example by an origin check |
| 409 | An identity, revision or other consistency check found a conflict |
| 503 | The service is not ready or is temporarily unavailable |

Our new Worker's health endpoint returned 503 while credentials were absent. That demonstrated a guarded endpoint; it did not demonstrate working login.

## HTTPS and CORS

**HTTPS** protects transport and lets the client verify the server's certificate. It does not decide whose notes a signed-in user may read. **CORS** tells browsers which other origins may use a server's responses. Our Worker allows the configured calendar origin; the server still checks authentication and account ownership. CORS is not a substitute for those checks.

## Try it on paper

Compare `http://localhost:8791/a/` with `http://localhost:8791/b/`. Then compare the first with `https://localhost:8791/a/`.

**Answer:** The two paths share an origin. Changing HTTP to HTTPS changes the origin. Neither comparison proves that the pages use the same application database.

Project examples: [`src/cloudClient.ts`](../src/cloudClient.ts), [`src/computerSync.ts`](../src/computerSync.ts), and [the local-address maintenance notes](../docs/STARTUP_AND_HEALTH.md).

Continue with [storage and transactions](06-storage-and-transactions.md).
