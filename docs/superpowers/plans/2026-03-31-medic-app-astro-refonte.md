# Medic App — Astro PWA Refonte — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Medic App (airsoft medic PWA) from Vanilla JS SPA to Astro 5 SSG with TypeScript, Web Components, IndexedDB, and Tailwind + SCSS.

**Architecture:** Astro static pages for shell (home, options, game creation/loading), a single `<game-router>` Web Component handling all in-game navigation via hash routing. Data persisted in IndexedDB via `idb`, with default game data as TS constants merged with user customizations at runtime.

**Tech Stack:** Astro 5, TypeScript strict, Tailwind CSS v3 + SCSS, Web Components, IndexedDB (`idb`), `@vite-pwa/astro` (Workbox), View Transitions API

**Spec:** `docs/superpowers/specs/2026-03-31-medic-app-astro-refonte-design.md`

---

## File Map

### New files to create

```
src/
├── data/
│   ├── schema.ts                    # All TypeScript interfaces + exports
│   ├── defaults/injuries.ts         # 5 default injury types
│   ├── defaults/localisations.ts    # 7 body zones
│   ├── defaults/perks.ts            # Default perks
│   └── db.ts                        # IndexedDB wrapper (idb)
│
├── styles/
│   ├── tokens.scss                  # Design tokens as CSS custom properties
│   └── global.scss                  # Reset, fonts, base styles
│
├── layouts/
│   ├── BaseLayout.astro             # HTML shell, head, meta, PWA, transitions
│   └── AppLayout.astro              # Extends Base, adds navbar
│
├── components/
│   ├── ui/Icon.astro                # SVG icon component
│   └── ui/Loader.astro              # Loading spinner
│
├── elements/
│   ├── game-form.ts                 # Create/edit game form
│   ├── game-list.ts                 # List saved games
│   ├── game-router.ts               # In-game hash router + all views
│   ├── player-form.ts               # Quick patient add
│   ├── body-selector.ts             # Interactive body SVG
│   ├── countdown-timer.ts           # Visual timer
│   ├── treat-checklist.ts           # Step-by-step treatment
│   └── injury-editor.ts             # CRUD for custom injuries/localisations
│
├── pages/
│   ├── index.astro                  # Home page
│   ├── options.astro                # Global options + injury editor
│   └── game/
│       ├── new.astro                # New game page
│       ├── load.astro               # Load game page
│       └── [...id].astro          # Game shell → <game-router>
│
astro.config.mjs                     # Astro + Tailwind + PWA config
tailwind.config.mjs                  # Tailwind v3 config with design tokens
tsconfig.json                        # Astro TS config (strict)
vitest.config.ts                     # Test config
tests/data/db.test.ts                # IndexedDB layer tests
```

### Existing files to keep

```
src/assets/fonts/*.woff2             # Fira Code fonts
src/assets/icons/*.svg               # All SVG icons (injury types, UI)
src/assets/images/body-*.svg         # Body silhouettes
src/assets/images/logo.svg           # App logo
```

### Files to delete (after migration)

```
src/js/**                            # All old JS files
src/assets/css/app.css               # Old monolithic CSS
src/assets/css/app.css.map           # Source map
bs-config.js                         # BrowserSync config
sw.js                                # Old service worker
index.html                           # Old HTML entry
manifest.json                        # Old manifest (replaced by PWA plugin)
site.webmanifest                     # Old webmanifest
```

---

## Task 1: Project Scaffolding

**Files:**

- Create: `package.json` (overwrite)
- Create: `astro.config.mjs`
- Create: `tsconfig.json` (overwrite)
- Create: `tailwind.config.mjs`
- Create: `vitest.config.ts`
- Move: favicons into `public/`

- [ ] **Step 1: Install Astro and dependencies**

```bash
# Remove old node_modules and package-lock
rm -rf node_modules package-lock.json

# Initialize new package.json
npm init -y
```

Then overwrite `package.json`:

```json
{
    "name": "medic-app",
    "version": "2.0.0",
    "type": "module",
    "description": "PWA assistant medic pour l'airsoft",
    "author": "Francois Leproust",
    "license": "MIT",
    "scripts": {
        "dev": "astro dev",
        "build": "astro build",
        "preview": "astro preview",
        "format": "prettier --write .",
        "test": "vitest run",
        "test:watch": "vitest"
    },
    "dependencies": {
        "astro": "^5.0.0",
        "@astrojs/tailwind": "^6.0.0",
        "tailwindcss": "^3.4.0",
        "@vite-pwa/astro": "^0.5.0",
        "idb": "^8.0.0"
    },
    "devDependencies": {
        "sass": "^1.80.0",
        "prettier": "^3.6.0",
        "prettier-plugin-astro": "^0.14.0",
        "vitest": "^2.0.0",
        "fake-indexeddb": "^6.0.0",
        "typescript": "^5.6.0"
    },
    "volta": {
        "node": "22.13.0"
    }
}
```

- [ ] **Step 2: Install dependencies**

```bash
npm install
```

Expected: clean install, no errors.

- [ ] **Step 3: Create Astro config**

Create `astro.config.mjs`:

```javascript
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import AstroPWA from '@vite-pwa/astro';

export default defineConfig({
    output: 'static',
    integrations: [
        tailwind(),
        AstroPWA({
            registerType: 'autoUpdate',
            manifest: {
                name: 'Medic App',
                short_name: 'Medic',
                description: "Assistant medic pour l'airsoft",
                theme_color: '#111111',
                background_color: '#111111',
                display: 'standalone',
                orientation: 'portrait',
                start_url: '/',
                icons: [
                    { src: '/web-app-manifest-192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/web-app-manifest-512x512.png', sizes: '512x512', type: 'image/png' },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
                navigateFallback: '/game/index.html',
                navigateFallbackAllowlist: [/^\/game\/.+/],
                runtimeCaching: [
                    {
                        urlPattern: /^\/game\/.+/,
                        handler: 'NetworkFirst',
                        options: {
                            cacheName: 'game-pages',
                            networkTimeoutSeconds: 3,
                            plugins: [
                                { handlerDidError: async () => Response.redirect('/game/', 302) },
                            ],
                        },
                    },
                ],
            },
        }),
    ],
    vite: {
        css: {
            preprocessorOptions: {
                scss: {
                    additionalData: `@use "src/styles/tokens" as *;`,
                },
            },
        },
    },
});
```

- [ ] **Step 4: Create TypeScript config**

Create `tsconfig.json`:

```json
{
    "extends": "astro/tsconfigs/strict",
    "compilerOptions": {
        "baseUrl": ".",
        "paths": {
            "@data/*": ["src/data/*"],
            "@elements/*": ["src/elements/*"],
            "@components/*": ["src/components/*"],
            "@layouts/*": ["src/layouts/*"],
            "@styles/*": ["src/styles/*"]
        }
    }
}
```

- [ ] **Step 5: Create Tailwind config**

Create `tailwind.config.mjs`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{astro,html,js,ts}'],
    theme: {
        extend: {
            colors: {
                primary: '#ffffff',
                secondary: '#2dedf5',
                bg: '#111111',
                surface: '#1a1a2e',
                danger: '#ff4444',
                success: '#44ff88',
            },
            fontFamily: {
                primary: ['"Fira Code"', 'monospace'],
            },
            fontSize: {
                xs: 'clamp(1rem, 0.5vw + 0.8rem, 1.2rem)',
                sm: 'clamp(1.2rem, 0.5vw + 1rem, 1.4rem)',
                base: 'clamp(1.4rem, 0.5vw + 1.2rem, 1.6rem)',
                lg: 'clamp(1.8rem, 1vw + 1.4rem, 2.4rem)',
                xl: 'clamp(2.4rem, 1.5vw + 1.8rem, 3.2rem)',
            },
            spacing: {
                4: '0.4rem',
                8: '0.8rem',
                12: '1.2rem',
                16: '1.6rem',
                24: '2.4rem',
                32: '3.2rem',
                48: '4.8rem',
                64: '6.4rem',
            },
        },
    },
    plugins: [],
};
```

- [ ] **Step 6: Create Vitest config**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        setupFiles: ['fake-indexeddb/auto'],
    },
    resolve: {
        alias: {
            '@data': '/src/data',
            '@elements': '/src/elements',
            '@components': '/src/components',
            '@layouts': '/src/layouts',
            '@styles': '/src/styles',
        },
    },
});
```

