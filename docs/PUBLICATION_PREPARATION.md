# Public calendar publication preparation

Published December 2, 2026. Owner approved the Profile/Education preview and proceeding with publication. Release `27f7480` is deployed at https://shrg182.github.io/calendar182/. [Workflow 47015196426](https://github.com/shrg182/calendar182/actions/runs/47015196426) passed build and deployment. Live Chrome checks passed all Profile sections, lessons, responsive layouts, draft retention and backup guards. The public build remains local-only; hosted GitHub-login synchronization is not activated. The earlier candidate notes below retain their preparation context.

## Candidate scope

The ordinary `npm run build` produces the local-only calendar at `/calendar182/`. Notes and saved Shensha settings remain in browser storage. It includes multi-date Save, retained note history, reviewed backup import, and portable export reminders/manual downloads. Unavailable cloud services are marked as planned. Computer-sync login and unattended server exports belong to the separate computer build.

This candidate is a public calendar preview, not completion of the first-release cross-device synchronization requirement. Production synchronized accounts, five-language UI and ordinary-build offline installation remain unfinished. Automatic pillars/Shensha remain deferred until after publication. China cloud-provider tests remain postponed.

## Verified candidate

- All 37 application tests and all 80 Python sync-service tests passed (Python 3.12).
- Lint and TypeScript compilation passed; ordinary and isolated computer builds succeeded. The existing JavaScript bundle-size advisory remains.
- Chrome and WebKit verified seven-date batch Save, failed-save draft retention/retry, reload, deletion/history and narrow layouts.
- Chrome and WebKit verified account-scoped portable exports, schedule controls, stale-account/epoch/origin rejection, missing destination/retry, retained drafts, public manual downloads and due reminders.
- Chrome note persistence, reviewed legacy import, history recovery and Shensha/settings/navigation checks passed. The import harness now selects a fixed civil date and explicitly opens Day, removing its stale one-tap assumption. The Shensha harness likewise opens Day explicitly, uses the current two-tap Week interaction and selects Today before asserting the current week.
- The generated narrow export-panel screenshot was visually inspected; controls and destination/status text fit without horizontal overflow.

## Physical-device acceptance still pending

Save drafts before refreshing the same existing computer-calendar URL. In Settings → Scheduled portable exports, check that Monthly is enabled, the zone is America/Detroit, the next due boundary is January 1, 2027, and a last verified archive is shown. Check the panel on computer and iPad. Report any clipped controls or error messages. Do not change origins or clear browser storage to refresh.

Future unattended January 1 execution and independent-device archive retrieval/restore have not been observed. Existing automated boundary/catch-up tests do not substitute for those observations.

## Deployment route

The existing `.github/workflows/pages.yml` workflow checks pull requests and deploys successful main-branch builds. Only `dist` is uploaded. A main push triggers publication; this checkpoint does not push. Before publishing, review the candidate diff and confirm the preview scope above. Private service data, credentials and backup files remain excluded from Git and the build artifact.

Computer services and the owner's enabled export schedule need no restart for this documentation/test checkpoint. See [portable exports](PORTABLE_EXPORTS.md) for recovery steps and limitations.
