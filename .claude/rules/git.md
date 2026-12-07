# Git — Workflow & Conventions

## Identity

- Always commit as `mrrayures@gmail.com` (repo-local `user.email`)
- Never use the global (work) identity — check `git config --local user.email` before committing
- In a fresh clone or worktree: `git config --local user.email "mrrayures@gmail.com"`

## Branches

- `main` — released code only, one tag per release (`vX.Y.Z`)
- `develop` — integration branch, base of every work branch
- `feature/<name>`, `fix/<name>`, `chore/<name>` — short-lived, created from `develop`
- `hotfix/<name>` — created from `main` for urgent production fixes

## Daily flow (fast iteration)

1. `git switch develop && git pull` then `git switch -c feature/<name>`
2. Small conventional commits, push the branch freely (backup)
3. No mandatory checks while iterating — Prettier on save is enough
4. Feature validated manually (`npm run dev`) → PR to `develop`
5. Merge strategy: **squash** for small branches (PR title = conventional commit),
   `--no-ff` merge for large branches whose commits tell a useful story
6. Delete the branch after merge

## Release (on demand)

1. On `develop`: `npm run verify` (lint + astro check + tests + build) must pass
2. Manual test of the build: `npm run preview` (service worker / offline only work there)
3. Bump `version` in `package.json` (semver) + update `CHANGELOG.md`, commit `chore(release): vX.Y.Z`
4. Fast-forward main: `git switch main && git merge --ff-only develop`
5. Tag and push: `git tag vX.Y.Z && git push origin main --tags`
6. Never squash `develop` into `main` — the branches would diverge

The user pushes `main` and tags himself; Claude never pushes to `main`.

## Hotfix

1. `git switch -c hotfix/<name> main`, fix, `npm run verify`
2. Merge into `main` (tag patch version), then merge `main` back into `develop`

## Commits

```
type(scope): short description

Optional body: explain WHY, not WHAT.
```

- Types: feat, fix, refactor, docs, test, chore, style, perf
- Scope: optional, component or module name (`game`, `treat`, `db`, `styles`…)
- Subject: max 72 chars, imperative mood, English
- One logical change per commit
- Never commit: `.env`, secrets, `node_modules`, `dist`, `dev-dist`
- Never commit, push or merge without explicit user approval
