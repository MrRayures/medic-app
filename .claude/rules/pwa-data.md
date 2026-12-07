# PWA & Data — offline-first

The app is used in the field, often without network: everything must work offline.

## IndexedDB (`src/data/`)

- All access goes through `src/data/db.ts` (wrapper on `idb`) — no raw `indexedDB` elsewhere
- Types live in `src/data/schema.ts`; built-in content in `src/data/defaults/`
- Schema change → bump `DB_VERSION` and add an `upgrade` step for the old version
  (`if (oldVersion < N) { … }`) — never delete user stores or data
- Defaults are merged with user custom data (`getMerged*`), never written over it
- Imported JSON is untrusted: validate shape and types before writing (type guards)
- Every exported db function has a test in `tests/data/` (with `fake-indexeddb`)

## Storage

- IndexedDB for app data; no `localStorage` for structured data
- No secrets or personal data beyond what the game needs (player names / ids)

## Service worker (`@vite-pwa/astro`)

- `registerType: 'autoUpdate'` — a new build replaces the old one on next load
- Precache glob covers html, js, css, svg, png, woff2 — any new asset type must be added
- Every page is prerendered and precached; `ignoreURLParametersMatching: [/.*/]` serves the
  precached page whatever its query, `experimental.directoryAndTrailingSlashHandler` covers
  `/page` and `/page/`
- Test offline only on the build: `npm run build && npm run preview`, then DevTools → offline

## Performance on device

- Mobile, outdoor, one hand: touch targets ≥ 48px, high contrast, no hover-only action
- Ship no JS library unless needed; keep fonts subset and `font-display: swap`
