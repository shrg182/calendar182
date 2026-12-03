# Learn how Calendar182 is built

This is a beginner-friendly companion to Calendar182. It explains the vocabulary, tools and decisions that appear while we build the calendar. You do not need to know how to program before starting.

Start with the question you recognize, then read the corresponding lesson. Each lesson explains an idea, connects it to this project, and gives you something small to try or reason through. Examples use invented notes and identities.

## Reading route

| Lesson | Question it answers |
| --- | --- |
| [1. The project map](01-project-map.md) | What are all these folders, apps and services? |
| [2. VS Code, the terminal and AI](02-vscode-terminal-and-ai.md) | How can ChatGPT edit the project without seeing VS Code? |
| [3. Git, GitHub and publication](03-git-github-and-publication.md) | What do Commit, Push, Sync Changes and Publish Branch mean? |
| [4. Web pages and the development tools](04-web-react-typescript-and-vite.md) | What are HTML, CSS, JavaScript, React, TypeScript, Node.js and Vite? |
| [Companion: reading small pieces of code](04a-reading-code.md) | What do variables, functions, objects, `async` and `await` mean? |
| [5. Addresses, HTTP and APIs](05-addresses-http-and-apis.md) | Why do two Calendar addresses have different notes? |
| [6. Browser storage and databases](06-storage-and-transactions.md) | Where does a saved note go, and what is a transaction? |
| [7. Offline work and synchronization](07-offline-sync-and-conflicts.md) | What happens when a save reaches the server but the reply disappears? |
| [8. Login, permissions and secrets](08-login-permissions-and-secrets.md) | Why does GitHub login still need an app registration and a secret? |
| [9. Hosting and cloud services](09-hosting-and-cloud-services.md) | What do GitHub Pages, Cloudflare, SQLite Cloud and iCloud each do? |
| [10. Backups and recovery](10-backups-and-recovery.md) | What makes a backup trustworthy? |
| [11. Testing and debugging](11-testing-and-debugging.md) | What does “tests passed” actually establish? |
| [12. Dates and calendar rules](12-dates-and-calendar-rules.md) | Why are time zones and lunar dates difficult? |
| [13. Interface design and accessibility](13-interface-and-accessibility.md) | Why do small changes to labels, buttons and layouts matter? |

Read lessons 1–3 first. Then follow 4–9 to understand the application, and 10–13 to understand how we protect and verify it. The [glossary](glossary.md) provides short definitions, with Chinese equivalents for many terms. The [practice guide](practice/README.md) collects exercises you can do without using personal notes or cloud credentials.

## How to read the examples

`src/notes.ts` means a file path. `saveNotes()` means a function: a named piece of code that performs a task. A block marked `sh` contains terminal commands; a block marked `json`, `sql` or `tsx` shows a data format or programming language. Do not paste every code block into the terminal. Exercises say explicitly when to run something.

Markdown files such as this one are ordinary text files with formatting markers. In VS Code, open this file and choose **Open Preview** from the editor's context menu to read its formatted version. Mermaid diagrams also have a plain-text explanation beside them, so the lesson still makes sense if your preview does not render them.

## The project's status matters

This first edition describes the repository and recorded setup as of **December 2, 2026**:

- The ordinary public Pages build keeps notes in that browser.
- The Mac-hosted build has a separate working computer-sync service.
- The separate GitHub-login cloud preview is available through Profile → Account → Open cloud calendar. Live owner sign-in, server-accepted note updates/deletion/history, Shensha settings and sign-out have passed. Independent mobile acceptance and cloud backup/recovery work remain; existing Mac/device notes have not been migrated.
- Existing Mac/iCloud backups do not automatically protect a new cloud database.

An architecture diagram can describe a design before the whole design is operational. A tutorial showing a login flow is not a claim that live login has passed. For the latest operational checkpoint, read [the handoff](../calendar/HANDOFF.md) and [cloud setup](../docs/GITHUB_SQLITECLOUD_SETUP.md). Earlier design/audit documents may describe older implementations; the linked code and current checkpoint take precedence for these lessons.

## Keep learning alongside the project

When a new unfamiliar term appears, look it up in the glossary, then find its lesson and project file. A useful question is: “Which problem does this solve in Calendar182?” For example, an *operation ID* prevents an uncertain retry from creating a second edit; it is more than a complicated identifier.

These lessons are stored with the repository and included in the app under Profile → Education when this version is built. The live website changes only after publication, as explained in lesson 3.
