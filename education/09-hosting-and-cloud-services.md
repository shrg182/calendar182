# 9. Hosting and cloud services

“Put the app in the cloud” hides several decisions. We need to know where interface files are served, where logic executes, where records are stored, and where recovery copies live.

## The services have distinct responsibilities

| Service | Its role in this project | What choosing it does not finish |
| --- | --- | --- |
| GitHub repository | Stores source commits | Publishing a running backend or syncing notes |
| GitHub Pages | Serves the built calendar interface | Login, database ownership rules or conflict handling |
| Cloudflare Workers | Executes the cloud preview's login and sync API | Supplying a complete app merely by reserving a URL |
| SQLite Cloud | Stores the cloud preview's structured records | Integrating Calendar's existing sync protocol |
| iCloud Drive | Carries selected backup/export files | Acting as this web app's live database API |
| Existing Mac service | Runs the separate Python sync backend | Becoming Internet-accessible just because a public frontend exists |

The same provider may offer more products, but this table describes the jobs assigned here.

## Static hosting and server-side execution

**Static hosting** serves prepared files. Those files may contain a sophisticated interactive JavaScript app; “static” does not mean the page cannot respond to a click. GitHub Pages delivers our app files, and the browser executes their JavaScript. [GitHub describes Pages as static hosting](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

The browser cannot safely hold the private credentials needed to manage a database or complete the backend's GitHub exchange. The Worker performs those operations server-side. Cloudflare calls this **serverless** hosting: servers still execute the program, but we do not maintain a conventional always-running machine for that program. [Cloudflare's overview](https://developers.cloudflare.com/workers/) describes the execution platform.

## Configuration, build and deployment

**Configuration** supplies choices such as the allowed website origin or database name. An **environment variable** provides such a value to a running program or build tool. A secret setting needs a private storage mechanism rather than a public variable field.

A **build artifact** is the generated output ready to distribute. **Deployment** installs an artifact and configuration into a hosted environment. A build can succeed locally while a deployment has the wrong address or a missing secret. A deployed endpoint can answer requests while login remains unavailable.

Our [`wrangler.toml`](../prototype/sqlitecloud/wrangler.toml) records non-secret Worker settings. Its **compatibility date** chooses Cloudflare runtime behavior; it is not a promise to stop security updates or a statement of the app's release date.

The cloud UI is opt-in through Profile → Account → Open cloud calendar. The [`Pages build script`](../tools/build_pages.mjs) now builds both the local calendar and the separate `/cloud/` workspace. Creating the Worker alone did not activate this; the deployment workflow also had to publish the cloud frontend. [`src/main.tsx`](../src/main.tsx) selects the matching workspace for each build.

## A shared login provider does not join databases

Using GitHub to create a Cloudflare account and a SQLite Cloud account is convenient. Each service still has its own project, permissions and API. Similarly, using the same account label in two independent systems does not safely merge their notes.

The existing plain-HTTP Mac calendar and the GitHub Pages calendar remain separate until a deliberate migration/integration changes that arrangement. The planned cloud usage is to open the cloud-enabled frontend on each device and synchronize through the same backend.

## Free plans, prototypes and verified capability

At the recorded checkpoint, Workers Free was verified and the SQLite Cloud project reported an inactivity-pause policy. Those are operational conditions, not permanent guarantees. Before activating a service, recheck its actual plan, limits and configuration. Do not assume a “free” label includes all needed features or uninterrupted operation.

The WebDAV work is another example: it explored file access and conditional updates, but that does not equal a complete Calendar provider. A provider list is a roadmap until its connection, authorization, safe switching and recovery actually work.

**Check your understanding:** Would moving a SQLite file into an iCloud folder immediately make the GitHub calendar synchronize notes? **Answer:** No. A file-copy mechanism does not supply the website's authenticated sync API and conflict protocol. Use the project's verified backup procedure rather than moving the live database.

Current operational instructions: [cloud setup](../docs/GITHUB_SQLITECLOUD_SETUP.md), [Mac startup](../docs/STARTUP_AND_HEALTH.md), and [storage options](../docs/STORAGE_OPTIONS.md).

Continue with [backups and recovery](10-backups-and-recovery.md).
