# Workflow

## Day-to-Day Commands

```bash
npm run dev
npm run start
npm run reset
```

- `dev` starts the local app for development.
- `start` runs the compiled production server.
- `reset` removes the local SQLite database.

## Git Hooks

- The pre-commit hook runs `npm run lint`.
- Keep the hook lightweight and deterministic.

## Working Rules

- Do not change backend API behavior unless the task explicitly requires it.
- Do not remove the snapshot model unless the task explicitly requires a persistence change.
- Prefer the smallest change that satisfies the request.
