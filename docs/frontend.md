# Frontend

## Responsibilities

- Keep the dashboard UI, theming, and interaction flow in `frontend/`.
- Use the existing store and API client for data flow.
- Keep the map, add-location, refresh, and theme selector interactions consistent.

## Important Files

- `frontend/src/main.tsx` mounts the app.
- `frontend/src/App.tsx` and `frontend/src/components/Layout.tsx` define the shell.
- `frontend/src/state/store.tsx` owns app state and actions.
- `frontend/src/api.ts` is the browser API client.
- `frontend/src/theme.tsx` defines persisted theme choices.
- `frontend/src/index.css` defines theme tokens and global surface styling.

## Styling Conventions

- Prefer the shared theme variables and helper classes instead of hardcoded one-off colors.
- Keep theme-specific adjustments in `frontend/src/index.css` and `frontend/src/theme.tsx`.
- Preserve the current card, map, and sidebar patterns unless a task explicitly asks for a redesign.

## UI Flow Notes

- The add-location flow still drives location creation.
- Refresh stays a per-location action.
- The map is a display and selection surface, not a replacement for adding locations.
