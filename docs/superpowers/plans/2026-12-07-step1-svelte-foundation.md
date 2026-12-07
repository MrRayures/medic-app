# Étape 1 — Socle Svelte, primitives, Icon, styleguide — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Installer Svelte 5, créer la bibliothèque de primitives d'UI et un styleguide dev-only, et corriger l'enregistrement PWA et les assets cassés en build.

**Architecture:** Primitives Svelte dans `src/components/ui/`, rendues statiques depuis Astro ou interactives dans les îlots. Structure de page en Astro (`src/components/layout/`). Styleguide injecté par une intégration locale seulement en `astro dev`.

**Tech Stack:** Astro 7, `@astrojs/svelte` 9, Svelte 5 (runes), Tailwind 4, svelte-check, eslint-plugin-svelte, prettier-plugin-svelte.

**Spec:** `docs/superpowers/specs/2026-12-07-astro-svelte-ui-design.md` (étape 1)

## Global Constraints

- Svelte 5 runes uniquement (`$props`, `$state`, `$derived`, `$bindable`, snippets) — pas de `export let`, pas de slots
- TypeScript strict dans `<script lang="ts">`, props typées par une `interface Props`
- Styles : utilitaires Tailwind et tokens `@theme` ; aucune nouvelle classe `c-*`
- Cibles tactiles ≥ 48px (`min-h-48`) pour Button `md`/`tile` et Checkbox
- Le styleguide n'apparaît ni dans `dist/` ni dans le précache PWA
- Les écrans existants (custom elements) continuent de fonctionner sans changement

## Review Focus

