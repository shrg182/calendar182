# Cloud connector review

Reviewed November 27, 2026. Public official sources only; no app registration, authorization, credentials, uploads or provider activation. All seven cloud choices remain planned.

## Findings

Follow-up: native Chrome inspection located China Mobile's [official API guide](https://open.yun.139.com/#/help-document-new/index?type=API) and [onboarding requirements](https://open.yun.139.com/#/help-document-new/index?type=STANDARD&id=77). These document authorization/token refresh and file capabilities, but require enterprise verification, developer signing, app approval and IP/address allowlists. This supersedes the initial documentation gap below; no eligible Calendar developer account or credentials were established. Baidu's public page loaded in Chrome; further documentation navigation was blocked by the computer-use tool, so eligibility remains unverified.

WebDAV follow-up: Nutstore and a generic WebDAV option are now listed. Credential-free probes returned HTTP 401 for both PROPFIND and conditional PUT browser preflights without CORS permission. See [isolated probe and acceptance work](../prototype/webdav/README.md). A standard protocol reduces connector duplication but does not bypass browser restrictions or establish safe live sync.

| Service | Verified evidence | Next prerequisite |
| --- | --- | --- |
| China Mobile Cloud Drive | [Official introduction](https://yun.139.com/intro/) confirms personal/family cloud storage and multi-device management. The homepage redirected to a JavaScript page; this review did not establish a usable public third-party authorization/file API contract. | Obtain official developer documentation and confirm Calendar's eligibility, permissions, token lifecycle and pricing. Absence of retrieved documentation is not proof that no API exists. |
| Baidu Netdisk | [Official platform](https://yun.baidu.com/open/platform) advertises storage, file management and account authorization, and announces consolidation of personal-developer and enterprise offerings. [Official capabilities page](https://yun.baidu.com/union/openAbility) advertises API integration. | Verify current individual-developer onboarding, app review, approved scopes, quotas and free access. Do not apply enterprise examples to personal accounts without verification. |
| Aliyun Drive | [Official developer portal](https://www.alipan.com/developer) exists but returned no readable documentation. [Provider-hosted developer agreement](https://terms.alicdn.com/legal-agreement/terms/c_end_product_protocol/20230417091441833/20230417091441833.pdf) describes approval and file capabilities. | Inspect current portal requirements and API documentation; verify approval, free access and actual account contract. Alibaba Cloud OSS is a different product and is not a substitute for users' Aliyun Drive accounts. |
| Quark Drive | [Official homepage](https://pan.quark.cn/) advertises agent integration and file backup. This does not establish permission to reuse that integration for an independent Calendar app. | Obtain the official independent-app contract, authorization and approval route. Third-party reverse-engineered documentation was excluded from implementation evidence. |
| OneDrive | [Microsoft Graph app-folder guide](https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder) documents dedicated app-folder access with `Files.ReadWrite.AppFolder`, including delegated access. | Register an appropriate app, verify account types and browser/server authorization requirements, then test synthetic data. Mainland access remains unverified. |
| Google Drive | [Official app-data guide](https://developers.google.com/workspace/drive/api/guides/appdata) documents hidden app storage and the `drive.appdata` scope. Users can delete app data; the folder cannot be shared or moved between spaces. | Verify OAuth publication/consent requirements and decide whether hidden app data or visible portable archives fit the product. Mainland access remains unverified. |
| Dropbox | [Official OAuth guide](https://docs.dropboxapi.com/dropbox-api/docs/oauth) documents scoped App Folder access and OAuth authorization. | Verify application registration, development/production account limits, token handling and account-specific free eligibility. Mainland access remains unverified. |

These findings establish possible integration routes, not working Calendar connectors or verified free end-to-end service. No provider was tested with user data. China Mobile remains in the list; its direct integration is blocked on a verified contract rather than replaced with an unofficial cookie-based connection.

## Compact implementation plan

Keep the existing IndexedDB stores and offline queues. Use one shared engine for validation, history, pending edits, retry handling, transfer verification and switching. Load only the chosen provider's connector when needed. No provider SDK dependency has been added by this review.

Each connector supplies only verified provider-specific authorization, stable destination identity, listing/reading/writing app-owned objects, incremental discovery where supported, error classification and disconnect. Capabilities must be explicit: backup upload support must not enable live-sync controls. Never request a copied browser cookie, embed client secrets in a public bundle or use a shared provider application's credentials.

The central unresolved protocol issue is authoritative ordering. The existing service assigns revisions transactionally; independent drive uploads do not automatically provide that sequencer. For each provider, prove conditional writes, retry deduplication, interrupted acknowledgements and concurrent-device ordering, or use a disclosed coordination service. Do not substitute client clocks, last download time or a shared SQLite file for the agreed latest-successful-sync rule. An immutable file log alone does not establish server acceptance order.

Switching must bind destination account, provider and generation. Before activation, save/resolve drafts, preserve pending edits, take a recoverable snapshot, review existing destination contents, copy resumably, verify data and coordinate other devices. Failed/cancelled transfers retain the source. Old-provider copies remain until a separate deletion request. A device returning offline must detect the old generation before uploading; a migration flag written only on the new provider cannot guarantee that detection.

## Next executable gate

For China Mobile first, obtain an official app integration contract and developer eligibility. For a domestic fallback, inspect Baidu's current developer onboarding. Existing signed-in developer accounts or owner-supplied official documentation can resolve access-dependent details. No paid plan is authorized; preserve the standing free-only budget.

After a provider is eligible, register a dedicated Calendar test app with a fixed callback and least permissions. Test two synthetic accounts and two devices, authorization expiry/revocation, quota errors, conditional writes/concurrency, retries, regional access and independent archive restore. Enable Connect only after the contract and minimal authenticated tests pass; enable Switch only after migration tests pass.

Current completion: compact option list and public-source feasibility review. Pending: official domestic API access, app registration, authenticated connectors, live-sync protocol proof and verified switching. This review does not complete cloud synchronization.
