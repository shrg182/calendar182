# Primary and backup calendar apps

Recorded December 11, 2026, for further review. This comparison records the arrangement and development status discussed in the conversation; it is not a fresh deployment or data audit.

The main differences are storage, synchronization, and which recent features each app contains.

| Area | Primary: Calendar182 | Backup: Health Calendar |
| --- | --- | --- |
| Main purpose | Everyday calendar and primary saved data | Independent backup copy and testing |
| Cloud service | SQLite Cloud | Existing account integration uses Supabase; local backups and demos work independently |
| User sign-up/sign-in | Existing GitHub sign-in for the cloud workspace, initially restricted to the project owner; open public registration is not established | Existing Supabase account integration; local pseudo profiles are not authenticated accounts |
| Notes and history | Primary notes, edits, deletions, and retained history | Full imported archives preserve a snapshot; readable note imports are separate copies |
| Backup transfer | Exports portable archives | Stores imported archives; updates currently require manual transfer |
| Twelve pseudo profiles | Not yet added | Available, with separate browser-local settings and notes |
| Latest 神煞 refinements | Not yet brought across | Developed here, including initialization, review tools, and 命／运 controls |

“Backup” does not mean an automatically synchronized mirror. Health Calendar’s archive contains the data captured at export time; later Calendar182 edits require another transfer.

There is also a version distinction: several refinements from the December 10–11 conversation exist only in the local Health Calendar preview, not its published website. These include the revised initialization behavior, optional admin review block, and Settings defaults with date-specific 命／运 display overrides.

The two apps therefore share calendar concepts, but they currently differ in both features and data. Adding the pseudo profiles to Calendar182 would let us test the app used as the primary.

## Proposed direction for review

Add the twelve fictional profiles to Calendar182, with separate local storage for each profile. First record and bring across the accepted Health Calendar refinements, then test Calendar182’s calculations, settings, styling, and calendar behavior there. Keep real accounts, notes, and cloud synchronization separate from these local profiles.

Calendar182 already has GitHub sign-in for its SQLite Cloud workspace. The owner reports being prompted to sign in again after a period of non-use. A December 11 source inspection confirms GitHub OAuth, restricted account authorization, and expiring application sessions. The current worker source issues sessions lasting one hour; the deployed configuration and exact cause of each observed prompt have not been independently verified. Reauthentication retains local changes and drafts.

The earlier statement that Calendar182 had no sign-in system was incorrect. The remaining work is to assess and extend the existing authentication for ordinary users, registration or account provisioning, recovery, and multi-user acceptance testing—not to assume authentication must be built from scratch. Public website access, GitHub-authenticated cloud access, and local demo profiles are distinct.

Local pseudo profiles do not verify SQLite Cloud account isolation or authenticated cross-device synchronization. Those checks require extending or configuring the existing authentication to admit separate test accounts, then verifying their isolation and synchronization.

Health Calendar can retain its independent backup role. This proposed direction has not been implemented by saving this document.

## December 12 local development checkpoint

One isolated fictional profile is now available in the local Calendar182 preview, rather than twelve. The dedicated Shensha page, explicit initialization preview/apply, admin evidence block, and display defaults/day overrides are implemented locally. They have not been published. A second real GitHub identity does not yet exist; authenticated second-account testing remains simulated in automated tests. See [one-profile milestone](ONE_TEST_ACCOUNT.md).
