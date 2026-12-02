# Dayframe — TypeScript task board

Dayframe is a small, responsive sprint board written in strict TypeScript. Add tasks, move them through a three-column workflow, sort by due date, filter high-priority work, and group tasks by project. Your board is saved in this browser with local storage.

## Live demo

Open the [Dayframe demo](https://almaz7869.github.io/type-sprout/).

## Run locally

```bash
npm ci
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## TypeScript in the project

- `Status` and `Priority` are string-union types, so task transitions stay within known values.
- `Task` defines the data used by the board, form, and local storage.
- Unknown stored JSON is checked with type guards before it is used.
- The project enables strict type checking and builds with Vite.

## Features

- Add tasks with a project, due date, status, and priority
- Move a task to the next status or remove it
- Search by task title, notes, or project
- Filter by status and high priority
- Sort tasks by due date
- View live open, in-progress, and completed counts
- Keep the board on this device with browser local storage

## Publish

The included GitHub Actions workflow compiles the TypeScript project and deploys the `dist` folder to GitHub Pages whenever you push to `main`.
