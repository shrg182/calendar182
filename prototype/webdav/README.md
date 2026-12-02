# Shared WebDAV feasibility

November 27, 2026. Nutstore and Other WebDAV server (including Nextcloud) are listed in the compact planned-services UI. No cloud connector is active. One shared WebDAV implementation is intended; do not bundle separate SDKs for each compatible provider.

## Observed browser gate

A credential-free OPTIONS request to `https://dav.jianguoyun.com/dav/`, using origin `https://shrg182.github.io`, method PROPFIND and requested headers authorization/depth/content-type, returned HTTP 401 with Basic authentication challenge and no CORS permission headers. TLS validation remained enabled. This was observed outside mainland China on November 27 (Detroit); it does not establish mainland access or authenticated file access.

Browser preflight carries no app password. Authenticating the later request cannot repair a rejected preflight. Direct public-Calendar access is therefore not viable on this observed route. A same-origin backend relay or a separately verified CORS-enabled endpoint would be needed. A relay must protect credentials, restrict destination access and requests, and meet hosting/free-budget requirements; no relay was deployed or added to the live Mac service.

The [official Nutstore guide](https://help.jianguoyun.com/?p=2064) documents app passwords and currently lists 600 requests per 30 minutes for free accounts, plus a 750-entry response limit with pagination. These are not evidence of an accepted Calendar app or unlimited free transfers. Use bounded backoff and verify current account limits before connection. [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) explains the browser preflight requirement; [RFC 4918](https://www.rfc-editor.org/rfc/rfc4918) defines WebDAV.

## Repeat without credentials

The completed probe subsequently confirmed HTTP 401 for both PROPFIND and conditional PUT preflights. Four local probe tests, TypeScript typecheck and all 33 application tests passed. No authenticated file requests were made.

```sh
python3 prototype/webdav/probe.py https://dav.jianguoyun.com/dav/ --origin https://shrg182.github.io
python3 -m unittest discover -s prototype/webdav -p 'test_*.py'
```

The probe sends two OPTIONS requests only, covering PROPFIND and conditional PUT request headers. It disables curl config/proxies/redirects, validates TLS, discards response bodies and reports statuses/permission assessment without raw response headers. Do not put credentials or private paths in its arguments. Run from actual mainland networks for regional evidence. A successful result is only a preliminary header check: real browser responses, GET/PUT exposure of ETag, authentication, listing pagination and conditional-write semantics still require testing. Other methods and credentialed-cookie modes are not certified by this probe.

## Next work

### Read-only Mac relay

`python3 prototype/webdav/relay.py --port 8793` serves a separate test page at `http://127.0.0.1:8793/`. It binds only to loopback and leaves Calendar's services/data unchanged. No automatic startup is installed. Stop with Ctrl+C when running it in a terminal.

The page takes a Nutstore account and separate app password, clears the password input on submission, and requests only the DAV root's collection type using PROPFIND Depth 0. It does not list/download note files, upload, delete or synchronize. Credentials pass through the local process to the fixed official HTTPS endpoint only; no credential files or browser storage are written. This is transient process memory, not guaranteed memory erasure. The local page uses loopback HTTP; it is not a phone/LAN/public relay. Provider redirects, alternate destinations, cross-origin requests and non-whitelisted routes are rejected. One provider check runs at a time with a minimum retry interval.

Eleven Python tests passed, including real temporary loopback HTTP tests with a synthetic upstream; six transport tests passed earlier. Native Chrome verified the empty page and Ready state. An isolated instance was started on port 8793 during preparation. No actual app password was entered and no authenticated Nutstore connection has passed. The next step is for the owner to enter credentials privately in that local page and run the read-only check. Obtain a separate app password through Nutstore's own account UI; never paste it into chat or Git. No cloud writes are authorized or enabled by the check.

### Isolated transport implementation

`transport.mjs` provides dependency-free HTTPS GET and conditional PUT primitives for one app-owned JSON filename inside a chosen folder. It uses an in-memory app-password authorization header, sends no ambient cookies, refuses redirects and unsafe paths, requires strong read ETags, bounds file size/time and aborts pending requests on disconnect. It is not imported by Calendar, adds no production bundle weight and stores no credentials. Holding the returned object retains its in-memory authorization until garbage collection; disconnect is not remote credential revocation.

Writes use create-only `If-None-Match: *` or update-only `If-Match`; none are unconditional. Lost acknowledgements return an uncertain outcome and are not automatically retried. Success still requires read-back verification. This does not implement revision ordering, a durable operation queue, backup format validation, listing/pagination, migration or a relay. In-memory conditional-write tests demonstrate client behavior only, not that Nutstore or another endpoint honors the headers.

Run `node --test prototype/webdav/transport.test.mjs`. Six tests cover competing writers/stale retries, interrupted acknowledgements, validation, authorization/quota errors, ETags/size/UTF-8 and timeout/disconnect. Actual browser CORS, authenticated accounts, mainland access and provider semantics remain untested.

Find a user-controlled CORS-enabled WebDAV endpoint or choose a backend relay with an explicit free hosting path. Use synthetic files in a separate app folder to test identity, ETags, stale-write rejection, lost acknowledgements, concurrent ordering, quota/expiry failures and restore. Never upload the live SQLite database as a shared sync file. Do not label file backup support as live notes/settings synchronization. Switching remains gated on the migration requirements in `docs/STORAGE_OPTIONS.md`.
