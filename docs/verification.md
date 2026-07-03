# Verification

## Standard Commands

```bash
npm run lint
npm test
npm run build
npm run verify
```

- `npm run lint` runs ESLint from the repository root.
- `npm test` runs Vitest with the runner-based config loader.
- `npm run build` compiles the frontend and backend.
- `npm run verify` runs lint, tests, and build in one pass.

## Extra Checks

```bash
npm run doctor
npm run test:watch
```

- `doctor` checks local health endpoints.
- `test:watch` runs Vitest in watch mode.

## Environment Notes

- The verification flow is Windows-safe as currently configured.
- If a command fails, check whether it is a code issue or a local toolchain/config issue before changing application logic.
