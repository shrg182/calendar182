# 2. VS Code, the terminal and AI

You can work on the same project through several interfaces. This explains how an assistant could already be editing Calendar182 before requesting permission to view VS Code.

## The editor is a view of files

Visual Studio Code, often shown as **Code** by macOS, is the editor. The project is the folder of files it opens. Closing VS Code leaves saved files on disk. Opening the folder in another editor gives another view of the same files.

The **Explorer** lists files. **Source Control** displays Git changes. The central editor displays a file. The **Terminal** panel runs commands. The **Codex** panel contains the conversation with the assistant. These panels do different jobs within one window.

## Two ways an assistant can work

| Access | Typical operations | Requires seeing the VS Code window? |
| --- | --- | --- |
| File and terminal tools | Read/edit source, run tests, inspect Git | No |
| Visual computer use | Inspect controls, click buttons, type, copy/paste | Yes, for the target app |

In this project, file tools edited TypeScript and Python directly. Computer use later copied the generated Worker bundle from the editor into Cloudflare's web editor. A chat panel embedded in VS Code does not mean all work happens by clicking inside that panel.

Computer-use access can include screenshots and accessibility text from the approved app. The macOS purple screen-sharing indicator appeared during that access. It is useful to distinguish the app being accessed from the recipient of that access: here the assistant uses the computer-use system to carry out the task. You can inspect sharing controls on the Mac. [OpenAI's Computer Use guide](https://learn.chatgpt.com/docs/computer-use) explains the app permissions.

For private credential entry, follow the current handoff and enter the value directly into its destination. A file merely being open in the editor can make it visible during approved visual access; avoid displaying unrelated private material during such a task.

## What the terminal does

A terminal accepts text commands. The **shell** interprets them; this workspace uses `zsh`. The **working directory** determines where relative paths begin.

Run these individually in the project's terminal:

```sh
pwd
```

Expected: the path ends in `/Python/calendar182`.

```sh
git status --short --branch
```

Expected: the current branch and any changed files. This command does not upload anything.

The prompt at the left, such as `calendar182 %`, is not part of a command. Copy only the command itself. An absolute path begins at the filesystem root; `src/App.tsx` is a relative path from the current folder.

## Permissions have different boundaries

Permission to edit project files, permission to view an app, permission to use a website, and permission to grant a new account access are separate. A source-code edit needs no GitHub password. A live login integration may need an app registration, credentials and a specific access decision.

A request to explain a screenshot does not require changing settings. A request to inspect Git does not imply pushing commits. Useful collaboration states both the intended action and its practical effect.

**Check your understanding:** If the visual sharing session stops, must all code editing stop? **Answer:** Not necessarily. File/terminal tools can still operate within their own authorized limits. Visual access is a separate route.

Continue with [Git, GitHub and publication](03-git-github-and-publication.md).
