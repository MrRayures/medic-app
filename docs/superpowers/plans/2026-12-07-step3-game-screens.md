# Étape 3 — Tableau de bord, stats et options de partie en Svelte — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sortir le tableau de bord, les stats et les options de partie du routeur par hash pour en faire trois pages Astro avec un îlot Svelte chacune.

**Architecture:** Un layout `GameLayout.astro` (en-tête avec navigation de partie en liens, pied « Quitter la partie ») sert les pages `/game/`, `/game/stats/`, `/game/options/` et la page de transition `/game/flow/`. Le parcours de soin reste dans `game-router` sur `/game/flow/` jusqu'à l'étape 4 ; ses sorties renvoient vers `/game/`.

**Tech Stack:** Astro 7, Svelte 5, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-astro-svelte-ui-design.md` (étape 3)

## Global Constraints

- Mêmes textes, mêmes champs, même comportement ; seul le rendu est harmonisé
- Composants de `game/` sans accès IndexedDB ; seuls les `*Screen.svelte` appellent `src/data/db.ts`
- Un seul îlot `client:load` par page
- Sans partie courante : état vide « Partie introuvable. » + « Charger une partie » (`/game/load`)
- Liens internes vers les pages de partie avec la barre finale (`/game/stats/`) : sortie `directory` d'Astro

## Review Focus

- Nom de partie ou de zone contenant du HTML : affiché tel quel
- Patient abandonné (non soigné) : retiré au prochain « Soigner un joueur », numéro suivant sans trou
- Stats d'une partie sans patient : 0, « Aucune », 0 %
- Options : temps de soin vide/0 → 30, < 5 → 5 (même règle que la création)
- Retour navigateur depuis `/game/flow/` : revient au tableau de bord sans erreur

---

### Task 1: Logique pure (TDD)

**Files:** Create `src/lib/game/patients.ts`, `src/lib/game/stats.ts`; Modify `src/lib/game/createGame.ts` (export `normalizeHealTime`), `src/data/db.ts` (`getCurrentGame`); Test `tests/lib/game/patients.test.ts`, `tests/lib/game/stats.test.ts`, `tests/data/db.test.ts`

- [ ] `startPatient(game: Game, now: Date): { game: Game; player: Player }` : retire les patients non soignés, ajoute un patient `id` = rang sur 3 chiffres (`'001'`)
- [ ] `computeStats(players, injuries, localisations): GameStats` avec `interface GameStats { total; healed; dead; topLocalisation: string; topInjury: string; protectedPct: number }` — seuls les patients soignés comptent ; libellés `« Nom (n) »` ou `'Aucune'`
- [ ] `getCurrentGame(): Promise<Game | undefined>` dans `db.ts`, testé
- [ ] Commit `feat(lib): add patient and stats helpers`

### Task 2: Pages de partie

**Files:** Create `src/layouts/GameLayout.astro`, `src/components/game/{PatientList,DashboardScreen,StatsList,StatsScreen,GameOptionsForm,GameOptionsScreen,NoGame}.svelte`, `src/pages/game/{index,stats,options,flow}.astro`; Delete `src/pages/game/[...id].astro`, `src/elements/player-form.ts`; Modify `src/elements/game-router.ts`

- [ ] `PatientList { players: Player[] }` (soignés, plus récent en premier, icône `dead`/`win`, `#id`, statut · heure)
- [ ] `StatsList { stats: GameStats }` ; `GameOptionsForm { game: Game; onsubmit(input: NewGameInput) }`
- [ ] `game-router` : routes `injury/*` seulement ; dashboard/stats/options → `/game/`
- [ ] Contrôle manuel : soigner un joueur de bout en bout, stats, options → commit `feat(game): migrate dashboard, stats and game options to Svelte`

### Task 3: Styleguide, verify, merge

- [ ] Exemples `PatientList`, `StatsList`, `GameOptionsForm`, `NoGame`
- [ ] `npm run verify` → commit → merge `--no-ff` dans `develop`
