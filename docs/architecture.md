# Architecture

Weather Starter is a Singapore weather dashboard with a Node/Express backend, a React/Vite/Tailwind frontend, and SQLite persistence through Drizzle.

## System Shape

- `backend/` owns the API, weather refresh logic, SQLite storage, and Drizzle schema.
- `frontend/` owns the UI, theme system, local state, and dashboard interactions.
- Development runs the backend and frontend together in one Node process with Vite middleware.
- The frontend calls the backend through relative `/api/*` requests.

## Main Code Areas

- `backend/src/server.ts` boots Express and wires the dev server.
- `backend/src/routes/locations.ts` defines the location API.
- `backend/src/db.ts` handles SQLite access and model updates.
- `backend/src/schema.ts` defines the Drizzle table schema.
- `backend/src/weather.ts` talks to `api-open.data.gov.sg`.
- `frontend/src/state/store.tsx` owns app state and API actions.
- `frontend/src/components/` contains the dashboard UI, map, cards, sidebar, add-location form, and theme selector.
- `frontend/src/theme.tsx` stores the current theme selection.
- `frontend/src/index.css` contains the shared theme tokens and global styling.

## Cross-Cutting Behavior

- Weather is stored as snapshots instead of live recomputation on every render.
- The existing map, add-location flow, and refresh flow are part of the product contract.
- Backend API shape should remain stable unless a task explicitly changes it.
