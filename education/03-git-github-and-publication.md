# 3. Git, GitHub and publication

The word “sync” caused a real misunderstanding in this project: VS Code's **Sync Changes** concerns source-code commits. Calendar's sync concerns notes and settings. Keeping the two meanings separate prevents accidental publication and misplaced expectations.

## A local checkpoint and an uploaded checkpoint

**Git** is the version-control tool installed on the computer. A **repository** is a project with Git history. A **commit** records a checkpoint of selected files. Git supports local history without a network connection. [The Git book](https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F) introduces this model.

**GitHub** hosts a remote copy of that repository. In this workspace, `origin` is the configured remote's name.

```text
Edited files → staged changes → local commit → push to GitHub
```

Saving a file writes it to disk. **Staging** chooses changes for the next commit. **Committing** records them in local history. **Pushing** uploads commits to the remote. **Fetching** downloads information about remote history; **pulling** also integrates remote changes into the local branch.

## Branches

A **branch** is a named line of development. The cloud work is on `github-sqlitecloud-preview`, so its commits can be developed and reviewed separately from `main`. A branch does not automatically create a new running calendar or a new notes database.

A **pull request** proposes bringing one branch's changes into another. A **merge** integrates those changes. If both sides changed overlapping lines, a **merge conflict** asks us to resolve which final text is intended. That is different from two devices editing the same note, discussed in lesson 7.

## Reading VS Code's buttons

| Display | Meaning in this repository |
| --- | --- |
| Changes | Files differ from the current commit |
| Commit | Record the selected changes locally |
| Ahead 3 | Three local commits are absent from the locally recorded upstream position |
| Sync Changes | Can pull and push source history; inspect the branch first |
| Publish Branch | Upload a local branch that has no remote tracking branch yet |
| Clean working tree | No uncommitted changes; there may still be unpushed commits |

Remote status can become stale until a fetch. “Clean” does not mean “published,” and “published branch” does not mean “deployed website.”

## Why a push can change the public website

Our [Pages workflow](../.github/workflows/pages.yml) listens for pushes to `main`, runs checks, builds `dist`, and deploys that artifact. A successful push to `main` can therefore publish a new website. The current workflow does not deploy an arbitrary feature branch merely because that branch was uploaded.

GitHub Pages serves built website files. It does not make browser-local notes part of a Git commit. [GitHub's Pages introduction](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) explains static hosting.

## Try these read-only commands

```sh
git status --short --branch
```

```sh
git log -5 --oneline
```

```sh
git diff --stat
```

The first shows status, the second recent commits, and the third a summary of unstaged edits. An empty `git diff --stat` does not list untracked files or staged edits; use `git status` as well. Read these results before deciding whether to commit, publish a branch or deploy.

**Check your understanding:** Does pushing a new Save-button implementation back up yesterday's private notes? **Answer:** No. Source-code history and personal-data backups are separate.

Continue with [the web development tools](04-web-react-typescript-and-vite.md).
