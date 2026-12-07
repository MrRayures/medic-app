# Medic App — Claude Code

PWA assistant medic pour l'airsoft : offline-first, mobile, dark-only.
Detailed conventions live in `.claude/rules/` — this file only sets how to work.

## Stack

Astro 7 (static) · TypeScript strict · Svelte 5 · Tailwind CSS 4 ·
IndexedDB (`idb`) · `@vite-pwa/astro` · Vitest · ESLint · Prettier · npm (Node 22.23+, Volta)

## Map

```
src/
├── components/   # ui/ (Svelte primitives), game/ (Svelte), layout/ (Astro)
├── elements/     # Legacy custom elements (being migrated to Svelte)
├── lib/          # Pure game logic
├── styleguide/   # Dev-only /styleguide page
├── data/         # IndexedDB layer, schema, defaults
├── layouts/      # BaseLayout, AppLayout
├── pages/        # File-based routing (/game/* via hash router)
└── styles/       # global.css (Tailwind layers)
tests/            # Vitest, mirrors src/
```

## Scripts

- `npm run dev` — dev server (localhost:4321)
- `npm run verify` — lint + astro check + tests + build (**release gate only**)
- `npm run preview` — test the build (service worker, offline)
- `npm run format` — Prettier

## Rules index (`.claude/rules/`)

| Topic                            | File                                      |
| -------------------------------- | ----------------------------------------- |
| Git workflow, identity, releases | `git.md`                                  |
| Tests & verification             | `testing.md`                              |
| Tailwind / CSS                   | `tailwind.md`, `css.md`                   |
| Svelte components, styleguide    | `svelte.md`                               |
| Custom elements (legacy)         | `elements.md`                             |
| IndexedDB, PWA, offline          | `pwa-data.md`                             |
| Astro, HTML, a11y                | `astro.md`, `html.md`, `a11y.md`          |
| TypeScript / JavaScript          | `typescript.md`, `javascript.md`          |
| Security, performance, SEO       | `security.md`, `performance.md`, `seo.md` |

## How to work

- Plan first: analyze, explore, describe the change, **wait for approval** before editing code
  (trivial explicitly requested fixes excepted)
- Fast iteration on branches: no mandatory checks while iterating; full `verify` before a release
- Minimal, focused changes — no drive-by refactors
- If a change breaks something: stop, revert the last change, find the root cause, fix once
- Never commit, push or merge without explicit approval; always as `mrrayures@gmail.com`
- Code, commits and code comments in English; talk to the user in French
- Do not modify `.env*`, lock files (except via npm install), `.github/` unless asked
