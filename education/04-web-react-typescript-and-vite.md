# 4. Web pages and the development tools

Several names describe different layers of the same app. You do not need to choose between React, TypeScript and Vite: Calendar182 uses them together.

## What runs in the browser

**HTML** describes page structure, **CSS** controls presentation, and **JavaScript** supplies behavior. A note editor has a text area in the page, styling around it, and behavior that reacts when you type or choose Save.

**React** organizes interface code into components. A component is a reusable part of the interface, such as a calendar view or backup panel. Components receive inputs called **props** and can hold changing **state**. [React's first-component lesson](https://react.dev/learn/your-first-component) introduces those building blocks.

In [`src/App.tsx`](../src/App.tsx), `useState` holds the selected date and view. [`src/useNotes.ts`](../src/useNotes.ts) holds drafts and saved-note state. A **hook** is a function following React's hook conventions; our `useNotes` groups related behavior for the app to use.

Typing changes a draft. React updates the displayed interface to reflect that state. It does not automatically turn every state change into a database write. Our Save code explicitly performs that separate step.

## JavaScript, TypeScript and TSX

**TypeScript** adds type checking to JavaScript. For example:

```ts
function labelForCount(count: number): string {
  return `${count} notes`
}
```

The annotations say the function expects a number and returns text. Type checks can catch mistakes while developing. They do not make an untrusted server response safe at runtime; that still needs validation. [TypeScript's introduction](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html) explains its relationship to JavaScript.

`.tsx` files can contain TypeScript and JSX, the markup-like syntax used to describe React elements. Here is a teaching example, not a patch to the app:

```tsx
function SaveFeedback({count}: {count: number}) {
  return <p role="status">{count} notes saved on this device.</p>
}
```

The braces insert a JavaScript value into the element. The status role gives the message meaning to assistive technology as well as displaying it visually.

## Tools used before the browser runs the app

| Tool or file | Purpose in Calendar182 |
| --- | --- |
| Node.js | Runs development tools outside the browser |
| npm | Installs packages and runs named project commands |
| `package.json` | Lists dependencies and command scripts |
| `package-lock.json` | Records the dependency resolution used for reproducible installs |
| Vite | Serves the development app and builds deployment files |
| `tsc` | Performs TypeScript compilation/checking in our build |
| Oxlint | Checks source for configured coding problems |

Vite has a development server and a production build step. Our `build` script runs `tsc -b` before `vite build`. [Vite's guide](https://vite.dev/guide/) explains the tool's two roles.

## Try tracing a command

1. Open [`package.json`](../package.json).
2. Find `scripts.build` and identify its two programs.
3. Find `build:computer` and `build:cloud`.
4. Compare their output folders with the ordinary `build` output.

The ordinary build creates `dist/`. The computer build targets `prototype/sync/calendar-dist/`; that folder can be the live Mac-served bundle, so do not run that build as an unplanned exercise. The separate cloud build targets its own ignored folder.

For a gentle development preview, use `npm run dev` only in a free local terminal, open the address it prints, and stop that development process with Control-C afterward. It uses its own browser origin and does not start the Python sync backend.

**Check your understanding:** Does opening `index.html` directly from Finder run the source app correctly? **Answer:** No. The project expects Vite's transformation and HTTP serving rather than opening its TypeScript source as a plain file.

For a gentler introduction to the syntax, read [small pieces of code](04a-reading-code.md). Otherwise continue with [addresses, HTTP and APIs](05-addresses-http-and-apis.md).