- [ ] **Step 7: Move PWA assets to public/**

```bash
# Favicons are already in root — move them to public/
mv favicon.ico public/favicon.ico
mv favicon.svg public/favicon.svg
mv favicon-96x96.png public/favicon-96x96.png
mv apple-touch-icon.png public/apple-touch-icon.png
mv web-app-manifest-192x192.png public/web-app-manifest-192x192.png
mv web-app-manifest-512x512.png public/web-app-manifest-512x512.png
```

- [ ] **Step 8: Create directory structure**

```bash
mkdir -p src/data/defaults
mkdir -p src/styles/components
mkdir -p src/layouts
mkdir -p src/components/ui
mkdir -p src/elements
mkdir -p src/pages/game
mkdir -p tests/data
```

- [ ] **Step 9: Create minimal index page to verify setup**

Create `src/pages/index.astro`:

```astro
---
---

<html lang="fr">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Medic App</title>
    </head>
    <body>
        <h1>Medic App</h1>
        <p>Setup OK</p>
    </body>
</html>
```

- [ ] **Step 10: Verify build**

```bash
npm run build
```

Expected: `dist/` directory with `index.html`, no errors.

- [ ] **Step 11: Commit**

```bash
git add package.json astro.config.mjs tsconfig.json tailwind.config.mjs vitest.config.ts public/ src/pages/index.astro
git commit -m "chore: scaffold Astro 5 project with TS, Tailwind, PWA"
```

---

## Task 2: Data Schema & Default Data

**Files:**

- Create: `src/data/schema.ts`
- Create: `src/data/defaults/injuries.ts`
- Create: `src/data/defaults/localisations.ts`
- Create: `src/data/defaults/perks.ts`

- [ ] **Step 1: Create TypeScript schema**

Create `src/data/schema.ts`:

```typescript
export interface InjuryStep {
    id: string;
    title: string;
}

export interface Injury {
    id: string;
    name: string;
    death: boolean;
    steps: InjuryStep[];
    deleted?: boolean;
}

export interface Localisation {
    id: string;
    name: string;
    injury: string[];
    injuryProtection: string[];
    deleted?: boolean;
}

export interface Perk {
    id: string;
    name: string;
    unlockLevel: number;
    rechargeTime: number;
    deleted?: boolean;
}

export interface GameSettings {
    death: boolean;
    healTime: number;
    medicLevel: number;
    medicXp: number;
    medicPerks: string[];
}

export interface Player {
    id: string;
    name: string;
    date: string;
    localisation: string;
    injury: string;
    protection: boolean;
    dead: boolean;
    treated: boolean;
}

export interface Game {
    id: string;
    name: string;
    date: string;
    location: string;
    settings: GameSettings;
    players: Player[];
}

export interface AppSettings {
    death: boolean;
    healTime: number;
}

export type CustomStore = 'customInjuries' | 'customLocalisations' | 'customPerks';
```

- [ ] **Step 2: Create default injuries**

Create `src/data/defaults/injuries.ts`:

```typescript
import type { Injury } from '../schema';

export const DEFAULT_INJURIES: readonly Injury[] = [
    {
        id: 'bleeding',
        name: 'Hemorragie legere',
        death: false,
        steps: [{ id: 'bandage', title: 'Appliquer un bandage sur la blessure' }],
    },
    {
        id: 'dislocation',
        name: 'Luxation',
        death: false,
        steps: [
            { id: 'bandage', title: 'Stabiliser la luxation avec un bandage' },
            { id: 'adrenaline', title: "Injecter l'adrenaline au joueur" },
        ],
    },
    {
        id: 'fracture',
        name: 'Fracture',
        death: false,
        steps: [
            { id: 'bandage', title: 'Stabiliser la fracture avec un bandage' },
            { id: 'adrenaline', title: "Injecter l'adrenaline au joueur" },
            { id: 'splint', title: 'Poser une attelle sur la fracture' },
        ],
    },
    {
        id: 'heart-failure',
        name: 'Arret cardiaque',
        death: true,
        steps: [
            { id: 'morphine', title: 'Injecter la morphine au joueur' },
            {
                id: 'defibrilator',
                title: 'Effectuer un massage cardiaque et/ou utiliser le defibrilateur',
            },
        ],
    },
    {
        id: 'heavy-bleeding',
        name: 'Hemorragie massive',
        death: true,
        steps: [
            { id: 'splint', title: 'Appliquer un garrot sur la blessure' },
            { id: 'morphine', title: 'Injecter la morphine au joueur' },
            { id: 'bandage', title: 'Appliquer un bandage sur la blessure' },
        ],
    },
] as const;
```

- [ ] **Step 3: Create default localisations**

Create `src/data/defaults/localisations.ts`:

```typescript
import type { Localisation } from '../schema';

export const DEFAULT_LOCALISATIONS: readonly Localisation[] = [
    {
        id: 'head',
        name: 'Tete',
        injury: ['bleeding', 'heart-failure', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'fracture'],
    },
    {
        id: 'left_arm',
        name: 'Bras gauche',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
    {
        id: 'right_arm',
        name: 'Bras droit',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
    {
        id: 'thorax',
        name: 'Thorax',
        injury: ['bleeding', 'fracture', 'heart-failure', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'fracture'],
    },
    {
        id: 'pelvis',
        name: 'Pelvis',
        injury: ['bleeding', 'fracture', 'heart-failure', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'fracture'],
    },
    {
        id: 'left_leg',
        name: 'Jambe gauche',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
    {
        id: 'right_leg',
        name: 'Jambe droite',
        injury: ['bleeding', 'dislocation', 'fracture', 'heavy-bleeding'],
        injuryProtection: ['bleeding', 'dislocation', 'fracture'],
    },
] as const;
```

- [ ] **Step 4: Create default perks**

Create `src/data/defaults/perks.ts`:

```typescript
import type { Perk } from '../schema';

export const DEFAULT_PERKS: readonly Perk[] = [
    {
        id: 'instant_heal',
        name: 'Soin instantane',
        unlockLevel: 3,
        rechargeTime: 10,
    },
] as const;
```

- [ ] **Step 5: Verify TypeScript compilation**

```bash
npx astro check
```

Expected: no type errors.

- [ ] **Step 6: Commit**

```bash
git add src/data/
git commit -m "feat(data): add TypeScript schema and default game data"
```

---

## Task 3: IndexedDB Data Layer

**Files:**

- Create: `src/data/db.ts`
- Create: `tests/data/db.test.ts`

- [ ] **Step 1: Write failing tests for the DB layer**

Create `tests/data/db.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import {
    initDB,
    getSettings,
    saveSettings,
    getAllGames,
    getGame,
    saveGame,
    deleteGame,
    addPlayer,
    updatePlayer,
    getMergedInjuries,
    getMergedLocalisations,
    saveCustom,
    deleteCustom,
    resetCustom,
    exportAll,
    importAll,
} from '@data/db';
import type { Game, Player, AppSettings, Injury } from '@data/schema';

describe('db', () => {
    beforeEach(async () => {
        // Delete DB between tests for clean state
        const { deleteDB } = await import('idb');
        await deleteDB('medic_app');
        await initDB();
    });

    describe('settings', () => {
        it('should return default settings when none saved', async () => {
            const settings = await getSettings();
            expect(settings).toEqual({ death: false, healTime: 30 });
        });

        it('should save and retrieve settings', async () => {
            const settings: AppSettings = { death: true, healTime: 60 };
            await saveSettings(settings);
            const result = await getSettings();
            expect(result).toEqual(settings);
        });
    });

    describe('games', () => {
        const testGame: Game = {
            id: 'test-1',
            name: 'Test Game',
            date: '2025-10-21T13:00:00.000Z',
            location: 'Paris',
            settings: {
                death: false,
                healTime: 30,
                medicLevel: 1,
                medicXp: 0,
                medicPerks: [],
            },
            players: [],
        };

        it('should return empty array when no games', async () => {
            const games = await getAllGames();
            expect(games).toEqual([]);
        });

        it('should save and retrieve a game', async () => {
            await saveGame(testGame);
            const result = await getGame('test-1');
            expect(result).toEqual(testGame);
        });

        it('should list all games', async () => {
            await saveGame(testGame);
            await saveGame({ ...testGame, id: 'test-2', name: 'Game 2' });
            const games = await getAllGames();
            expect(games).toHaveLength(2);
        });

        it('should delete a game', async () => {
            await saveGame(testGame);
            await deleteGame('test-1');
            const result = await getGame('test-1');
            expect(result).toBeUndefined();
        });
    });

    describe('players', () => {
        const testGame: Game = {
            id: 'game-p',
            name: 'Player Test',
            date: '2025-10-21T13:00:00.000Z',
            location: '',
            settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
            players: [],
        };

        const testPlayer: Player = {
            id: '001',
            name: '',
            date: '2025-10-21T15:00:00.000Z',
            localisation: 'head',
            injury: 'bleeding',
            protection: false,
            dead: false,
            treated: false,
        };

        it('should add a player to a game', async () => {
            await saveGame(testGame);
            await addPlayer('game-p', testPlayer);
            const game = await getGame('game-p');
            expect(game?.players).toHaveLength(1);
            expect(game?.players[0].id).toBe('001');
        });

        it('should update a player', async () => {
            await saveGame({ ...testGame, players: [testPlayer] });
            await updatePlayer('game-p', '001', { treated: true, dead: false });
            const game = await getGame('game-p');
            expect(game?.players[0].treated).toBe(true);
        });
    });

    describe('merged data', () => {
        it('should return default injuries when no customs', async () => {
            const injuries = await getMergedInjuries();
            expect(injuries).toHaveLength(5);
            expect(injuries[0].id).toBe('bleeding');
        });

        it('should merge custom injury over default', async () => {
            const custom: Injury = {
                id: 'bleeding',
                name: 'Custom Bleeding',
                death: false,
                steps: [{ id: 'bandage', title: 'Custom step' }],
            };
            await saveCustom('customInjuries', custom);
            const injuries = await getMergedInjuries();
            const bleeding = injuries.find((i) => i.id === 'bleeding');
            expect(bleeding?.name).toBe('Custom Bleeding');
        });

        it('should filter deleted defaults', async () => {
            await saveCustom('customInjuries', { id: 'bleeding', deleted: true } as Injury);
            const injuries = await getMergedInjuries();
            expect(injuries.find((i) => i.id === 'bleeding')).toBeUndefined();
        });

        it('should add new custom injuries', async () => {
            const custom: Injury = {
                id: 'burns',
                name: 'Brulure',
                death: false,
                steps: [{ id: 'bandage', title: 'Appliquer un pansement' }],
            };
            await saveCustom('customInjuries', custom);
            const injuries = await getMergedInjuries();
            expect(injuries).toHaveLength(6);
        });

        it('should reset customs', async () => {
            await saveCustom('customInjuries', {
                id: 'burns',
                name: 'Brulure',
                death: false,
                steps: [],
            } as Injury);
            await resetCustom('customInjuries');
            const injuries = await getMergedInjuries();
            expect(injuries).toHaveLength(5);
        });
    });

    describe('export/import', () => {
        it('should export and reimport all data', async () => {
            const game: Game = {
                id: 'exp-1',
                name: 'Export Test',
                date: '2025-10-21T13:00:00.000Z',
                location: '',
                settings: { death: false, healTime: 30, medicLevel: 1, medicXp: 0, medicPerks: [] },
                players: [],
            };
            await saveGame(game);
            await saveSettings({ death: true, healTime: 60 });

            const json = await exportAll();

            // Clear DB
            const { deleteDB } = await import('idb');
            await deleteDB('medic_app');
            await initDB();

            await importAll(json);

            const games = await getAllGames();
            expect(games).toHaveLength(1);
            expect(games[0].name).toBe('Export Test');

            const settings = await getSettings();
            expect(settings.death).toBe(true);
        });
    });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test
```

Expected: FAIL — module `@data/db` not found.

- [ ] **Step 3: Implement the IndexedDB layer**

Create `src/data/db.ts`:

```typescript
import { openDB, deleteDB } from 'idb';
import type { IDBPDatabase } from 'idb';
import type { Game, Player, AppSettings, Injury, Localisation, Perk, CustomStore } from './schema';
import { DEFAULT_INJURIES } from './defaults/injuries';
import { DEFAULT_LOCALISATIONS } from './defaults/localisations';
import { DEFAULT_PERKS } from './defaults/perks';

const DB_NAME = 'medic_app';
const DB_VERSION = 1;

const DEFAULT_SETTINGS: AppSettings = {
    death: false,
    healTime: 30,
};

let dbInstance: IDBPDatabase | null = null;

export async function initDB(): Promise<IDBPDatabase> {
    dbInstance = await openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
            if (!db.objectStoreNames.contains('settings')) {
                db.createObjectStore('settings');
            }
            if (!db.objectStoreNames.contains('games')) {
                db.createObjectStore('games', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('customInjuries')) {
                db.createObjectStore('customInjuries', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('customLocalisations')) {
                db.createObjectStore('customLocalisations', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('customPerks')) {
                db.createObjectStore('customPerks', { keyPath: 'id' });
            }
        },
    });
    return dbInstance;
}

async function getDB(): Promise<IDBPDatabase> {
    if (!dbInstance) {
        return initDB();
    }
    return dbInstance;
}

// --- Settings ---

export async function getSettings(): Promise<AppSettings> {
    const db = await getDB();
    const settings = await db.get('settings', 'app');
    return settings ?? { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
    const db = await getDB();
    await db.put('settings', settings, 'app');
}

// --- Games ---

export async function getAllGames(): Promise<Game[]> {
    const db = await getDB();
    return db.getAll('games');
}

export async function getGame(id: string): Promise<Game | undefined> {
    const db = await getDB();
    return db.get('games', id);
}

export async function saveGame(game: Game): Promise<void> {
    const db = await getDB();
    await db.put('games', game);
}

export async function deleteGame(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('games', id);
}

// --- Players ---

export async function addPlayer(gameId: string, player: Player): Promise<void> {
    const db = await getDB();
    const game = await db.get('games', gameId);
    if (!game) return;
    game.players.push(player);
    await db.put('games', game);
}

export async function updatePlayer(
    gameId: string,
    playerId: string,
    data: Partial<Player>,
): Promise<void> {
    const db = await getDB();
    const game = await db.get('games', gameId);
    if (!game) return;
    const index = game.players.findIndex((p: Player) => p.id === playerId);
    if (index === -1) return;
    game.players[index] = { ...game.players[index], ...data };
    await db.put('games', game);
}

// --- Custom Data ---

export async function getCustom<T>(store: CustomStore): Promise<T[]> {
    const db = await getDB();
    return db.getAll(store);
}

export async function saveCustom<T extends { id: string }>(
    store: CustomStore,
    item: T,
): Promise<void> {
    const db = await getDB();
    await db.put(store, item);
}

export async function deleteCustom(store: CustomStore, id: string): Promise<void> {
    const db = await getDB();
    await db.delete(store, id);
}

export async function resetCustom(store: CustomStore): Promise<void> {
    const db = await getDB();
    await db.clear(store);
}

// --- Merge Helpers ---

function mergeWithCustom<T extends { id: string; deleted?: boolean }>(
    defaults: readonly T[],
    customs: T[],
): T[] {
    const merged = new Map<string, T>();
    for (const item of defaults) {
        merged.set(item.id, { ...item });
    }
    for (const item of customs) {
        merged.set(item.id, item);
    }
    return [...merged.values()].filter((item) => !item.deleted);
}

export async function getMergedInjuries(): Promise<Injury[]> {
    const customs = await getCustom<Injury>('customInjuries');
    return mergeWithCustom(DEFAULT_INJURIES, customs);
}

export async function getMergedLocalisations(): Promise<Localisation[]> {
    const customs = await getCustom<Localisation>('customLocalisations');
    return mergeWithCustom(DEFAULT_LOCALISATIONS, customs);
}

export async function getMergedPerks(): Promise<Perk[]> {
    const customs = await getCustom<Perk>('customPerks');
    return mergeWithCustom(DEFAULT_PERKS, customs);
}

// --- Export / Import ---

export async function exportAll(): Promise<string> {
    const db = await getDB();
    const data = {
        settings: await db.get('settings', 'app'),
        games: await db.getAll('games'),
        customInjuries: await db.getAll('customInjuries'),
        customLocalisations: await db.getAll('customLocalisations'),
        customPerks: await db.getAll('customPerks'),
    };
    return JSON.stringify(data);
}

export async function importAll(json: string): Promise<void> {
    const data = JSON.parse(json);
    const db = await getDB();

    if (data.settings) {
        await db.put('settings', data.settings, 'app');
    }
    if (data.games) {
        for (const game of data.games) {
            await db.put('games', game);
        }
    }
    if (data.customInjuries) {
        for (const item of data.customInjuries) {
            await db.put('customInjuries', item);
        }
    }
    if (data.customLocalisations) {
        for (const item of data.customLocalisations) {
            await db.put('customLocalisations', item);
        }
    }
    if (data.customPerks) {
        for (const item of data.customPerks) {
            await db.put('customPerks', item);
        }
    }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test
```

Expected: all tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data/db.ts tests/data/db.test.ts
git commit -m "feat(data): add IndexedDB layer with idb wrapper and tests"
```

---

## Task 4: Design Tokens & Global Styles

**Files:**

- Create: `src/styles/tokens.scss`
- Create: `src/styles/global.scss`

- [ ] **Step 1: Create design tokens**

Create `src/styles/tokens.scss`:

```scss
:root {
    // Colors
    --color-primary: #ffffff;
    --color-secondary: #2dedf5;
    --color-bg: #111111;
    --color-surface: #1a1a2e;
    --color-danger: #ff4444;
    --color-success: #44ff88;
    --color-text: var(--color-primary);
    --color-muted: #888888;

    // Fonts
    --font-primary: 'Fira Code', monospace;

    // Z-index
    --z-below: -1;
    --z-default: auto;
    --z-above: 1;
    --z-sticky: 50;
    --z-fixed: 100;
    --z-overlay: 5000;
    --z-modal: 6000;
}
```

- [ ] **Step 2: Create global styles**

Create `src/styles/global.scss`:

```scss
@use 'tokens';

// Fonts
@font-face {
    font-display: swap;
    font-family: 'Fira Code';
    font-style: normal;
    font-weight: 400;
    src: url('/src/assets/fonts/fira-code-v27-latin-regular.woff2') format('woff2');
}

@font-face {
    font-display: swap;
    font-family: 'Fira Code';
    font-style: normal;
    font-weight: 500;
    src: url('/src/assets/fonts/fira-code-v27-latin-500.woff2') format('woff2');
}

@font-face {
    font-display: swap;
    font-family: 'Fira Code';
    font-style: normal;
    font-weight: 600;
    src: url('/src/assets/fonts/fira-code-v27-latin-600.woff2') format('woff2');
}

@font-face {
    font-display: swap;
    font-family: 'Fira Code';
    font-style: normal;
    font-weight: 700;
    src: url('/src/assets/fonts/fira-code-v27-latin-700.woff2') format('woff2');
}

// Reset
*,
*::before,
*::after {
    box-sizing: border-box;
}

html {
    font-size: 62.5%;
    -webkit-text-size-adjust: none;
    text-size-adjust: none;
    scroll-behavior: smooth;
}

body,
h1,
h2,
h3,
h4,
p,
figure,
blockquote,
dl,
dd {
    margin: 0;
}

ul,
ol {
    margin: 0;
    padding: 0;
    list-style: none;
}

body {
    min-height: 100dvh;
    font-family: var(--font-primary);
    font-size: 1.6rem;
    line-height: 1.4;
    color: var(--color-text);
    background: var(--color-bg);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
    overflow-x: hidden;
}

a {
    color: currentColor;
    text-decoration-skip-ink: auto;
}

img,
picture {
    max-width: 100%;
    display: block;
    height: auto;
}

button {
    appearance: none;
    background: transparent;
    border: none;
    cursor: pointer;
    font: inherit;
    color: inherit;
}

input,
textarea,
select {
    font: inherit;
}

:focus-visible {
    outline: 2px dotted var(--color-secondary);
    outline-offset: 0.4rem;
}

// Reduced motion
@media (prefers-reduced-motion: reduce) {
    *,
    ::before,
    ::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
}

// View transitions
@view-transition {
    navigation: auto;
}

::view-transition-old(root),
::view-transition-new(root) {
    animation-duration: 200ms;
    animation-timing-function: ease-in-out;
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: build passes.

- [ ] **Step 4: Commit**

```bash
git add src/styles/
git commit -m "style: add design tokens and global styles with font faces"
```

---

## Task 5: Layouts & UI Components

**Files:**

- Create: `src/layouts/BaseLayout.astro`
- Create: `src/layouts/AppLayout.astro`
- Create: `src/components/ui/Icon.astro`
- Create: `src/components/ui/Loader.astro`

- [ ] **Step 1: Create BaseLayout**

Create `src/layouts/BaseLayout.astro`:

```astro
---
import { ViewTransitions } from 'astro:transitions';
import '../styles/global.scss';

interface Props {
    title: string;
    description?: string;
}

const { title, description = "Assistant medic pour l'airsoft" } = Astro.props;
---

<!doctype html>
<html lang="fr">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="description" content={description} />
        <title>{title} — Medic App</title>

        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Medic" />

        <ViewTransitions />
    </head>
    <body>
        <slot />
    </body>
</html>
```

- [ ] **Step 2: Create AppLayout**

Create `src/layouts/AppLayout.astro`:

```astro
---
import BaseLayout from './BaseLayout.astro';
import Icon from '@components/ui/Icon.astro';

interface Props {
    title: string;
    description?: string;
    backHref?: string;
}

const { title, description, backHref } = Astro.props;
---

<BaseLayout title={title} description={description}>
    <header class="c-header">
        <div class="c-header-content flex items-center justify-between px-24 py-16">
            <a href="/" class="c-header-logo">
                <img src="/src/assets/images/logo.svg" alt="Medic App" width="45" height="45" />
            </a>
            {backHref && (
                <a
                    href={backHref}
                    class="c-header-back flex items-center gap-8 text-sm opacity-70 hover:opacity-100"
                >
                    <Icon name="arrow-left" size={16} />
                    <span>Retour</span>
                </a>
            )}
            <nav aria-label="Navigation principale">
                <slot name="nav" />
            </nav>
        </div>
    </header>
    <main class="c-content px-24 py-16">
        <slot />
    </main>
</BaseLayout>

<style lang="scss">
    .c-header {
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
        background: var(--color-bg);
        border-block-end: 1px solid var(--color-surface);
    }

    .c-header-logo img {
        display: block;
    }

    .c-content {
        max-width: 48rem;
        margin-inline: auto;
        padding-block-end: 6.4rem;
    }
</style>
```

- [ ] **Step 3: Create Icon component**

Create `src/components/ui/Icon.astro`:

```astro
---
interface Props {
    name: string;
    size?: number;
    class?: string;
}

const { name, size = 24, class: className = '' } = Astro.props;
const href = `/src/assets/icons/${name}.svg`;
---

<img
    src={href}
    alt=""
    width={size}
    height={size}
    class:list={['c-icon', className]}
    loading="lazy"
    decoding="async"
/>

<style>
    .c-icon {
        display: inline-block;
        flex-shrink: 0;
    }
</style>
```

- [ ] **Step 4: Create Loader component**

Create `src/components/ui/Loader.astro`:

```astro
---
---

<div class="c-loader" id="loader" hidden>
    <div class="c-loader-spinner"></div>
    <span>Chargement...</span>
</div>

<style lang="scss">
    .c-loader {
        position: fixed;
        inset: 0;
        z-index: var(--z-overlay);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.6rem;
        background: var(--color-bg);
        color: var(--color-muted);
        font-size: 1.4rem;
    }

    .c-loader-spinner {
        width: 3.2rem;
        height: 3.2rem;
        border: 2px solid var(--color-surface);
        border-top-color: var(--color-secondary);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }
</style>
```

- [ ] **Step 5: Update index.astro to use layouts**

Replace `src/pages/index.astro`:

```astro
---
import AppLayout from '@layouts/AppLayout.astro';
---

<AppLayout title="Accueil">
    <h1 class="text-xl font-bold mb-32">Medic App</h1>
    <p class="text-muted">Setup OK — layouts working</p>
</AppLayout>
```

- [ ] **Step 6: Verify build**

```bash
npm run build
```

Expected: no errors, `dist/index.html` uses the layouts.

- [ ] **Step 7: Commit**

```bash
git add src/layouts/ src/components/ui/ src/pages/index.astro
git commit -m "feat(ui): add BaseLayout, AppLayout, Icon and Loader components"
```

---

## Task 6: Home Page

**Files:**

- Modify: `src/pages/index.astro`

- [ ] **Step 1: Implement the home page**

Replace `src/pages/index.astro`:

```astro
---
import AppLayout from '@layouts/AppLayout.astro';
import Icon from '@components/ui/Icon.astro';
---

<AppLayout title="Accueil">
    <div class="c-home">
        <h1 class="c-home-title">
            <img src="/src/assets/images/logo.svg" alt="" width="64" height="64" />
            Medic App
        </h1>
        <p class="c-home-subtitle">Assistant medic pour l'airsoft</p>

        <nav class="c-home-menu" aria-label="Menu principal">
            <ul class="c-home-menu-list">
                <li>
                    <a href="/game/new" class="c-tile c-tile--primary">
                        <Icon name="file-plus" size={32} />
                        <span>Nouvelle partie</span>
                    </a>
                </li>
                <li>
                    <a href="/game/load" class="c-tile">
                        <Icon name="upload" size={32} />
                        <span>Charger une partie</span>
                    </a>
                </li>
                <li>
                    <a href="/options" class="c-tile">
                        <Icon name="settings" size={32} />
                        <span>Options</span>
                    </a>
                </li>
            </ul>
        </nav>
    </div>
</AppLayout>

<style lang="scss">
    .c-home {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2.4rem;
        padding-block-start: 4.8rem;
        text-align: center;
    }

    .c-home-title {
        display: flex;
        align-items: center;
        gap: 1.6rem;
        font-size: clamp(2.4rem, 4vw, 3.2rem);
    }

    .c-home-subtitle {
        color: var(--color-muted);
        font-size: 1.4rem;
    }

    .c-home-menu {
        width: 100%;
        max-width: 36rem;
        margin-block-start: 2.4rem;
    }

    .c-home-menu-list {
        display: grid;
        gap: 1.6rem;
    }

    .c-tile {
        display: flex;
        align-items: center;
        gap: 1.6rem;
        padding: 2rem 2.4rem;
        border: 1px solid var(--color-surface);
        border-radius: 0.8rem;
        text-decoration: none;
        font-size: 1.6rem;
        font-weight: 500;
        transition:
            background 150ms ease,
            border-color 150ms ease;

        &:hover {
            background: var(--color-surface);
            border-color: var(--color-secondary);
        }
    }

    .c-tile--primary {
        background: var(--color-surface);
        border-color: var(--color-secondary);

        &:hover {
            background: color-mix(in srgb, var(--color-secondary) 15%, transparent);
        }
    }
</style>
```

- [ ] **Step 2: Verify build and test in dev**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat(pages): implement home page with navigation tiles"
```

---

## Task 7: Game Creation & Loading

**Files:**

- Create: `src/elements/game-form.ts`
- Create: `src/elements/game-list.ts`
- Create: `src/pages/game/new.astro`
- Create: `src/pages/game/load.astro`

- [ ] **Step 1: Create game-form Web Component**

Create `src/elements/game-form.ts`:

```typescript
import { initDB, saveGame, getSettings } from '../data/db';
import type { Game } from '../data/schema';

class GameForm extends HTMLElement {
    async connectedCallback(): Promise<void> {
        await initDB();
        const settings = await getSettings();

        this.innerHTML = `
      <form class="c-form" id="game-form">
        <div class="c-field">
          <label class="c-label" for="game_name">
            Nom de la partie <em>(obligatoire)</em>
          </label>
          <input required class="c-input" type="text" id="game_name" autocomplete="off" />
        </div>

        <div class="c-field">
          <label class="c-label" for="game_location">Lieu</label>
          <input class="c-input" type="text" id="game_location" autocomplete="off" />
        </div>

        <div class="c-field">
          <label class="c-label" for="game_heal_time">
            Temps de soin moyen <em>(en secondes)</em>
          </label>
          <input class="c-input" type="number" step="1" min="5" value="${settings.healTime}" id="game_heal_time" />
          <p class="c-hint">Par defaut 30s. Affecte les temps de diagnostic et de soins.</p>
        </div>

        <div class="c-field c-field--checkbox">
          <input class="c-checkbox" type="checkbox" id="game_death" ${settings.death ? 'checked' : ''} />
          <label class="c-label" for="game_death">Mort active ?</label>
          <p class="c-hint">Active le risque de deceder d'une blessure grave.</p>
        </div>

        <div class="c-actions">
          <button type="submit" class="c-btn c-btn--primary">Creer la partie</button>
          <a href="/" class="c-btn c-btn--secondary">Annuler</a>
        </div>
      </form>
    `;

        this.querySelector('#game-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }

    private async handleSubmit(): Promise<void> {
        const name = (this.querySelector('#game_name') as HTMLInputElement).value.trim();
        if (!name) return;

        const location = (this.querySelector('#game_location') as HTMLInputElement).value.trim();
        const healTime =
            Number((this.querySelector('#game_heal_time') as HTMLInputElement).value) || 30;
        const death = (this.querySelector('#game_death') as HTMLInputElement).checked;

        const game: Game = {
            id: crypto.randomUUID(),
            name,
            date: new Date().toISOString(),
            location,
            settings: {
                death,
                healTime,
                medicLevel: 1,
                medicXp: 0,
                medicPerks: [],
            },
            players: [],
        };

        await saveGame(game);
        window.location.href = `/game/${game.id}`;
    }
}

customElements.define('game-form', GameForm);
```

- [ ] **Step 2: Create game-list Web Component**

Create `src/elements/game-list.ts`:

```typescript
import { initDB, getAllGames, deleteGame } from '../data/db';
import type { Game } from '../data/schema';

class GameList extends HTMLElement {
    async connectedCallback(): Promise<void> {
        await initDB();
        const games = await getAllGames();

        if (games.length === 0) {
            this.innerHTML = `
        <div class="c-empty">
          <p>Aucune partie sauvegardee.</p>
          <a href="/game/new" class="c-btn c-btn--secondary">Creer une partie</a>
        </div>
      `;
            return;
        }

        this.innerHTML = `<ul class="c-game-list"></ul>`;
        const list = this.querySelector('.c-game-list')!;

        for (const game of games) {
            list.appendChild(this.createGameCard(game));
        }
    }

    private createGameCard(game: Game): HTMLLIElement {
        const li = document.createElement('li');
        const dateStr = new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(new Date(game.date));
        const locationStr = game.location ? ` a ${game.location}` : '';

        li.innerHTML = `
      <div class="c-game-card" data-id="${game.id}">
        <div class="c-game-card-info">
          <h2 class="c-game-card-title">${game.name}</h2>
          <p class="c-game-card-meta">${dateStr}${locationStr}</p>
          <p class="c-game-card-meta">Patients : ${game.players.length} &middot; Mort : ${game.settings.death ? 'Oui' : 'Non'}</p>
        </div>
        <div class="c-game-card-actions">
          <a href="/game/${game.id}" class="c-btn c-btn--primary c-btn--sm">Charger</a>
          <button type="button" class="c-btn c-btn--danger c-btn--sm" data-delete="${game.id}">Supprimer</button>
        </div>
      </div>
    `;

        li.querySelector('[data-delete]')?.addEventListener('click', async () => {
            await deleteGame(game.id);
            li.remove();
            if (this.querySelector('.c-game-list')?.children.length === 0) {
                this.innerHTML = `
          <div class="c-empty">
            <p>Aucune partie sauvegardee.</p>
            <a href="/game/new" class="c-btn c-btn--secondary">Creer une partie</a>
          </div>
        `;
            }
        });

        return li;
    }
}

customElements.define('game-list', GameList);
```

- [ ] **Step 3: Create new game page**

Create `src/pages/game/new.astro`:

```astro
---
import AppLayout from '@layouts/AppLayout.astro';
---

<AppLayout title="Nouvelle partie" backHref="/">
    <h1 class="text-lg font-bold mb-24">Nouvelle partie</h1>
    <game-form></game-form>
</AppLayout>

<script>
    import '../../elements/game-form';
</script>
```

- [ ] **Step 4: Create load game page**

Create `src/pages/game/load.astro`:

```astro
---
import AppLayout from '@layouts/AppLayout.astro';
---

<AppLayout title="Charger une partie" backHref="/">
    <h1 class="text-lg font-bold mb-24">Parties sauvegardees</h1>
    <game-list></game-list>
</AppLayout>

<script>
    import '../../elements/game-list';
</script>
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: no errors. Pages generated at `/game/new/` and `/game/load/`.

- [ ] **Step 6: Commit**

```bash
git add src/elements/game-form.ts src/elements/game-list.ts src/pages/game/new.astro src/pages/game/load.astro
git commit -m "feat(game): add game creation and loading pages with Web Components"
```

---

## Task 8: Game Shell & Router

**Files:**

- Create: `src/elements/game-router.ts`
- Create: `src/pages/game/[...id].astro`

- [ ] **Step 1: Create the game-router Web Component**

This is the largest component. It manages all in-game routing via hash, renders the appropriate view, and coordinates child Web Components.

Create `src/elements/game-router.ts`:

```typescript
import { initDB, getGame, addPlayer, updatePlayer } from '../data/db';
import type { Game, Player } from '../data/schema';

type Route =
    | 'dashboard'
    | 'options'
    | 'stats'
    | 'injury/localisation'
    | 'injury/check'
    | 'injury/treat'
    | 'injury/result';

class GameRouter extends HTMLElement {
    private gameId = '';
    private game: Game | undefined;
    private currentRoute: Route = 'dashboard';
    private boundHashChange = this.onHashChange.bind(this);

    async connectedCallback(): Promise<void> {
        await initDB();

        // Extract game ID from URL: /game/abc123 → abc123
        const pathParts = window.location.pathname.split('/').filter(Boolean);
        this.gameId = pathParts[1] ?? '';

        this.game = await getGame(this.gameId);

        if (!this.game) {
            this.innerHTML = `
        <div class="c-empty">
          <p>Partie introuvable.</p>
          <a href="/game/load" class="c-btn c-btn--secondary">Charger une partie</a>
        </div>
      `;
            return;
        }

        window.addEventListener('hashchange', this.boundHashChange);
        this.onHashChange();
    }

    disconnectedCallback(): void {
        window.removeEventListener('hashchange', this.boundHashChange);
    }

    private onHashChange(): void {
        const hash = window.location.hash.slice(1) || 'dashboard';
        this.currentRoute = hash.split('?')[0] as Route;
        this.render();
    }

    private getHashParams(): URLSearchParams {
        const hash = window.location.hash.slice(1);
        const queryIndex = hash.indexOf('?');
        if (queryIndex === -1) return new URLSearchParams();
        return new URLSearchParams(hash.slice(queryIndex + 1));
    }

    private navigate(route: Route, params?: Record<string, string>): void {
        let hash = `#${route}`;
        if (params) {
            hash += '?' + new URLSearchParams(params).toString();
        }
        window.location.hash = hash;
    }

    private async refreshGame(): Promise<void> {
        this.game = await getGame(this.gameId);
    }

    private render(): void {
        if (!this.game) return;

        switch (this.currentRoute) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'stats':
                this.renderStats();
                break;
            case 'options':
                this.renderOptions();
                break;
            case 'injury/localisation':
                this.renderLocalisation();
                break;
            case 'injury/check':
                this.renderCheck();
                break;
            case 'injury/treat':
                this.renderTreat();
                break;
            case 'injury/result':
                this.renderResult();
                break;
            default:
                this.renderDashboard();
        }
    }

    // --- Views are implemented in Tasks 9-13 ---
    // Each render method will be added as its own step.

    private renderDashboard(): void {
        this.innerHTML = `<p>Dashboard — loading in next task</p>`;
    }

    private renderStats(): void {
        this.innerHTML = `<p>Stats — loading in next task</p>`;
    }

    private renderOptions(): void {
        this.innerHTML = `<p>Options — loading in next task</p>`;
    }

    private renderLocalisation(): void {
        this.innerHTML = `<p>Localisation — loading in next task</p>`;
    }

    private renderCheck(): void {
        this.innerHTML = `<p>Check — loading in next task</p>`;
    }

    private renderTreat(): void {
        this.innerHTML = `<p>Treat — loading in next task</p>`;
    }

    private renderResult(): void {
        this.innerHTML = `<p>Result — loading in next task</p>`;
    }
}

customElements.define('game-router', GameRouter);
```

- [ ] **Step 2: Create the game shell page**

Create `src/pages/game/[...id].astro`:

```astro
---
import BaseLayout from '@layouts/BaseLayout.astro';
import Icon from '@components/ui/Icon.astro';

export function getStaticPaths() {
    return [{ params: { id: undefined } }];
}
---

<BaseLayout title="Partie en cours">
    <header class="c-game-header">
        <div class="c-game-header-content">
            <a href="/" class="c-game-header-logo">
                <img src="/src/assets/images/logo.svg" alt="Medic App" width="36" height="36" />
            </a>
            <nav class="c-game-nav" aria-label="Navigation partie">
                <a href="#dashboard" class="c-game-nav-link" data-nav="dashboard">
                    <Icon name="shield-plus" size={20} />
                    <span>Soins</span>
                </a>
                <a href="#stats" class="c-game-nav-link" data-nav="stats">
                    <Icon name="chart-pie" size={20} />
                    <span>Stats</span>
                </a>
                <a href="#options" class="c-game-nav-link" data-nav="options">
                    <Icon name="settings" size={20} />
                    <span>Options</span>
                </a>
            </nav>
        </div>
    </header>

    <main class="c-game-main">
        <game-router></game-router>
    </main>

    <footer class="c-game-footer">
        <a href="/" class="c-btn c-btn--ghost c-btn--sm">
            Quitter la partie
        </a>
    </footer>
</BaseLayout>

<script>
    import '../../elements/game-router';
</script>

<style lang="scss">
    .c-game-header {
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
        background: var(--color-bg);
        border-block-end: 1px solid var(--color-surface);
    }

    .c-game-header-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.2rem 2.4rem;
    }

    .c-game-nav {
        display: flex;
        gap: 0.8rem;
    }

    .c-game-nav-link {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.6rem 1.2rem;
        border-radius: 0.4rem;
        font-size: 1.2rem;
        text-decoration: none;
        opacity: 0.7;
        transition:
            opacity 150ms ease,
            background 150ms ease;

        &:hover {
            opacity: 1;
            background: var(--color-surface);
        }
    }

    .c-game-main {
        max-width: 48rem;
        margin-inline: auto;
        padding: 2.4rem;
        min-height: calc(100dvh - 12rem);
    }

    .c-game-footer {
        display: flex;
        justify-content: center;
        padding: 1.6rem;
        border-block-start: 1px solid var(--color-surface);
    }
</style>
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: `/game/index.html` generated, no errors.

- [ ] **Step 4: Commit**

```bash
git add src/elements/game-router.ts src/pages/game/[...id].astro
git commit -m "feat(game): add game shell page and router Web Component skeleton"
```

---

## Task 9: Dashboard & Player Management

**Files:**

- Create: `src/elements/player-form.ts`
- Modify: `src/elements/game-router.ts` — implement `renderDashboard()`

- [ ] **Step 1: Create player-form Web Component**

Create `src/elements/player-form.ts`:

```typescript
import { getGame, addPlayer } from '../data/db';
import type { Player } from '../data/schema';

class PlayerForm extends HTMLElement {
    static observedAttributes = ['game-id'];

    connectedCallback(): void {
        this.innerHTML = `
      <button type="button" class="c-btn c-btn--primary c-btn--tile" id="add-patient">
        <img src="/src/assets/icons/person-standing.svg" alt="" width="32" height="32" />
        <span>Soigner un joueur</span>
      </button>
    `;

        this.querySelector('#add-patient')?.addEventListener('click', () => this.handleAdd());
    }

    private async handleAdd(): Promise<void> {
        const gameId = this.getAttribute('game-id');
        if (!gameId) return;

        const game = await getGame(gameId);
        if (!game) return;

        // Clean untreated players (abandoned workflows)
        game.players = game.players.filter((p) => p.treated);
        const nextId = String(game.players.length + 1).padStart(3, '0');

        const player: Player = {
            id: nextId,
            name: '',
            date: new Date().toISOString(),
            localisation: '',
            injury: '',
            protection: false,
            dead: false,
            treated: false,
        };

        await addPlayer(gameId, player);

        this.dispatchEvent(
            new CustomEvent('patient-added', {
                bubbles: true,
                detail: { playerId: player.id },
            }),
        );
    }
}

customElements.define('player-form', PlayerForm);
```

- [ ] **Step 2: Implement renderDashboard in game-router**

Replace the `renderDashboard` method in `src/elements/game-router.ts`:

```typescript
  private renderDashboard(): void {
    if (!this.game) return;

    const treatedPlayers = this.game.players.filter((p) => p.treated);
    const playerCount = treatedPlayers.length;
    const deadCount = treatedPlayers.filter((p) => p.dead).length;
    const healedCount = playerCount - deadCount;

    let playerListHTML = '';
    if (playerCount === 0) {
      playerListHTML = '<p class="c-muted">Aucun patient pour le moment.</p>';
    } else {
      playerListHTML = `
        <ul class="c-patient-list">
          ${treatedPlayers
            .reverse()
            .map((p) => {
              const statusIcon = p.dead ? 'dead' : 'win';
              const statusText = p.dead ? 'Decede' : 'Soigne';
              const time = new Intl.DateTimeFormat('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date(p.date));
              return `
                <li class="c-patient-card">
                  <img src="/src/assets/icons/${statusIcon}.svg" alt="" width="24" height="24" />
                  <div>
                    <span class="c-patient-id">#${p.id}</span>
                    <span class="c-patient-status">${statusText} &middot; ${time}</span>
                  </div>
                </li>
              `;
            })
            .join('')}
        </ul>
      `;
    }

    this.innerHTML = `
      <div class="c-dashboard">
        <div class="c-dashboard-header">
          <h1 class="c-dashboard-title">${this.game.name}</h1>
          <p class="c-dashboard-meta">
            ${healedCount} soigne(s) &middot; ${deadCount} decede(s)
          </p>
        </div>

        <player-form game-id="${this.gameId}"></player-form>

        <section class="c-dashboard-patients">
          <h2>Patients (${playerCount})</h2>
          ${playerListHTML}
        </section>
      </div>
    `;

    // Listen for patient-added event
    this.querySelector('player-form')?.addEventListener('patient-added', () => {
      this.navigate('injury/localisation');
    });
  }
```

- [ ] **Step 3: Add the player-form import to game-router.ts**

Add at the top of `src/elements/game-router.ts`:

```typescript
import './player-form';
```

- [ ] **Step 4: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/elements/player-form.ts src/elements/game-router.ts
git commit -m "feat(game): implement dashboard view and player-form component"
```

---

## Task 10: Body Selector & Injury Localisation

**Files:**

- Create: `src/elements/body-selector.ts`
- Create: `src/styles/components/body-selector.scss`
- Modify: `src/elements/game-router.ts` — implement `renderLocalisation()`

- [ ] **Step 1: Create body-selector Web Component**

Create `src/elements/body-selector.ts`:

```typescript
import { getMergedLocalisations } from '../data/db';
import type { Localisation } from '../data/schema';

class BodySelector extends HTMLElement {
    private localisations: Localisation[] = [];

    async connectedCallback(): Promise<void> {
        this.localisations = await getMergedLocalisations();

        this.innerHTML = `
      <div class="c-body-selector">
        <div class="c-body-selector-zones">
          ${this.localisations
              .map(
                  (loc) => `
                <button
                  type="button"
                  class="c-body-selector-zone"
                  data-zone="${loc.id}"
                  aria-label="${loc.name}"
                >
                  ${loc.name}
                </button>
              `,
              )
              .join('')}
        </div>
        <div class="c-body-selector-body">
          <img
            class="c-body-selector-img c-body-selector-img--portrait"
            src="/src/assets/images/body-vertical.svg"
            alt=""
            width="240"
            height="570"
          />
          <img
            class="c-body-selector-img c-body-selector-img--landscape"
            src="/src/assets/images/body-horizontal.svg"
            alt=""
            width="570"
            height="240"
          />
        </div>
      </div>

      <dialog class="c-dialog" id="protection-dialog">
        <h2 class="c-dialog-title">Protection balistique</h2>
        <p>Le joueur dispose-t-il d'une protection balistique au niveau de la blessure ?</p>
        <div class="c-dialog-actions">
          <button type="button" class="c-btn c-btn--primary" data-protection="true">Oui</button>
          <button type="button" class="c-btn c-btn--secondary" data-protection="false">Non</button>
        </div>
      </dialog>
    `;

        this.querySelectorAll('[data-zone]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const zoneId = (btn as HTMLElement).dataset.zone!;
                this.selectZone(zoneId);
            });
        });

        this.querySelectorAll('[data-protection]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const protection = (btn as HTMLElement).dataset.protection === 'true';
                const dialog = this.querySelector('#protection-dialog') as HTMLDialogElement;
                dialog.close();
                this.dispatchEvent(
                    new CustomEvent('zone-selected', {
                        bubbles: true,
                        detail: {
                            zone: this.dataset.selectedZone,
                            protection,
                        },
                    }),
                );
            });
        });
    }

    private selectZone(zoneId: string): void {
        this.dataset.selectedZone = zoneId;
        const dialog = this.querySelector('#protection-dialog') as HTMLDialogElement;
        dialog.showModal();
    }
}

customElements.define('body-selector', BodySelector);
```

- [ ] **Step 2: Create body-selector SCSS**

Create `src/styles/components/body-selector.scss`:

```scss
.c-body-selector {
    position: relative;
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.6rem;
    min-height: 50vh;
}

.c-body-selector-zones {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(3, auto);
    gap: 0.8rem;
    position: relative;
    z-index: 1;
}

.c-body-selector-zone {
    padding: 1.2rem;
    border: 1px solid var(--color-surface);
    border-radius: 0.6rem;
    font-size: 1.2rem;
    font-weight: 500;
    text-align: center;
    color: var(--color-text);
    transition:
        background 150ms ease,
        border-color 150ms ease;

    &:hover,
    &:focus-visible {
        background: var(--color-surface);
        border-color: var(--color-secondary);
    }
}

.c-body-selector-body {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0.15;
    pointer-events: none;
}

.c-body-selector-img--landscape {
    display: none;
}

@media (orientation: landscape) {
    .c-body-selector-img--portrait {
        display: none;
    }

    .c-body-selector-img--landscape {
        display: block;
    }
}

// Protection dialog
.c-dialog {
    background: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-muted);
    border-radius: 1.2rem;
    padding: 2.4rem;
    max-width: 32rem;
    width: 90%;

    &::backdrop {
        background: rgba(0, 0, 0, 0.7);
    }
}

.c-dialog-title {
    font-size: 1.8rem;
    margin-block-end: 1.2rem;
}

.c-dialog-actions {
    display: flex;
    gap: 1.2rem;
    margin-block-start: 2.4rem;
}
```

- [ ] **Step 3: Implement renderLocalisation in game-router**

Replace the `renderLocalisation` method in `src/elements/game-router.ts`:

```typescript
  private renderLocalisation(): void {
    this.innerHTML = `
      <h2 class="c-view-title">Localisation de la blessure</h2>
      <body-selector></body-selector>
    `;

    this.querySelector('body-selector')?.addEventListener('zone-selected', async (e) => {
      const { zone, protection } = (e as CustomEvent).detail;

      // Update current (last untreated) player
      if (!this.game) return;
      const player = this.game.players.find((p) => !p.treated);
      if (!player) return;

      await updatePlayer(this.gameId, player.id, {
        localisation: zone,
        protection,
      });
      await this.refreshGame();

      this.navigate('injury/check', { zone, protection: String(protection) });
    });
  }
```

Also add the import at the top of game-router.ts:

```typescript
import './body-selector';
```

- [ ] **Step 4: Import body-selector SCSS in global.scss**

Add at the end of `src/styles/global.scss`:

```scss
@use 'components/body-selector';
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/elements/body-selector.ts src/styles/components/body-selector.scss src/styles/global.scss src/elements/game-router.ts
git commit -m "feat(injury): add body-selector component and localisation view"
```

---

## Task 11: Injury Diagnosis (Check View)

**Files:**

- Modify: `src/elements/game-router.ts` — implement `renderCheck()`

- [ ] **Step 1: Implement renderCheck**

Replace the `renderCheck` method in `src/elements/game-router.ts`. This view runs a fake diagnostic progress bar, then randomly picks an injury based on zone and protection:

```typescript
  private renderCheck(): void {
    if (!this.game) return;

    const params = this.getHashParams();
    const zone = params.get('zone') ?? '';
    const protection = params.get('protection') === 'true';

    this.innerHTML = `
      <div class="c-diagnostic">
        <div class="c-diagnostic-bar">
          <div class="c-diagnostic-progress" id="diag-progress"></div>
        </div>
        <p class="c-diagnostic-msg" id="diag-msg">Merci de patienter...</p>
        <p class="c-diagnostic-percent" id="diag-percent">0%</p>
      </div>
    `;

    const messages = [
      'Connexion aux serveurs...',
      'Optimisation des assets...',
      'Preparation du cafe...',
      'Mise a jour des seringues...',
      'Preparation des bandages...',
      'Winter is coming...',
      'Consultation du manuel...',
    ];

    const healTime = this.game.settings.healTime;
    const diagDuration = Math.max(2, Math.floor((healTime / 3) / 3));

    const progress = this.querySelector('#diag-progress') as HTMLElement;
    const percentEl = this.querySelector('#diag-percent') as HTMLElement;
    const msgEl = this.querySelector('#diag-msg') as HTMLElement;

    const intervalMs = 100;
    const totalSteps = (diagDuration * 1000) / intervalMs;
    let current = 0;

    const timer = setInterval(async () => {
      current++;
      const percent = (current / totalSteps) * 100;
      progress.style.width = `${percent}%`;
      percentEl.textContent = `${Math.floor(percent)}%`;

      if (percent >= 20 && percent < 21) {
        msgEl.textContent = messages[Math.floor(Math.random() * messages.length)];
      }
      if (percent >= 50 && percent < 51) {
        msgEl.textContent = messages[Math.floor(Math.random() * messages.length)];
      }
      if (percent >= 80 && percent < 81) {
        msgEl.textContent = messages[Math.floor(Math.random() * messages.length)];
      }

      if (current >= totalSteps) {
        clearInterval(timer);
        await this.diagnoseInjury(zone, protection);
      }
    }, intervalMs);
  }

  private async diagnoseInjury(zone: string, protection: boolean): Promise<void> {
    if (!this.game) return;

    const { getMergedLocalisations, getMergedInjuries } = await import('../data/db');
    const localisations = await getMergedLocalisations();
    const injuries = await getMergedInjuries();

    const loc = localisations.find((l) => l.id === zone);
    if (!loc) return;

    const possibleIds = protection ? loc.injuryProtection : loc.injury;
    const injuryId = possibleIds[Math.floor(Math.random() * possibleIds.length)];
    const injury = injuries.find((i) => i.id === injuryId);

    const player = this.game.players.find((p) => !p.treated);
    if (!player || !injury) return;

    // Check for death (30% chance on lethal injuries when death is enabled)
    if (this.game.settings.death && injury.death && Math.random() < 0.3) {
      await updatePlayer(this.gameId, player.id, {
        injury: injuryId,
        dead: true,
        treated: true,
      });
      await this.refreshGame();
      this.navigate('injury/result', { dead: 'true', injury: injuryId });
      return;
    }

    await updatePlayer(this.gameId, player.id, { injury: injuryId });
    await this.refreshGame();
    this.navigate('injury/treat', { injury: injuryId });
  }
```

- [ ] **Step 2: Add diagnostic styles**

Add to `src/styles/global.scss` (before the component import):

```scss
// Diagnostic
.c-diagnostic {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.6rem;
    padding-block-start: 4.8rem;
}

.c-diagnostic-bar {
    width: 100%;
    height: 0.6rem;
    background: var(--color-surface);
    border-radius: 0.3rem;
    overflow: hidden;
}

.c-diagnostic-progress {
    height: 100%;
    width: 0;
    background: var(--color-secondary);
    transition: width 100ms linear;
}

.c-diagnostic-msg {
    color: var(--color-muted);
    font-size: 1.3rem;
    text-align: center;
}

.c-diagnostic-percent {
    font-size: 2.4rem;
    font-weight: 700;
    color: var(--color-secondary);
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/elements/game-router.ts src/styles/global.scss
git commit -m "feat(injury): implement diagnosis view with progress bar and random injury"
```

---

## Task 12: Treatment Workflow

**Files:**

- Create: `src/elements/countdown-timer.ts`
- Create: `src/elements/treat-checklist.ts`
- Modify: `src/elements/game-router.ts` — implement `renderTreat()` and `renderResult()`

- [ ] **Step 1: Create countdown-timer Web Component**

Create `src/elements/countdown-timer.ts`:

```typescript
class CountdownTimer extends HTMLElement {
    static observedAttributes = ['duration', 'autostart'];
    private intervalId: number | null = null;
    private totalSteps = 0;
    private current = 0;

    connectedCallback(): void {
        const duration = Number(this.getAttribute('duration') ?? 10);

        this.innerHTML = `
      <div class="c-timer">
        <div class="c-timer-bar">
          <div class="c-timer-progress" id="timer-bar"></div>
        </div>
        <span class="c-timer-percent" id="timer-percent">0%</span>
      </div>
    `;

        if (this.hasAttribute('autostart')) {
            this.start(duration);
        }
    }

    disconnectedCallback(): void {
        this.stop();
    }

    start(duration: number): void {
        this.stop();
        const intervalMs = 100;
        this.totalSteps = (duration * 1000) / intervalMs;
        this.current = 0;

        const bar = this.querySelector('#timer-bar') as HTMLElement;
        const percent = this.querySelector('#timer-percent') as HTMLElement;

        this.intervalId = window.setInterval(() => {
            this.current++;
            const pct = (this.current / this.totalSteps) * 100;
            bar.style.width = `${pct}%`;
            percent.textContent = `${Math.floor(pct)}%`;

            if (this.current >= this.totalSteps) {
                this.stop();
                this.dispatchEvent(new CustomEvent('timer-end', { bubbles: true }));
            }
        }, intervalMs);
    }

    stop(): void {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
}

customElements.define('countdown-timer', CountdownTimer);
```

- [ ] **Step 2: Create treat-checklist Web Component**

Create `src/elements/treat-checklist.ts`:

```typescript
import './countdown-timer';
import type { InjuryStep } from '../data/schema';

class TreatChecklist extends HTMLElement {
    private steps: InjuryStep[] = [];
    private currentStep = 0;
    private stepDuration = 5;

    connectedCallback(): void {
        const stepsAttr = this.getAttribute('steps');
        const durationAttr = this.getAttribute('step-duration');

        if (stepsAttr) {
            this.steps = JSON.parse(stepsAttr);
        }
        if (durationAttr) {
            this.stepDuration = Number(durationAttr);
        }

        this.renderStep();
    }

    private renderStep(): void {
        if (this.currentStep >= this.steps.length) {
            this.dispatchEvent(new CustomEvent('treat-complete', { bubbles: true }));
            return;
        }

        const step = this.steps[this.currentStep];
        const isLast = this.currentStep === this.steps.length - 1;

        this.innerHTML = `
      <div class="c-treat">
        <div class="c-treat-steps">
          ${this.steps
              .map((s, i) => {
                  let cls = 'c-treat-step-dot';
                  if (i < this.currentStep) cls += ' c-treat-step-dot--done';
                  if (i === this.currentStep) cls += ' c-treat-step-dot--active';
                  return `
                <div class="${cls}">
                  <img src="/src/assets/icons/${s.id}.svg" alt="" width="24" height="24" />
                </div>
              `;
              })
              .join('')}
        </div>

        <div class="c-treat-current">
          <h3 class="c-treat-title">Etape ${this.currentStep + 1}/${this.steps.length}</h3>
          <p class="c-treat-instruction">${step.title}</p>
          <countdown-timer duration="${this.stepDuration}" autostart></countdown-timer>
          <button type="button" class="c-btn c-btn--primary c-treat-next" id="next-step" disabled>
            ${isLast ? 'Terminer' : 'Etape suivante'}
          </button>
        </div>
      </div>
    `;

        const nextBtn = this.querySelector('#next-step') as HTMLButtonElement;

        this.querySelector('countdown-timer')?.addEventListener('timer-end', () => {
            nextBtn.disabled = false;
        });

        nextBtn.addEventListener('click', () => {
            this.currentStep++;
            this.renderStep();
        });
    }
}

customElements.define('treat-checklist', TreatChecklist);
```

- [ ] **Step 3: Implement renderTreat in game-router**

Replace the `renderTreat` method in `src/elements/game-router.ts`:

```typescript
  private async renderTreat(): Promise<void> {
    if (!this.game) return;

    const params = this.getHashParams();
    const injuryId = params.get('injury') ?? '';

    const { getMergedInjuries } = await import('../data/db');
    const injuries = await getMergedInjuries();
    const injury = injuries.find((i) => i.id === injuryId);

    if (!injury) {
      this.navigate('dashboard');
      return;
    }

    const healTime = this.game.settings.healTime;
    const treatTime = Math.floor((healTime * 2) / 3);
    const stepDuration = Math.max(2, Math.floor(treatTime / injury.steps.length));

    this.innerHTML = `
      <h2 class="c-view-title">
        <img src="/src/assets/icons/${injury.id}.svg" alt="" width="28" height="28" />
        ${injury.name}
      </h2>
      <treat-checklist
        steps='${JSON.stringify(injury.steps)}'
        step-duration="${stepDuration}"
      ></treat-checklist>
    `;

    this.querySelector('treat-checklist')?.addEventListener('treat-complete', async () => {
      const player = this.game?.players.find((p) => !p.treated);
      if (!player) return;

      await updatePlayer(this.gameId, player.id, { treated: true, dead: false });
      await this.refreshGame();
      this.navigate('injury/result', { dead: 'false', injury: injuryId });
    });
  }
```

Also add imports at the top of game-router.ts:

```typescript
import './treat-checklist';
```

- [ ] **Step 4: Implement renderResult in game-router**

Replace the `renderResult` method in `src/elements/game-router.ts`:

```typescript
  private async renderResult(): Promise<void> {
    const params = this.getHashParams();
    const dead = params.get('dead') === 'true';
    const injuryId = params.get('injury') ?? '';

    const { getMergedInjuries } = await import('../data/db');
    const injuries = await getMergedInjuries();
    const injury = injuries.find((i) => i.id === injuryId);

    const icon = dead ? 'dead' : 'win';
    const title = dead ? 'Joueur decede' : 'Joueur soigne !';
    const message = dead
      ? "Le joueur n'a pas survecu a ses blessures."
      : 'Le traitement a ete effectue avec succes.';

    this.innerHTML = `
      <div class="c-result">
        <div class="c-result-icon">
          <img src="/src/assets/icons/${icon}.svg" alt="" width="64" height="64" />
        </div>
        <h2 class="c-result-title">${title}</h2>
        ${injury ? `<p class="c-result-injury">${injury.name}</p>` : ''}
        <p class="c-result-message">${message}</p>
        <div class="c-result-actions">
          <button type="button" class="c-btn c-btn--primary" id="new-patient">
            Soigner un nouveau joueur
          </button>
          <a href="#dashboard" class="c-btn c-btn--secondary">Retour au tableau de bord</a>
        </div>
      </div>
    `;

    this.querySelector('#new-patient')?.addEventListener('click', async () => {
      // Create a new patient and go to localisation
      const game = await getGame(this.gameId);
      if (!game) return;

      const nextId = String(game.players.length + 1).padStart(3, '0');
      await addPlayer(this.gameId, {
        id: nextId,
        name: '',
        date: new Date().toISOString(),
        localisation: '',
        injury: '',
        protection: false,
        dead: false,
        treated: false,
      });
      await this.refreshGame();
      this.navigate('injury/localisation');
    });
  }
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/elements/countdown-timer.ts src/elements/treat-checklist.ts src/elements/game-router.ts
git commit -m "feat(injury): implement treatment workflow with timer, checklist, and result"
```

---

## Task 13: Game Stats & Options Views

**Files:**

- Modify: `src/elements/game-router.ts` — implement `renderStats()` and `renderOptions()`

- [ ] **Step 1: Implement renderStats**

Replace the `renderStats` method in `src/elements/game-router.ts`:

```typescript
  private async renderStats(): Promise<void> {
    if (!this.game) return;
    await this.refreshGame();

    const players = this.game.players.filter((p) => p.treated);
    const total = players.length;
    const deadCount = players.filter((p) => p.dead).length;
    const healedCount = total - deadCount;
    const protectedCount = players.filter((p) => p.protection).length;
    const protectedPct = total > 0 ? Math.round((protectedCount / total) * 100) : 0;

    let mostCommonInjury = 'Aucune';
    let mostCommonLoc = 'Aucune';

    if (total > 0) {
      const { getMergedInjuries, getMergedLocalisations } = await import('../data/db');
      const injuries = await getMergedInjuries();
      const localisations = await getMergedLocalisations();

      // Count injuries
      const injuryCounts: Record<string, number> = {};
      const locCounts: Record<string, number> = {};
      for (const p of players) {
        injuryCounts[p.injury] = (injuryCounts[p.injury] ?? 0) + 1;
        locCounts[p.localisation] = (locCounts[p.localisation] ?? 0) + 1;
      }

      const topInjuryId = Object.entries(injuryCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const topLocId = Object.entries(locCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

      const topInjury = injuries.find((i) => i.id === topInjuryId);
      const topLoc = localisations.find((l) => l.id === topLocId);

      if (topInjury) mostCommonInjury = `${topInjury.name} (${injuryCounts[topInjuryId]})`;
      if (topLoc) mostCommonLoc = `${topLoc.name} (${locCounts[topLocId]})`;
    }

    this.innerHTML = `
      <div class="c-stats">
        <h2 class="c-view-title">Statistiques</h2>
        <ul class="c-stats-list">
          <li class="c-stats-item">Total patients : <strong>${total}</strong></li>
          <li class="c-stats-item">Soigne(s) : <strong>${healedCount}</strong></li>
          <li class="c-stats-item">Decede(s) : <strong>${deadCount}</strong></li>
          <li class="c-stats-item">Zone la plus touchee : <strong>${mostCommonLoc}</strong></li>
          <li class="c-stats-item">Blessure la plus courante : <strong>${mostCommonInjury}</strong></li>
          <li class="c-stats-item">Avec protection balistique : <strong>${protectedPct}%</strong></li>
        </ul>
      </div>
    `;
  }
```

- [ ] **Step 2: Implement renderOptions**

Replace the `renderOptions` method in `src/elements/game-router.ts`:

```typescript
  private async renderOptions(): Promise<void> {
    if (!this.game) return;

    this.innerHTML = `
      <div class="c-game-options">
        <h2 class="c-view-title">Options de la partie</h2>
        <form id="game-options-form" class="c-form">
          <div class="c-field">
            <label class="c-label" for="opt_name">Nom</label>
            <input class="c-input" type="text" id="opt_name" value="${this.game.name}" />
          </div>
          <div class="c-field">
            <label class="c-label" for="opt_location">Lieu</label>
            <input class="c-input" type="text" id="opt_location" value="${this.game.location}" />
          </div>
          <div class="c-field">
            <label class="c-label" for="opt_heal_time">Temps de soin (s)</label>
            <input class="c-input" type="number" id="opt_heal_time" value="${this.game.settings.healTime}" min="5" step="1" />
          </div>
          <div class="c-field c-field--checkbox">
            <input class="c-checkbox" type="checkbox" id="opt_death" ${this.game.settings.death ? 'checked' : ''} />
            <label class="c-label" for="opt_death">Mort active</label>
          </div>
          <div class="c-actions">
            <button type="submit" class="c-btn c-btn--primary">Sauvegarder</button>
            <a href="#dashboard" class="c-btn c-btn--secondary">Annuler</a>
          </div>
        </form>
      </div>
    `;

    this.querySelector('#game-options-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!this.game) return;

      const { saveGame } = await import('../data/db');

      this.game.name = (this.querySelector('#opt_name') as HTMLInputElement).value.trim();
      this.game.location = (this.querySelector('#opt_location') as HTMLInputElement).value.trim();
      this.game.settings.healTime =
        Number((this.querySelector('#opt_heal_time') as HTMLInputElement).value) || 30;
      this.game.settings.death = (this.querySelector('#opt_death') as HTMLInputElement).checked;

      await saveGame(this.game);
      this.navigate('dashboard');
    });
  }
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/elements/game-router.ts
git commit -m "feat(game): implement stats and game options views"
```

---

## Task 14: Options Page & Injury Editor

**Files:**

- Create: `src/elements/injury-editor.ts`
- Modify: `src/pages/options.astro`

- [ ] **Step 1: Create injury-editor Web Component**

Create `src/elements/injury-editor.ts`:

```typescript
import {
    initDB,
    getMergedInjuries,
    getMergedLocalisations,
    saveCustom,
    deleteCustom,
    resetCustom,
    exportAll,
    importAll,
} from '../data/db';
import type { Injury, Localisation } from '../data/schema';

class InjuryEditor extends HTMLElement {
    private injuries: Injury[] = [];
    private localisations: Localisation[] = [];

    async connectedCallback(): Promise<void> {
        await initDB();
        await this.loadData();
        this.render();
    }

    private async loadData(): Promise<void> {
        this.injuries = await getMergedInjuries();
        this.localisations = await getMergedLocalisations();
    }

    private render(): void {
        this.innerHTML = `
      <div class="c-editor">
        <section class="c-editor-section">
          <h2>Blessures (${this.injuries.length})</h2>
          <ul class="c-editor-list" id="injury-list">
            ${this.injuries
                .map(
                    (inj) => `
                  <li class="c-editor-item">
                    <div class="c-editor-item-info">
                      <img src="/src/assets/icons/${inj.id}.svg" alt="" width="20" height="20" onerror="this.style.display='none'" />
                      <span>${inj.name}</span>
                      <span class="c-badge">${inj.steps.length} etape(s)</span>
                      ${inj.death ? '<span class="c-badge c-badge--danger">Letale</span>' : ''}
                    </div>
                  </li>
                `,
                )
                .join('')}
          </ul>
        </section>

        <section class="c-editor-section">
          <h2>Zones corporelles (${this.localisations.length})</h2>
          <ul class="c-editor-list" id="loc-list">
            ${this.localisations
                .map(
                    (loc) => `
                  <li class="c-editor-item">
                    <span>${loc.name}</span>
                    <span class="c-badge">${loc.injury.length} blessures</span>
                  </li>
                `,
                )
                .join('')}
          </ul>
        </section>

        <section class="c-editor-section">
          <h2>Donnees</h2>
          <div class="c-actions">
            <button type="button" class="c-btn c-btn--secondary" id="export-btn">
              Exporter (JSON)
            </button>
            <label class="c-btn c-btn--secondary" for="import-file">
              Importer
              <input type="file" id="import-file" accept=".json" hidden />
            </label>
            <button type="button" class="c-btn c-btn--danger" id="reset-btn">
              Reinitialiser
            </button>
          </div>
        </section>
      </div>
    `;

        this.querySelector('#export-btn')?.addEventListener('click', async () => {
            const json = await exportAll();
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `medic-app-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });

        this.querySelector('#import-file')?.addEventListener('change', async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;
            const json = await file.text();
            await importAll(json);
            await this.loadData();
            this.render();
        });

        this.querySelector('#reset-btn')?.addEventListener('click', async () => {
            if (!confirm('Reinitialiser toutes les personnalisations ?')) return;
            await resetCustom('customInjuries');
            await resetCustom('customLocalisations');
            await resetCustom('customPerks');
            await this.loadData();
            this.render();
        });
    }
}

customElements.define('injury-editor', InjuryEditor);
```

- [ ] **Step 2: Create options page**

Create `src/pages/options.astro`:

```astro
---
import AppLayout from '@layouts/AppLayout.astro';
---

<AppLayout title="Options" backHref="/">
    <h1 class="text-lg font-bold mb-24">Options</h1>
    <injury-editor></injury-editor>
</AppLayout>

<script>
    import '../elements/injury-editor';
</script>
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/elements/injury-editor.ts src/pages/options.astro
git commit -m "feat(options): add injury editor and global options page"
```

---

## Task 15: Shared Styles (Buttons, Forms, Common)

**Files:**

- Create: `src/styles/components/buttons.scss`
- Create: `src/styles/components/forms.scss`
- Create: `src/styles/components/common.scss`
- Modify: `src/styles/global.scss` — import all component styles

- [ ] **Step 1: Create button styles**

Create `src/styles/components/buttons.scss`:

```scss
.c-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.8rem;
    padding: 1.2rem 2.4rem;
    border: 1px solid var(--color-surface);
    border-radius: 0.6rem;
    font-family: var(--font-primary);
    font-size: 1.4rem;
    font-weight: 500;
    text-decoration: none;
    cursor: pointer;
    transition:
        background 150ms ease,
        border-color 150ms ease,
        opacity 150ms ease;

    &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }
}

.c-btn--primary {
    background: var(--color-secondary);
    border-color: var(--color-secondary);
    color: var(--color-bg);

    &:hover:not(:disabled) {
        opacity: 0.85;
    }
}

.c-btn--secondary {
    background: var(--color-surface);
    border-color: var(--color-muted);
    color: var(--color-text);

    &:hover:not(:disabled) {
        border-color: var(--color-secondary);
    }
}

.c-btn--danger {
    background: transparent;
    border-color: var(--color-danger);
    color: var(--color-danger);

    &:hover:not(:disabled) {
        background: var(--color-danger);
        color: var(--color-bg);
    }
}

.c-btn--ghost {
    background: transparent;
    border-color: transparent;
    color: var(--color-muted);

    &:hover:not(:disabled) {
        color: var(--color-text);
    }
}

.c-btn--sm {
    padding: 0.6rem 1.2rem;
    font-size: 1.2rem;
}

.c-btn--tile {
    display: flex;
    width: 100%;
    padding: 2rem 2.4rem;
    font-size: 1.6rem;
}

.c-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 1.2rem;
    margin-block-start: 2.4rem;
}
```

- [ ] **Step 2: Create form styles**

Create `src/styles/components/forms.scss`:

```scss
.c-form {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.c-field {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}

.c-field--checkbox {
    flex-direction: row;
    align-items: center;
    gap: 1.2rem;
}

.c-label {
    font-size: 1.4rem;
    font-weight: 500;

    em {
        font-weight: 400;
        color: var(--color-muted);
    }
}

.c-input {
    padding: 1rem 1.6rem;
    background: var(--color-surface);
    border: 1px solid var(--color-muted);
    border-radius: 0.6rem;
    color: var(--color-text);
    font-size: 1.6rem;

    &:focus-visible {
        outline: 2px solid var(--color-secondary);
        outline-offset: 0;
        border-color: transparent;
    }
}

.c-checkbox {
    width: 2rem;
    height: 2rem;
    accent-color: var(--color-secondary);
}

.c-hint {
    font-size: 1.2rem;
    color: var(--color-muted);
    line-height: 1.4;
}
```

- [ ] **Step 3: Create common styles**

Create `src/styles/components/common.scss`:

```scss
.c-view-title {
    display: flex;
    align-items: center;
    gap: 1.2rem;
    font-size: 2rem;
    font-weight: 700;
    margin-block-end: 2.4rem;
}

.c-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.6rem;
    padding: 4.8rem 2.4rem;
    text-align: center;
    color: var(--color-muted);
}

.c-badge {
    display: inline-block;
    padding: 0.2rem 0.8rem;
    font-size: 1.1rem;
    border: 1px solid var(--color-muted);
    border-radius: 0.4rem;
    color: var(--color-muted);
}

.c-badge--danger {
    border-color: var(--color-danger);
    color: var(--color-danger);
}

.c-muted {
    color: var(--color-muted);
    font-size: 1.4rem;
}

// Patient list
.c-patient-list {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
}

.c-patient-card {
    display: flex;
    align-items: center;
    gap: 1.2rem;
    padding: 1.2rem 1.6rem;
    background: var(--color-surface);
    border-radius: 0.6rem;
}

.c-patient-id {
    font-weight: 600;
    margin-inline-end: 0.8rem;
}

.c-patient-status {
    font-size: 1.2rem;
    color: var(--color-muted);
}

// Game card (load page)
.c-game-list {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
}

.c-game-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.6rem;
    padding: 1.6rem 2rem;
    background: var(--color-surface);
    border-radius: 0.8rem;
    border: 1px solid transparent;
}

.c-game-card-title {
    font-size: 1.6rem;
    font-weight: 600;
}

.c-game-card-meta {
    font-size: 1.2rem;
    color: var(--color-muted);
}

.c-game-card-actions {
    display: flex;
    gap: 0.8rem;
    flex-shrink: 0;
}

// Stats
.c-stats-list {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
}

.c-stats-item {
    display: flex;
    justify-content: space-between;
    padding: 1rem 1.6rem;
    background: var(--color-surface);
    border-radius: 0.6rem;
    font-size: 1.4rem;
}

// Result
.c-result {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.6rem;
    padding-block-start: 4.8rem;
    text-align: center;
}

.c-result-title {
    font-size: 2.4rem;
    font-weight: 700;
}

.c-result-injury {
    font-size: 1.6rem;
    color: var(--color-secondary);
}

.c-result-message {
    color: var(--color-muted);
    font-size: 1.4rem;
}

.c-result-actions {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
    width: 100%;
    max-width: 28rem;
    margin-block-start: 2.4rem;
}

// Timer
.c-timer {
    display: flex;
    align-items: center;
    gap: 1.2rem;
    width: 100%;
}

.c-timer-bar {
    flex: 1;
    height: 0.6rem;
    background: var(--color-surface);
    border-radius: 0.3rem;
    overflow: hidden;
}

.c-timer-progress {
    height: 100%;
    width: 0;
    background: var(--color-secondary);
    transition: width 100ms linear;
}

.c-timer-percent {
    font-size: 1.2rem;
    font-weight: 600;
    min-width: 3.6rem;
    text-align: right;
}

// Treat checklist
.c-treat {
    display: flex;
    flex-direction: column;
    gap: 2.4rem;
}

.c-treat-steps {
    display: flex;
    justify-content: center;
    gap: 1.2rem;
}

.c-treat-step-dot {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 4rem;
    height: 4rem;
    border: 2px solid var(--color-surface);
    border-radius: 50%;
    opacity: 0.4;
    transition:
        opacity 150ms ease,
        border-color 150ms ease;
}

.c-treat-step-dot--active {
    opacity: 1;
    border-color: var(--color-secondary);
}

.c-treat-step-dot--done {
    opacity: 0.7;
    border-color: var(--color-success);
}

.c-treat-current {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
}

.c-treat-title {
    font-size: 1.4rem;
    color: var(--color-muted);
}

.c-treat-instruction {
    font-size: 1.8rem;
    font-weight: 600;
}

.c-treat-next {
    margin-block-start: 1.6rem;
}

// Editor
.c-editor {
    display: flex;
    flex-direction: column;
    gap: 3.2rem;
}

.c-editor-section h2 {
    font-size: 1.6rem;
    margin-block-end: 1.2rem;
}

.c-editor-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}

.c-editor-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.6rem;
    background: var(--color-surface);
    border-radius: 0.6rem;
    font-size: 1.3rem;
}

.c-editor-item-info {
    display: flex;
    align-items: center;
    gap: 0.8rem;
}
```

- [ ] **Step 4: Update global.scss to import component styles**

Replace the body-selector import at the end of `src/styles/global.scss`:

```scss
// Component styles
@use 'components/buttons';
@use 'components/forms';
@use 'components/common';
@use 'components/body-selector';
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/styles/
git commit -m "style: add button, form, and common component styles"
```

---

## Task 16: PWA Finalization & Cleanup

**Files:**

- Delete: old files (see list below)
- Modify: `.gitignore`
- Verify: PWA, offline, build

- [ ] **Step 1: Run full build to verify everything works**

```bash
npm run build
```

Expected: clean build in `dist/`.

- [ ] **Step 2: Run tests**

```bash
npm test
```

Expected: all IndexedDB tests pass.

- [ ] **Step 3: Start dev server and manually test the workflow**

```bash
npm run dev
```

Verify in browser:

1. Home page loads at `http://localhost:4321`
2. "Nouvelle partie" → form works, redirects to `/game/<id>`
3. Dashboard shows game name, "Soigner un joueur" button
4. Body selector → zone selection → protection dialog
5. Diagnostic progress bar runs → injury assigned
6. Treatment checklist with timer → each step completes
7. Result screen → "Joueur soigne" or "Joueur decede"
8. Stats page shows correct data
9. Options page shows injury editor
10. Export/Import works

- [ ] **Step 4: Remove old files**

```bash
rm -f bs-config.js sw.js index.html manifest.json site.webmanifest
rm -f src/assets/css/app.css src/assets/css/app.css.map
rm -rf src/js/
```

- [ ] **Step 5: Update .gitignore**

Ensure `.gitignore` includes:

```
node_modules/
dist/
.astro/
```

- [ ] **Step 6: Verify build after cleanup**

```bash
npm run build
```

Expected: still builds cleanly without the old files.

- [ ] **Step 7: Commit cleanup**

```bash
git add -A
git commit -m "chore: remove old vanilla JS files and BrowserSync config"
```

- [ ] **Step 8: Final commit — update README**

Update `README.md` with the new project info:

```markdown
# Medic App

Assistant medic PWA pour l'airsoft.

## Stack

- Astro 5 (SSG)
- TypeScript strict
- Tailwind CSS + SCSS
- Web Components
- IndexedDB (via idb)
- PWA (Workbox)

## Scripts

- `npm run dev` — Serveur de dev (localhost:4321)
- `npm run build` — Build statique
- `npm run preview` — Preview du build
- `npm run test` — Tests unitaires
- `npm run format` — Formatage Prettier
```

```bash
git add README.md
git commit -m "docs: update README for Astro rewrite"
```

---

## Dependency Graph

```
Task 1 (Scaffold)
  └─> Task 2 (Schema & Defaults)
       └─> Task 3 (IndexedDB)
            ├─> Task 4 (Styles)
            │    └─> Task 5 (Layouts)
            │         └─> Task 6 (Home)
            ├─> Task 7 (Game Form & Loading)
            │    └─> Task 8 (Game Shell & Router)
            │         └─> Task 9 (Dashboard & Player)
            │              └─> Task 10 (Body Selector)
            │                   └─> Task 11 (Diagnosis)
            │                        └─> Task 12 (Treatment)
            │                             └─> Task 13 (Stats & Options)
            └─> Task 14 (Injury Editor)

Task 15 (Shared Styles) — can be done after Task 4, before or after any view task
Task 16 (PWA & Cleanup) — must be last
```

**Tasks 7 and 14** can run in parallel after Task 3.
**Task 15** can run any time after Task 4 (earlier is better for visual testing).
