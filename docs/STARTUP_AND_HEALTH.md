# Mac startup and backup status

Installed on 2026-11-19 for the signed-in owner. Two per-user LaunchAgents run the existing HTTP (8791) and HTTPS (8792) Calendar services. They start at Mac sign-in and restart after process exit. They use the existing database, credentials, certificates and selected iCloud Drive backup destination. The Mac must remain awake and signed in; no power or certificate-trust settings were changed.

## User check

November 30 repeat address repair: LAN IP changed again to `192.168.68.52`. HTTP now also accepts `imac-24.local` and the new IP, retaining the prior `.53` allow-host. Prefer `http://imac-24.local:8791/calendar/` on the home network when mDNS is supported, or `http://localhost:8791/calendar/` on this Mac. A verified snapshot preceded the HTTP-only restart; database identity/counts/integrity were unchanged. HTTPS/certificates and router DHCP settings were not changed. Changing from an IP to a hostname creates a separate browser origin; preserve old tabs/storage for unsynced notes. Prepared/installed HTTP definitions include additional allow-host entries; do not regenerate/install over them with the older single-IP manager without reconciling those aliases.

November 29 address repair: the Mac's LAN address changed from `192.168.68.58` to `192.168.68.53`. The HTTP service was running and returned 200 on loopback; the old LAN URL was unreachable. Updated only the HTTP installed/prepared LaunchAgent host argument and restarted that job after a verified snapshot. Use `http://192.168.68.53:8791/calendar/`. Database identity, note/settings/session counts and integrity were unchanged. HTTPS configuration/certificates were not changed. Different IP addresses are different browser origins: sign-in and browser-local pending edits do not automatically move. Preserve old tabs/storage and export any device-only notes before reconciling. A router DHCP reservation for the Mac can prevent repeat address changes; none was configured during this repair.

1. Save any unsaved note before reloading.
2. Refresh the same Calendar URL you already use. On the Mac, prefer http://localhost:8791/calendar/; on the home network, prefer http://imac-24.local:8791/calendar/ where supported. Preserve old-origin tabs and pending edits before changing addresses.
3. Open Settings → Computer service & backups.
4. Check Service startup says **Automatic at Mac sign-in**, Automatic backups says **Running**, and both snapshot/copy timestamps appear without an error.
5. Use **Refresh backup status** to check again. Destination verification means the local selected-folder copy passed checks; it does not confirm a new iCloud upload.

Post-reboot acceptance completed on 2026-11-19: the owner reported restarting the iMac and successful computer/iPad access. A subsequent saved-note check passed in both directions. No additional reboot is needed for this acceptance check.

## Maintenance

From the repository:

```sh
python3 prototype/sync/manage_service.py status
```

Definitions are `~/Library/LaunchAgents/com.ruixing.calendar182.http.plist` and `com.ruixing.calendar182.https.plist`. Private logs are under `prototype/sync/.data/calendar-stage/logs/`. The repository, Python runtime and data paths must stay available. If the LAN IP changes, review/reprepare the definitions before reinstalling; existing differing definitions are intentionally not overwritten.

The manager's `uninstall` command stops/removes only these Calendar jobs and preserves data/backups. It interrupts sync; use only when intentionally disabling startup. `prepare --lan-ip ADDRESS` generates private definitions and `install` installs them after preflight. Installation refuses occupied ports and never kills an unknown listener.

## Evidence and limits

Both installed jobs ran with authenticated healthy backup reports and verified destination-copy timestamps. Fresh-snapshot comparison preserved live service identity and note/history counts. Stopping each managed process produced a new running PID automatically. Subsequent post-reboot acceptance passed by owner report plus direct computer UI inspection. Settings showed automatic startup, hourly backups and a verified destination-copy timestamp. Both LaunchAgents remained loaded at follow-up. No new independent iCloud database restore was tested. Main/public deployment and iPad certificate trust remain unchanged.

## Portable exports — December 2

The existing two Calendar agents now also run the portable-export worker. Account-a has monthly cumulative JSON archives enabled, America/Detroit, next due January 1, 2027 at midnight, to the selected iCloud Drive root → Calendar182PortableExports. All portable archives are retained. Account-b stays off. Verified initial export and isolated in-memory import; live identity/counts/sessions unchanged after both agents restarted. Existing hourly snapshots and destination retention remain unchanged. See [portable exports](PORTABLE_EXPORTS.md).
