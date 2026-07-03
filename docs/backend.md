# Backend

## Responsibilities

- Keep API behavior stable unless the task explicitly calls for a change.
- Preserve the snapshot-based weather storage model.
- Route data access through the existing Drizzle/SQLite layer.

## Important Files

- `backend/src/routes/locations.ts` for location CRUD and refresh endpoints.
- `backend/src/db.ts` for storage helpers and persistence logic.
- `backend/src/schema.ts` for table definitions and column names.
- `backend/src/weather.ts` for Singapore weather API integration.
- `backend/src/logger.ts` for structured logging.

## Database Workflow

- Use Drizzle migrations for schema changes.
- Generate migrations with `npm run db:generate`.
- Apply migrations with `npm run db:migrate`.

## API Expectations

- Keep endpoints JSON-based and consistent with the current snapshot model.
- Add new fields by extending the existing snapshot/data flow rather than bypassing it.
- Treat `/api/*` as the browser-facing contract.
