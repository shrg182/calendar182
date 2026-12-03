# Reading small pieces of code

Use this companion after lesson 4 if the examples still look unfamiliar. The goal is to read one function at a time, not memorize a programming language.

## Values, variables and objects

A **value** is a piece of information. A **variable** gives a value a name so code can refer to it.

```ts
const noteDate = '2026-12-02'
const savedCount = 3
const deleted = false
```

The first value is a **string**, or text. The second is a **number**. The third is a **boolean**, a true/false value. `const` prevents assigning a different value to that variable name; it does not make every object assigned to it permanently immutable.

An **object** groups named properties:

```ts
const operation = {
  date: '2026-12-02',
  text: 'Invented learning note',
  deleted: false,
}
```

`operation.text` accesses its text property. An **array** holds an ordered list of values: `['Month', 'Week', 'Day']`. JSON resembles this object notation but has stricter syntax: property names use double quotes, and JSON cannot contain executable functions or comments.

## Functions, inputs and results

A **function** is a named operation with inputs and a result. Inputs are called parameters in the function definition and arguments when you call it.

```ts
function describeCount(count: number): string {
  return `${count} notes`
}

describeCount(3)
```

This call produces `3 notes`. The backticks create a template string; `${count}` inserts the value. `return` supplies the result. A function can also have a **side effect**, such as writing a database record. Reading a function's name does not reveal every side effect; inspect its body or documentation.

In [`calendar.ts`](../src/calendar.ts), `dateKey()` returns a key from a date's components. In [`notes.ts`](../src/notes.ts), `saveNotes()` performs database writes. They need different kinds of tests because they do different work.

## Conditions and collections

An `if` chooses whether to run a block. `===` compares values without automatic type conversion. `=` assigns a value. These symbols do not mean the same thing.

Methods such as `map()` transform a list, while `filter()` keeps matching entries. In [`useNotes.ts`](../src/useNotes.ts), the Save code filters drafts down to dates whose text actually changed. An arrow such as `item => item.text` is a compact function expression.

`?.` is optional chaining: read a property only when the preceding value is present. `??` supplies a fallback for `null` or `undefined`. A saved note being absent and its text being an empty string can mean different things; our deletion rules check these states deliberately.

## Async work and errors

A database or network request may finish later. A **Promise** represents the eventual result. An `async` function returns a Promise; `await` pauses that function's continuation until the awaited work settles, while other browser work can continue.

This simplified example is for reading, not for pasting into the project:

```ts
async function saveExample() {
  try {
    await commitExampleTransaction()
    showExampleStatus('Saved on this device')
  } catch {
    showExampleStatus('Save failed; keep the draft')
  }
}
```

`commitExampleTransaction` and `showExampleStatus` are invented names. The order is the lesson: report success after the transaction commits. `try` and `catch` describe how failures are handled. `finally`, used in our real save function, runs cleanup such as clearing a busy state on either outcome.

`import` brings exported definitions from another module. That is why following `saveNotes` from `useNotes.ts` leads to another file rather than to an invisible built-in command.

## Try reading before changing

Open `useNotes.ts` and find `async function save()`. Identify the guard that prevents overlapping saves, the operation it awaits, and the failure message. Then find the `finally` block.

**Answer:** The function checks busy/ready/saving state, awaits `saveNotes(updates)`, retains drafts on failure, and clears its saving/busy indicators afterward. You can explain that control flow without understanding every React or IndexedDB detail yet.

Return to [the web-tool lesson](04-web-react-typescript-and-vite.md) or continue with [addresses and APIs](05-addresses-http-and-apis.md).
