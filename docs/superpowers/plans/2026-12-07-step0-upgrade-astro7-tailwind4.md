# Étape 0 — Montée Node / Astro 7 / Tailwind 4 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Monter Node, Astro (5.18 → 7), Tailwind (3.4 → 4) et l'outillage sans aucun changement fonctionnel ni visuel.

**Architecture:** Tailwind passe d'abord en v4 sur Astro 5 (isole le changement CSS), puis Astro monte en 7 avec ses intégrations, puis l'outillage. Les tokens quittent `tailwind.config.mjs` pour un bloc `@theme` dans `src/styles/global.css`.

**Tech Stack:** Astro 7, Vite 8, Tailwind 4 (`@tailwindcss/vite`), `@vite-pwa/astro` 2, Volta, Vitest, ESLint 10.

**Spec:** `docs/superpowers/specs/2026-12-07-astro-svelte-ui-design.md` (étape 0)

## Global Constraints

- Node ≥ 22.23.4 (exigé par Astro 7 et eslint-plugin-astro 3), épinglé par Volta dans `package.json`
- `output: 'static'` conservé (hébergement OVH mutualisé)
- Aucun changement fonctionnel ; rendu visuel identique à `develop`
- Racine à 62,5 % : `1rem = 10px` ; les nombres d'espacement valent des px (`p-16` = 1.6rem)
- Commits en `mrrayures@gmail.com`, branche `feature/upgrade-astro-7`

## Review Focus

- Barres de progression (timer, diagnostic) : en v4 `scale-x-0` utilise la propriété `scale`, qui annule un `transform: scaleX()` inline → la barre resterait vide. Le JS doit écrire `style.scale`.
- Dialog de protection balistique : le preflight v4 supprime la marge auto des `<dialog>` → il doit rester centré (`m-auto`).
- Boutons sans `c-btn` (navigation de partie, zones du corps) : le preflight v4 met `cursor: default` → rétablir `cursor: pointer` en base.
- Interlignage des textes `text-xs`…`text-xl` : en v4 chaque taille porte un `line-height` par défaut ; nos tailles n'en avaient pas → réinitialiser le namespace `--text-*`.
- Mise à jour PWA : après build, `sw.js` est généré et l'app se recharge hors ligne (vérif manuelle `npm run preview`).

---

### Task 1: Épingler Node ≥ 22.23

**Files:** Modify: `package.json` (bloc `volta`)

- [ ] **Step 1:** `volta pin node@22` puis vérifier `node -v` ≥ `v22.23.4`
- [ ] **Step 2:** `npm run build` → `Complete!` (aucun changement attendu)
- [ ] **Step 3:** Commit `chore(node): pin Node 22 LTS latest via Volta`

### Task 2: Tailwind 3 → 4 (sur Astro 5)

**Files:**

- Modify: `src/styles/global.css`, `astro.config.mjs`, `package.json`, `src/elements/countdown-timer.ts`, `src/elements/game-router.ts`, `src/elements/body-selector.ts`
- Delete: `tailwind.config.mjs`

- [ ] **Step 1:** `npm uninstall @astrojs/tailwind` puis `npm install -D tailwindcss@^4 @tailwindcss/vite@^4`
- [ ] **Step 2:** `astro.config.mjs` : retirer l'intégration `tailwind`, ajouter `vite: { plugins: [tailwindcss()] }`
- [ ] **Step 3:** `global.css` : `@import "tailwindcss";` remplace les 3 `@tailwind` ; ajouter un bloc `@theme` :
    - `--spacing: 0.1rem;` (tous les nombres = px)
    - `--color-*` : `primary #ffffff`, `secondary #2dedf5`, `bg #111111`, `surface #1a1a2e`, `muted #888888`, `danger #ff4444`, `success #44ff88` (palette par défaut conservée pour `black`)
    - `--font-primary: "Fira Code", monospace;`
    - `--text-*: initial;` puis `--text-xs` … `--text-xl` avec les `clamp()` actuels de `tailwind.config.mjs` (sans line-height)
    - `--radius-*: initial;` puis `--radius-sm 0.4rem`, `--radius-md 0.6rem`, `--radius-lg 0.8rem`, `--radius-xl 1.2rem`
    - `--container-content: 48rem;`
