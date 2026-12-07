# Étape 2 — Écrans hors partie en Svelte — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrer accueil, nouvelle partie, charger et options vers des composants Svelte, et supprimer les custom elements correspondants.

**Architecture:** Composants d'affichage dans `src/components/game/` et `src/components/options/` (données par props) ; un composant `*Screen.svelte` par page charge IndexedDB et câble les actions ; logique pure dans `src/lib/`.

**Tech Stack:** Astro 7, Svelte 5, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-astro-svelte-ui-design.md` (étape 2)

## Global Constraints

- Mêmes textes, mêmes champs, même comportement qu'aujourd'hui ; seul le rendu est harmonisé
- Composants d'affichage sans accès IndexedDB ; seuls les `*Screen.svelte` appellent `src/data/db.ts`
- Un seul îlot `client:load` par page
- Chaque composant d'affichage a un exemple dans le styleguide

## Review Focus

- Nom de partie contenant `<script>` ou des apostrophes : affiché tel quel, jamais interprété
- Temps de soin vide, `0` ou négatif à la création : partie créée avec 30 s (comportement actuel `|| 30`), valeur < 5 ramenée à 5
- Suppression de la dernière partie : l'état vide « Aucune partie sauvegardée. » apparaît sans rechargement
- Voix de synthèse chargées de façon asynchrone (`voiceschanged`) : la liste se remplit quand elles arrivent
- Import d'un fichier JSON invalide : message d'erreur visible, données inchangées

---

### Task 1: Logique pure (TDD)

**Files:** Create `src/lib/game/createGame.ts`, `src/lib/format.ts`, `src/lib/speech.ts`, `src/lib/download.ts`; Test `tests/lib/game/createGame.test.ts`, `tests/lib/format.test.ts`

- [ ] Tests `createGame` : trim du nom et du lieu ; `healTime` `NaN`/`0`/négatif → 30 ; `3` → 5 ; `45.6` → 46 ; `settings = { death, healTime, medicLevel: 1, medicXp: 0, medicPerks: [] }` ; `players = []` ; `id` et `date` injectables
- [ ] `createGame(input: NewGameInput, now?: Date, id?: string): Game` avec `interface NewGameInput { name: string; location: string; healTime: number; death: boolean }`
- [ ] Tests `formatDate('2026-12-07T10:05:00Z')` → `07/12/2026` ; `formatTime` → `HH:mm` fr-FR (fuseau du test fixé via `process.env.TZ = 'UTC'`)
- [ ] `speech.ts` : `loadVoices(): Promise<SpeechSynthesisVoice[]>` (attend `voiceschanged` si vide, 1 s max) ; `speak(text: string, voiceName?: string): void` (fr-FR, rate 0.9, annule la lecture en cours) ; no-op si `speechSynthesis` absent
- [ ] `download.ts` : `downloadJson(filename: string, json: string): void`
- [ ] Tests verts → commit `feat(lib): extract game creation, formatting and speech helpers`

### Task 2: Nouvelle partie et charger

**Files:** Create `src/components/game/GameForm.svelte`, `GameFormScreen.svelte`, `GameList.svelte`, `GameListScreen.svelte`; Modify `src/pages/game/new.astro`, `src/pages/game/load.astro`; Delete `src/elements/game-form.ts`, `src/elements/game-list.ts`

- [ ] `GameForm` — `{ defaults: { healTime: number; death: boolean }; onsubmit: (input: NewGameInput) => void }` ; champs et textes actuels ; boutons « Créer la partie » / « Annuler » (`href="/"`)
- [ ] `GameList` — `{ games: Game[]; onload: (id: string) => void; ondelete: (id: string) => void }` ; carte par partie (nom, date, lieu, patients, mort) ; `EmptyState` + « Créer une partie » si vide
- [ ] Screens : chargent `getSettings` / `getAllGames`, sauvegardent, `setCurrentGameId`, puis `window.location.href = '/game/'` (page encore pilotée par `game-router` jusqu'à l'étape 3)
- [ ] Pages : `PageTitle` + îlot ; plus de `<script>` d'import d'éléments
- [ ] Contrôle manuel création / chargement / suppression → commit `feat(game): migrate new and load game screens to Svelte`

### Task 3: Options

**Files:** Create `src/components/options/VoiceSelector.svelte`, `InjuryEditor.svelte`, `OptionsScreen.svelte`; Modify `src/pages/options.astro`; Delete `src/elements/voice-selector.ts`, `src/elements/injury-editor.ts`

- [ ] `VoiceSelector` — `{ voices: SpeechSynthesisVoice[] | null /* null = non supporté */; value: string; onchange: (name: string) => void; ontest: () => void }` ; groupes « Français » / « Autres »
- [ ] `InjuryEditor` — `{ injuries: Injury[]; localisations: Localisation[]; onexport: () => void; onimport: (file: File) => void; onreset: () => void; error?: string }`
- [ ] `OptionsScreen` : charge réglages, voix, blessures, localisations ; export/import (erreur affichée si `importAll` lève) / reset (avec `confirm`)
- [ ] Contrôle manuel → commit `feat(options): migrate options screen to Svelte`

### Task 4: Accueil, styleguide, merge

- [ ] Accueil : `max-w-menu` au lieu de `max-w-[36rem]`
- [ ] Styleguide : exemples `GameForm`, `GameList` (2 parties + vide), `VoiceSelector` (voix fictives + non supporté), `InjuryEditor` (données par défaut de `src/data/defaults/`)
- [ ] `npm run verify` → commit `feat(styleguide): add outside-game screen components` → merge `--no-ff` dans `develop`
