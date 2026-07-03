# AGENTS.md

Weather Starter is a Singapore weather dashboard with a Node/Express backend, a React/Vite/Tailwind frontend, and SQLite persistence through Drizzle.

## Keep In Mind

- The frontend uses relative `/api` requests.
- The app uses a snapshot model for weather data.
- Keep the map, add-location flow, and refresh flow intact unless a task explicitly changes them.
- Keep backend API behavior stable unless a task explicitly asks for API changes.

## Common Commands

```bash
npm run lint
npm test
npm run build
npm run verify
```

- `lint` runs ESLint from the repo root.
- `test` runs the Vitest suite.
- `build` compiles the frontend and backend.
- `verify` runs lint, tests, and build in one pass.

## See Also

- [Architecture](docs/architecture.md)
- [Backend](docs/backend.md)
- [Frontend](docs/frontend.md)
- [Themes](docs/THEMES.md)
- [Verification](docs/verification.md)
- [Workflow](docs/workflow.md)
- [Cleanup Notes](docs/cleanup.md)

## Suggested Docs Layout

```text
docs/
  architecture.md
  backend.md
  cleanup.md
  frontend.md
  THEMES.md
  verification.md
  workflow.md
```
