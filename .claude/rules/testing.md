# Testing & Verification

## When to verify

- **While iterating on a branch**: no mandatory checks — keep the loop fast.
  Run `npm test` or `npm run check` only when touching risky logic (data layer, migrations).
- **Before a release / hotfix**: `npm run verify` must pass with 0 errors
  (`lint` → `check` → `test` → `build`), then a manual pass on `npm run preview`.
- Never claim a release is ready if `verify` fails.

## Tools

- Runner: **Vitest** (`npm test`, `npm run test:watch`)
- IndexedDB in tests: `fake-indexeddb` (`import 'fake-indexeddb/auto'`)
- Type check: `npm run check` (`astro check`, covers `.astro` + `.ts`)
- Lint: `npm run lint` (ESLint flat config, `eslint.config.mjs`)

## Conventions

- Tests live in `tests/`, mirroring `src/` (`src/data/db.ts` → `tests/data/db.test.ts`)
- File name: `<module>.test.ts`
- `describe` per module/function, `it('should …')`
- Arrange → Act → Assert, one behavior per test
- No skipped test without a comment explaining why

## What to test

- Always: `src/data/` (db, merges, import/export, migrations), pure utilities, game logic
- Svelte components: logic extracted into `src/lib/` is tested; rendering is checked in the
  styleguide and by hand
- Never: CSS, framework internals, implementation details

## Async

- `await` every async assertion — no arbitrary `setTimeout` in tests
- Reset IndexedDB state between tests (new DB name or delete it in `beforeEach`)