- Build de production : `dist/` ne contient pas `styleguide`, et `sw.js` ne le précache pas
- Build de production : le logo et les icônes s'affichent (aucune URL `/src/assets/` dans `dist/**/*.html`)
- Service worker : enregistré après chargement de `npm run preview` (`navigator.serviceWorker.getRegistration()` non nul) et manifest lié dans `<head>`
- `Icon` avec un nom inconnu : ne casse pas le rendu (rien n'est affiché, avertissement en dev)
- `Dialog` : `Échap` ferme et remet `open` à `false` ; le focus revient au déclencheur

---

### Task 1: Intégration Svelte et outillage

**Files:** Modify `astro.config.mjs`, `package.json`, `eslint.config.mjs`, `.prettierrc`; Create `svelte.config.js`

- [ ] `svelte()` ajouté aux intégrations ; `svelte.config.js` avec `vitePreprocess()` de `@astrojs/svelte`
- [ ] ESLint : `eslint-plugin-svelte` (`svelte.configs.recommended`) + `parserOptions.parser = tseslint.parser` pour `**/*.svelte`
- [ ] Prettier : `"plugins": ["prettier-plugin-astro", "prettier-plugin-svelte"]`
- [ ] Script `check` : `astro check && svelte-check --tsconfig ./tsconfig.json`
- [ ] `npm run verify` vert → commit `chore(svelte): add Svelte 5 integration and tooling`

### Task 2: PWA et assets en build

**Files:** Create `src/env.d.ts`; Modify `src/layouts/BaseLayout.astro`, `src/layouts/AppLayout.astro`, `src/pages/game/[...id].astro`, `src/pages/index.astro`

- [ ] `src/env.d.ts` : références `@unplugin-pwa/core/info` et `@unplugin-pwa/core/vanillajs`
- [ ] `BaseLayout` : lien manifest via `pwaInfo.webManifest.linkTag` (`virtual:pwa-info`) ; `<script>` qui appelle `registerSW({ immediate: true })` (`virtual:pwa-register`)
- [ ] Logo : `import logo from '../assets/images/logo.svg'` puis `src={logo.src}` partout où `/src/assets/images/logo.svg` apparaît dans un `.astro`
- [ ] `npm run build` puis `grep -r "/src/assets" dist --include=*.html` → seules restent les URL des custom elements (migrées aux étapes 2–4)
- [ ] `npm run preview` : registration SW non nulle → commit `fix(pwa): register service worker and bundle layout images`

### Task 3: Icônes et `Icon.svelte`

**Files:** Modify `src/assets/icons/*.svg`; Create `src/components/ui/Icon.svelte`

- [ ] Icônes : `stroke:black` → `stroke:currentColor`, `fill="#333333"` → `fill="currentColor"`
- [ ] `Icon.svelte` — props `{ name: string; size?: 16 | 20 | 24 | 32 (défaut 24); label?: string; class?: string }` ; SVG inline depuis `import.meta.glob('/src/assets/icons/*.svg', { query: '?raw', import: 'default', eager: true })` ; conteneur `inline-flex shrink-0` avec `size-{n}` et `[&>svg]:size-full` ; `aria-hidden="true"` sans `label`, sinon `role="img"` + `aria-label` ; nom inconnu → rien rendu + `console.warn` en dev uniquement
- [ ] Commit `feat(ui): add inline SVG Icon component`

### Task 4: Primitives

**Files:** Create dans `src/components/ui/` : `Button.svelte`, `Badge.svelte`, `Card.svelte`, `EmptyState.svelte`, `ProgressBar.svelte`, `Dialog.svelte`, `PageTitle.svelte`, `SectionTitle.svelte`, `Field.svelte`, `Input.svelte`, `Select.svelte`, `Checkbox.svelte`, `index.ts`; Modify `src/styles/global.css` (`--container-narrow: 28rem`, `--container-dialog: 32rem`, `--container-menu: 36rem`)

Les classes cibles reprennent exactement le rendu des `c-*` actuels de `global.css`.

- [ ] `Button` — `{ variant?: 'primary'|'secondary'|'danger'|'ghost' = 'secondary'; size?: 'sm'|'md'|'tile' = 'md'; href?: string; type?: 'button'|'submit' = 'button'; disabled?: boolean; onclick?: (e: MouseEvent) => void; class?: string; children: Snippet }` → `<a>` si `href`, sinon `<button>`
- [ ] `Badge` — `{ tone?: 'default'|'danger'; children }` ; `Card` — `{ as?: 'div'|'li'|'article'; class?; children }` (`rounded-md bg-surface px-16 py-12`)
- [ ] `EmptyState` — `{ message: string; children?: Snippet }` ; `PageTitle` (h1) et `SectionTitle` (h2) — `{ children; icon?: string }`
- [ ] `ProgressBar` — `{ value: number /* 0..1, borné */; label: string }` → `role="progressbar"`, `aria-valuenow` en %, barre via `style:scale`
- [ ] `Dialog` — `{ open: boolean ($bindable); title: string; children; actions?: Snippet }` → `<dialog>` piloté par `$effect` (`showModal` / `close`), événement `close` remet `open = false`
- [ ] `Field` — `{ id: string; label: string; note?: string; hint?: string; children }` ; `Input` — `{ id; value ($bindable); type?; required?; min?; step?; autocomplete? }` ; `Select` — `{ id; value ($bindable); children }` ; `Checkbox` — `{ id; checked ($bindable); label: string; hint?: string }`
- [ ] `index.ts` : exports nommés de toutes les primitives
- [ ] `npm run check` 0 erreur → commit `feat(ui): add Svelte UI primitives`

### Task 5: En-tête et styleguide

**Files:** Create `src/components/layout/Header.astro`, `src/styleguide/index.astro`, `src/styleguide/DialogDemo.svelte`, `src/styleguide/FormDemo.svelte`; Modify `astro.config.mjs`, `src/layouts/AppLayout.astro`, `src/pages/game/[...id].astro`; Move `src/components/ui/Loader.astro` → `src/components/layout/Loader.astro`

- [ ] `Header.astro` — props `{ backHref?: string }` + slot `nav` ; logo 36px ; utilisé par `AppLayout` et la page de partie (en-tête unique)
- [ ] Intégration locale `styleguide()` dans `astro.config.mjs` : `injectRoute({ pattern: '/styleguide', entrypoint: './src/styleguide/index.astro' })` seulement si `command === 'dev'`
- [ ] Page styleguide : tokens (couleurs, tailles de texte, espacements 4→64, rayons, largeurs), puis chaque primitive avec ses variantes et états (désactivé, focus), icônes (grille de toutes les icônes), démos interactives `client:load` pour `Dialog` et les champs
- [ ] `npm run build` : pas de `styleguide` dans `dist/` ni dans `dist/sw.js`
- [ ] Contrôle visuel `/styleguide` en mobile et desktop → commit `feat(styleguide): add dev-only styleguide and shared header`

### Task 6: Règles et merge

- [ ] Créer `.claude/rules/svelte.md` (runes, props typées, snippets, données par props pour `components/game/`, un îlot par page) ; `astro.md` : « zéro JS sauf écrans interactifs, îlots Svelte » ; `tailwind.md` : les composants Svelte remplacent les classes `c-*`
- [ ] `npm run verify` → commit `docs(rules): add Svelte conventions`
- [ ] Merge `--no-ff` dans `develop`, `verify`, suppression de la branche
