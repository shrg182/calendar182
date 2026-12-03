# 1. The project map

Calendar182 has several parts because displaying a calendar, saving a note and sharing that note with another device are different jobs. Learning those jobs makes the service names less confusing.

## Code, running software and personal data

**Source code** contains instructions for building and running the app. Your **running app** is an execution of those instructions. Your **personal data** consists of notes, settings and retained history.

Changing the code can change how Save works. It does not, by itself, copy the notes you already saved. Similarly, downloading the same app onto two devices does not give them a shared database.

| Part | Its job here | A useful example |
| --- | --- | --- |
| VS Code | Displays and edits project files | Open `src/App.tsx` |
| Git | Records source-code checkpoints | Save a commit locally |
| GitHub repository | Holds uploaded commits | Review a proposed change |
| Browser | Runs the calendar interface | Open Month, Week or Day |
| IndexedDB | Stores this browser's saved records | Retain notes after a reload |
| Python computer service | Coordinates the Mac-hosted sync build | Accept a saved edit from the iPad |
| Cloudflare Worker | Hosts the separate cloud preview's backend logic | Handle a GitHub login callback |
| SQLite Cloud | Supplies the preview's remote database | Store accepted cloud operations |
| iCloud Drive | Holds selected backup/export files | Preserve an independent archive |

**Frontend** means the interface running in the browser. **Backend** means server-side logic the frontend calls. A **database** organizes stored records. The cloud preview is designed around this path:

```mermaid
flowchart LR
  P[GitHub Pages app files] --> B[Browser interface]
  B <--> L[IndexedDB local copies and pending edits]
  B <--> W[Cloudflare Worker login and sync API]
  W <--> D[SQLite Cloud database]
```

The browser downloads the app, keeps local copies, and calls the Worker. The Worker checks identity and permissions before accessing the database. This diagram describes the cloud path; the existing Mac path uses its Python service and local SQLite database.

## Finding your way through the repository

| Location | What to expect |
| --- | --- |
| [`src/`](../src/) | The app's interface, calculations and browser storage |
| [`tests/`](../tests/) | Examples of expected behavior and automated checks |
| [`prototype/sync/`](../prototype/sync/) | Computer service, backups and its test tools |
| [`prototype/sqlitecloud/`](../prototype/sqlitecloud/) | Isolated cloud backend and schema |
| [`docs/`](../docs/) | Product decisions and operational instructions |
| [`tools/`](../tools/) | Build and verification helpers |
| [`calendar/`](../calendar/) | Earlier planning workspace and the current handoff |
| [`package.json`](../package.json) | Named development commands and dependencies |
| `dist/` | Generated ordinary website files; ignored by Git |
| [`education/`](README.md) | This learning material |

**Generated** means produced by another program. Edit the source in `src/`, then build it. Directly editing a generated JavaScript bundle can work temporarily, but the next build replaces those edits.

## Try it without changing anything

1. Open `src/App.tsx` in VS Code.
2. Search within that file for `Settings`.
3. Open `package.json` and find the `build` script.
4. Open `prototype/sqlitecloud/schema.sql` and find `c182_changes`.

You have now located interface code, a build command and a database definition. You do not need to understand every line yet.

**Check your understanding:** If the GitHub repository receives a new calendar button, will an iPad automatically receive the Mac's private notes? **Answer:** No. Updating app files and transferring personal data use different mechanisms.

Continue with [VS Code, the terminal and AI](02-vscode-terminal-and-ai.md).