- [ ] **Step 4:** z-index nommés en `@utility` : `z-above` 1, `z-sticky` 50, `z-fixed` 100, `z-overlay` 5000, `z-modal` 6000
- [ ] **Step 5:** `theme('colors.secondary')` → `var(--color-secondary)`, `theme('spacing.4')` → `calc(var(--spacing) * 4)` ; en `@layer base` ajouter `button:not(:disabled), [role="button"]:not(:disabled) { cursor: pointer; }`
- [ ] **Step 6:** Barres de progression : `bar.style.transform = scaleX(p)` → `bar.style.scale = \`${pct / 100} 1\``(timer et diagnostic) ; dialog : ajouter`m-auto`; retirer`[&[hidden]]:hidden`du Loader (le preflight v4 respecte`hidden`)
- [ ] **Step 7:** Supprimer `tailwind.config.mjs` ; `npm run build` → `Complete!`
- [ ] **Step 8:** Contrôle visuel mobile (375×812) de `/`, `/game/new`, `/game/load`, `/options`, puis parcours : dashboard → zone → dialog → diagnostic (barre qui progresse) → soin (timer) → résultat. Identique à `develop`.
- [ ] **Step 9:** Commit `refactor(styles): migrate to Tailwind 4 with @theme tokens`

### Task 3: Astro 5 → 7 et intégrations

**Files:** Modify: `package.json`, `astro.config.mjs`, fichiers `.astro` signalés par le compilateur

- [ ] **Step 1:** `npx @astrojs/upgrade` (Astro + intégrations officielles) puis `npm install -D @vite-pwa/astro@^2`
- [ ] **Step 2:** `astro.config.mjs` : `compressHTML: true` (garde les espaces entre éléments inline, défaut v7 = `'jsx'`) ; aucun flag `experimental` présent
- [ ] **Step 3:** `npm run build` ; corriger toute erreur du compilateur Rust (balises non fermées, imbrications invalides)
- [ ] **Step 4:** `npm run preview` : loader masqué après navigation (événements `astro:before-preparation` / `astro:page-load`), `sw.js` généré, app rechargée hors ligne
- [ ] **Step 5:** Refaire le contrôle visuel de la Task 2 Step 8
- [ ] **Step 6:** Commit `chore(deps): upgrade to Astro 7`

### Task 4: Outillage

**Files:** Modify: `package.json`, `eslint.config.mjs` (si l'API change), `vitest.config.ts` (si besoin)

- [ ] **Step 1:** `npm install -D eslint-plugin-astro@^3 prettier-plugin-astro@^1 vitest@latest @astrojs/check@latest`
- [ ] **Step 2:** `npm run verify` → lint 0 erreur, check 0 erreur, 14 tests verts, build `Complete!`
- [ ] **Step 3:** Commit `chore(deps): upgrade lint, format and test tooling`

### Task 5: Docs, règles, merge

**Files:** Modify: `CLAUDE.md` (stack), `.claude/rules/tailwind.md`, `.claude/rules/css.md`, `.claude/agents/quality-checker.md`, `.claude/agents/a11y-checker.md`

- [ ] **Step 1:** Remplacer « `tailwind.config.mjs` source unique » par « bloc `@theme` de `src/styles/global.css` », `theme()` par `var(--…)`, et Astro 5 / Tailwind 3 par Astro 7 / Tailwind 4
- [ ] **Step 2:** Commit `docs(rules): align rules with Astro 7 and Tailwind 4`
- [ ] **Step 3:** `git switch develop && git merge --no-ff feature/upgrade-astro-7`, `npm run verify` sur develop, supprimer la branche
