# Dedicated Shensha page and one test profile

December 12, 2026. Implemented locally; public deployments and live authentication configuration are unchanged.

## Review the local preview

- Regular local workspace: http://127.0.0.1:8770/#shensha-settings
- Isolated fictional profile: http://127.0.0.1:8770/?testProfile=01#shensha-settings
- Optional admin review: http://127.0.0.1:8770/?testProfile=01&review=1#shensha-settings

The preview server serves `/tmp/calendar182-one-test-preview`. It is a local build, separate from the everyday SQLite Cloud app. Its ordinary local workspace is not a copy of the live cloud data.

The dedicated page is available through Profile → Shensha settings and the `#shensha-settings` link. General Settings retains storage controls and links to the dedicated page.

## Test initialization

1. Open the isolated fictional profile. Its banner identifies it as local-only.
2. Choose **Load fictional test pillars**: 癸未、壬戌、丁酉, unknown hour, independently selected 甲戌旬. This changes the editor only.
3. Choose **Initialize from pillars · Preview**. Review the proposed settings.
4. For 天乙, expect 命 with 酉 only. For 羊刃, expect 运 with 巳. Missing pillars contribute nothing.
5. Apply initialization, inspect/edit the controls, then **Save Shensha selections**.
6. Reload. Saved manual changes should persist; initialization never runs automatically on revisit.
7. Switch 命／运 defaults off: their checkboxes become disabled while retaining their values. On Day view, override one date or choose **Use Settings defaults**. Month/week previews retain the defaults.

Initialization replaces reviewed named items and preserves custom items and the time zone. Changing any settings after generating a preview invalidates that preview. Inputs are validated before initialization; unknown pillars are not inferred.

The admin review block is hidden unless `review=1` is present. This is a display gate, not authenticated administrator authorization.

## Two-account scope

The owner confirmed there is no second GitHub account yet. Therefore the local fictional profile is not an authenticated second user. It has separate IndexedDB notes and scoped Shensha/display preferences; it neither reads nor imports the regular or cloud workspace.

The existing Worker test fixture simulates two authenticated identities. Added coverage verifies that initializing the tester does not change the owner's settings, and that expiry followed by reauthentication recovers the tester's saved initialization. These are automated simulated-provider checks, not live GitHub acceptance.

Before a real second-account trial:

1. Select a willing tester using their own GitHub account. Do not create another free personal account for the owner: GitHub’s terms generally limit a person to one free account. The machine-account exception is for automation, not a substitute human test identity.
2. Verify its immutable public numeric ID and review the exact invitation configuration change.
3. Add that identity through the existing invited-account mechanism, retaining the owner. No public registration or security bypass is needed.
4. Test real login, separate notes/settings, account switching, offline edits, expiry/reauthentication, and backup recovery with fictional data.

No second GitHub identity, provider account, new credential, or live invitation was created. No deployment or personal-data migration was performed.

## Validation

All 45 unit tests, seven cloud Worker tests, lint, TypeScript and production build passed. The existing broad Shensha browser regression also passed, including calendar navigation, note drafts, reload, concurrent saves and storage failure handling. The new isolated browser test covers dedicated-page navigation, preview/apply, stale-preview rejection, manual save/reload, separate notes/settings, default controls, per-date overrides/reset, admin visibility, and widths 320, 390, 820, and 1280 pixels.

Not all Health Calendar features have been ported. In particular, this milestone does not add Health Calendar's separate 羊刃 natal-plus-temporal count display to Calendar182.
