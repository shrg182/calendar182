# Mainland hosting evaluation

Reviewed November 27, 2026. Documentation and source review only; no purchase, account creation, deployment, credentials or personal-data transfer.

## Decision

Later November 27 owner direction: user-selectable international/Chinese cloud storage and subsequent switching are now required. This supersedes the no-provider-chooser/no-drive-adapter recommendation below. Hosting and authentication evaluation remains relevant, but must account for the selected storage provider; see [storage requirements](STORAGE_OPTIONS.md). No connector has been enabled by this update.

SQLite Cloud is on hold after the owner's failed connection test in China. Foreign-IP blocking is the owner's suspected cause, not a diagnosed finding. Successful US probes do not override the failed regional gate.

Evaluate one mainland Linux host running Calendar's frontend and a hardened Python/SQLite service on the same HTTPS origin. This is the lowest-change architecture based on the current code, not a claim that the current prototype is ready for public exposure. Retain the existing Mac service and all backups. Do not add a provider chooser or personal-drive sync adapters.

The November 16 free-only requirement remains in force. Neither paid server option below qualifies for that budget. Prefer an already available mainland server for synthetic testing; alternatively verify an eligible trial, its expiry and whether it can end without automatic paid renewal. No permanent free mainland deployment has been established. Do not start a paid fallback or provision a trial merely from this recommendation.

## Provider comparison

| Path | Current official evidence | Calendar fit and unresolved costs |
| --- | --- | --- |
| Tencent Cloud mainland Lighthouse | China product page lists Shanghai/Beijing/Guangzhou/Chengdu/Nanjing; entry 2-core/2-GB, 40-GB SSD, 3-Mbps, 200-GB/month plan at ¥45/month. Page also advertises an eligible-new-user one-month trial. | Linux host can support the proposed same-origin service without a database API port. Trial eligibility, filing support, renewal, backup storage and overage behavior must be checked in the actual account. Paid plan excluded under current budget. |
| Alibaba Cloud mainland Simple Application Server | Official usage notes identify small web apps as a use case and require ICP filing for mainland website hosting. Plans bundle compute/storage/network on subscription; actual purchase-page prices prevail. | Similar architectural fit. Region/account-site availability, trial eligibility, complete quote and independent backup cost are not verified. No free ongoing plan established. |
| Existing mainland Linux server | No owner resource identified yet. | First evaluation choice if available with authorized hosting, domain/HTTPS and persistent disk. Existing resource does not imply free bandwidth, backup space or operational work. |
| Hong Kong or another foreign region | Tencent documents possible cross-border latency and packet loss. | Does not establish a solution to the owner's failed connection; requires separate in-region acceptance. Not the preferred next experiment. |

Sources checked November 27: [Tencent product and displayed mainland plans](https://cloud.tencent.com/product/lighthouse), [Tencent region/network guidance](https://staticintl.cloudcachetci.com/doc/pdf/product/pdf/tencent-cloud_1103_41250_en.pdf), [Alibaba usage and filing requirements](https://www.alibabacloud.com/help/en/simple-application-server/product-overview/usage-notes), [Alibaba billable items](https://www.alibabacloud.com/help/en/simple-application-server/product-overview/billable-items). Displayed offers are not an account-specific quote or a connectivity guarantee. Alibaba's filing notes also specify a minimum three-month server subscription for a service identification number; do not assume a short trial suffices for filing.

## Proposed deployment

Serve the built Calendar assets, login and `/api` on one domain over trusted HTTPS. Bundle runtime assets locally; no overseas CDN, font, identity or recovery-email dependency may be assumed reachable. Build dependencies can be resolved before deployment. Inspect actual browser requests during mainland acceptance.

Run a single service with persistent SQLite storage and serialized writes. Preserve operation IDs, authoritative revisions, settings conflict semantics, deletion history and epoch guards. A database in an ephemeral container filesystem is unsuitable. This proposal keeps storage local to the host; it does not require Supabase or a managed database.

Use a dedicated unprivileged service account, supervised startup, explicit host validation, bounded requests and login throttling. Only the HTTPS entry point should be publicly reachable; restrict administration separately. The current service subclasses Python `ThreadingHTTPServer` and uses generated account-a/account-b tokens: neither is a production hosting/authentication implementation.

Before adding a reverse proxy, implement and test HTTPS-aware origin and session handling. Current `guard()` compares Origin against `server.scheme`, which is derived from direct TLS configuration; ordinary TLS termination forwarding HTTP would reject HTTPS writes and omit Secure cookies. Do not trust arbitrary forwarded headers or disable the guard to work around it.

Recommend invitation-only enrollment for the first test, pending owner scope confirmation. Select a maintained authentication implementation with per-user identity, secure session expiry/revocation and a documented recovery flow. Validate any recovery delivery service from mainland devices. No open registration is authorized by this plan.

Keep verified SQLite snapshots, plus a separately retrievable private copy outside the server's failure domain. Confirm destination, access controls, storage/transfer costs and retention before enabling copies. Restore a synthetic backup into a separate directory/service, verify note/settings/history counts and rotate service identity as required. A provider disk snapshot alone is not demonstrated application recovery.

## Ordered acceptance gates

1. Identify an existing host or eligible free resource, owner account/site eligibility, domain and filing route. Provider documentation requires filing for mainland website hosting; verify the applicable process with the provider before public launch. Confirm invited-user scope and mainland data location. Do not infer consent to move personal notes.
2. Deploy only a static synthetic health page over trusted HTTPS. From mainland home broadband and mobile data without VPN, record endpoint, network, time, DNS/TLS/HTTP outcome and repeat latency. Test actual domain/assets, not provider marketing pages. A failed gate stops integration.
3. Harden hosting/authentication in an isolated staging workspace. Verify two users cannot read/write each other's notes, settings, history or backups; test expiry, revocation, recovery, sign-out and account-switch cache/outbox isolation.
4. Exercise two-device edits, offline reload/reconnect, interrupted acknowledgements, retries, deletion/history, settings and unsaved-draft preservation. Confirm authoritative revision ordering and unchanged incremental reads; measure bytes/requests at representative history size.
5. Retrieve an independent backup and restore separately; verify outage recovery and epoch handling without clearing queued edits. Record actual quota/renewal behavior. Only then review opt-in migration and rollback for personal data.

Current blockers: owner resources/domain/filing eligibility, account scope and a qualifying free hosting path are unknown. Preparatory evaluation is complete; hosted acceptance is not. Scheduled portable exports and automatic pillars/Shensha remain deferred.
