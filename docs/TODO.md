# Calendar182 todo list

## Scheduled data exports

Added: 2026-11-23. Status: deferred until after calendar publication; not implemented.

- [ ] Add an optional automatic export schedule: monthly, quarterly, or yearly, with an on/off control in Settings → Data & synchronization.
- [ ] Recommend monthly as the starting choice. Run after the calendar period ends, using a saved schedule time zone. Show the next due date and last successful export.
- [ ] Export a complete cumulative archive of saved notes and retained history each time, rather than only notes dated within the last period. Include saved Shensha settings in a versioned bundle with a supported import path. Exclude credentials and unsaved drafts; identify the account, included data, and any known sync limitations.
- [ ] Let the owner select a private destination folder and retention policy. Keep monthly, quarterly, and yearly archives separately from short-term hourly snapshots. Never overwrite the last good export or prune older exports until the new file is validated successfully.
- [ ] Run unattended exports in the computer-hosted service while it is running. After sleep or downtime, create one catch-up export of the current state and record the actual capture time; do not claim to reconstruct missed period-end snapshots. Prevent duplicate exports across workers and retries.
- [ ] For the local-only browser build, offer an export-due reminder and manual download when the app is opened. Do not promise unattended downloads while the browser is closed. Explain that server exports omit device-only and not-yet-synchronized edits.
- [ ] Validate each export, use an atomic write, and show failures with a retry option. Provide Export now using the same format. Explain that files contain readable personal data and that a local cloud-folder write does not prove remote upload.
- [ ] Verify month/quarter/year boundaries, leap years, time-zone changes, restart catch-up, duplicate prevention, unavailable destinations, safe retention, account isolation, and import/restore into a separate test workspace.

Existing hourly SQLite snapshots and selected-folder copies protect the computer service; see [backup and recovery](BACKUP_RECOVERY.md) and [destination copies](BACKUP_COPIES.md). This proposal adds longer-term portable exports and user-facing schedule controls. It does not change the running backup configuration.

## Automatic four pillars and Shensha

Added: 2026-11-24. Status: deferred until after calendar publication; not implemented.

- [ ] When a user completes valid year, month, day, and hour pillar inputs, automatically generate the corresponding Shensha. Recalculate when the inputs change and explain invalid or incomplete inputs.
- [ ] Allow birthday information as an alternative input. Generate the four pillars from the supplied birth date, birth time, and applicable birth-place time zone, then automatically generate the corresponding Shensha. Show the calculated pillars for review.
- [ ] Support an explicitly unknown birth time: calculate the year, month, and day pillars, omit the hour pillar, and generate Shensha using only the available three pillars. Do not substitute a guessed birth time or generate hour-pillar-dependent results. Clearly label the birth time as unknown and results as based on three pillars.
- [ ] Document the supported birth-date calendar and calculation conventions, including solar-term boundaries, time zone, and day rollover. Verify manual-pillar and birthday-derived results against agreed fixtures, including boundary dates and unknown birth times.

## Privacy and security

Added: 2026-11-25. Status: initial review completed; account/access scope and implementation pending. See [account and security review](PUBLICATION_SECURITY_REVIEW.md).

- [ ] Investigate how to provide secure registration and login without depending on a hosted database platform such as Supabase. Distinguish avoiding a hosted database from avoiding all persistent identity storage; document what each option needs for accounts, sessions, and recovery.
- [ ] Determine whether Supabase is necessary for Calendar182. Compare an independent authentication service, authentication managed by the computer-hosted backend, and Supabase against the actual privacy, security, cross-device access, cost, and maintenance requirements. Record a recommendation and tradeoffs before implementation.
- [ ] Include account isolation, secure transport, credential/session protection, sign-out and revocation, account recovery/deletion, and protection of personal notes, birthday information, and exported backups in the review. Explain the difference between a local device lock and authenticated access to synchronized data.

This is a planning item, not authorization to create accounts, connect a provider, or migrate existing data. No provider decision has been made.
