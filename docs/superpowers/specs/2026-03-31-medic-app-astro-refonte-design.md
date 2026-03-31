# Medic App — Refonte Astro PWA

## Contexte

Medic App est une PWA mobile-first pour les joueurs medic en airsoft. Elle permet de gérer les blessures et soins des joueurs pendant une partie. L'application actuelle est une SPA Vanilla JS avec routing custom, persistance localStorage, et un service worker basique.

Cette refonte vise à reconstruire l'application avec Astro 5 pour bénéficier d'une architecture moderne, d'un meilleur outillage (TypeScript, Tailwind), et d'une meilleure robustesse (IndexedDB, Workbox).

## Stack

| Couche        | Choix                                                                    |
| ------------- | ------------------------------------------------------------------------ |
| Framework     | Astro 5 SSG                                                              |
| Langage       | TypeScript strict                                                        |
| Styling       | Tailwind CSS + SCSS                                                      |
| Interactivité | Web Components (Custom Elements)                                         |
| Persistance   | IndexedDB via `idb`                                                      |
| PWA/Offline   | `@vite-pwa/astro` (Workbox)                                              |
| Transitions   | View Transitions Astro natives                                           |
| Routing       | Astro statique (hors-partie) + `<game-router>` Web Component (en-partie) |

## Architecture

```
src/
├── components/              # Composants Astro (.astro) statiques
│   ├── layout/              # Header, Footer, Navbar, Loader
│   ├── game/                # GameCard, PlayerCard, GameSettings
│   ├── injury/              # Composants statiques liés aux blessures
│   └── ui/                  # Button, Modal, Icon
│
├── elements/                # Web Components (Custom Elements)
│   ├── body-selector.ts     # Sélection zone corporelle SVG interactive
│   ├── treat-checklist.ts   # Workflow de soin pas-à-pas avec timer
│   ├── countdown-timer.ts   # Timer visuel (cercle SVG ou barre)
│   ├── game-form.ts         # Création/édition de partie
│   ├── game-router.ts       # Navigation interne des pages en-partie
│   ├── player-form.ts       # Ajout rapide de patient
│   └── injury-editor.ts     # Édition des blessures/localisations/perks
│
├── data/
│   ├── defaults/
│   │   ├── injuries.ts      # 5 types de blessures par défaut
│   │   ├── localisations.ts # 7 zones corporelles par défaut
│   │   └── perks.ts         # Capacités spéciales par défaut
│   ├── schema.ts            # Types TypeScript
│   └── db.ts                # Couche IndexedDB (idb wrapper)
│
├── layouts/
│   ├── BaseLayout.astro     # HTML head, meta, PWA, fonts, transitions
│   ├── AppLayout.astro      # Navbar principale (accueil, options)
│   └── GameLayout.astro     # Header partie + nav contextuelle
│
├── pages/
│   ├── index.astro          # Accueil
│   ├── options.astro        # Options globales + édition données
│   └── game/
│       ├── new.astro        # Création de partie
│       ├── load.astro       # Charger une partie existante
│       └── [id].astro       # Shell unique → <game-router>
│
├── styles/
│   ├── global.scss          # Reset, fonts, variables CSS
│   ├── tokens.scss          # Design tokens (couleurs, spacing, typo)
│   └── components/          # SCSS pour composants visuels complexes
│
└── assets/
    ├── fonts/               # Fira Code woff2
    ├── icons/               # SVGs (blessures, actions, UI)
    └── images/              # Body SVGs, logo
```

## Modèle de données

### Types TypeScript (`src/data/schema.ts`)

```typescript
interface InjuryStep {
    id: string;
    title: string;
}

interface Injury {
    id: string;
    name: string;
    death: boolean;
    steps: InjuryStep[];
    deleted?: boolean; // Flag pour masquer un défaut
}

interface Localisation {
    id: string;
    name: string;
    injury: string[]; // IDs blessures sans protection
    injuryProtection: string[]; // IDs blessures avec protection
    deleted?: boolean;
}

interface Perk {
    id: string;
    name: string;
    unlockLevel: number;
    rechargeTime: number; // en minutes
    deleted?: boolean;
}

interface GameSettings {
    death: boolean;
    healTime: number; // en secondes
    medicLevel: number;
    medicXp: number;
    medicPerks: string[];
}

interface Player {
    id: string;
    name: string;
    date: string; // ISO 8601
    localisation: string;
    injury: string;
    protection: boolean;
    dead: boolean;
    treated: boolean;
}

interface Game {
    id: string;
    name: string;
    date: string; // ISO 8601
    location: string;
    settings: GameSettings;
    players: Player[];
}

interface AppSettings {
    death: boolean;
    healTime: number;
}
```

### IndexedDB

| Store                 | Clé               | Contenu                     |
| --------------------- | ----------------- | --------------------------- |
| `settings`            | `"app"`           | Préférences globales        |
| `games`               | `game.id`         | Parties avec joueurs inline |
| `customInjuries`      | `injury.id`       | Blessures personnalisées    |
| `customLocalisations` | `localisation.id` | Zones personnalisées        |
| `customPerks`         | `perk.id`         | Perks personnalisés         |

### Logique de merge (défauts + personnalisations)

1. Charger les défauts depuis `src/data/defaults/*.ts` → `Map<id, T>`
2. Charger les entrées custom depuis IndexedDB
3. Merge : les customs écrasent les défauts par ID
4. Filtrer les entrées avec `deleted: true`
5. Retourner le résultat fusionné

## Couche IndexedDB (`src/data/db.ts`)

### API publique

```typescript
// Initialisation
initDB(): Promise<IDBDatabase>

// Games
getAllGames(): Promise<Game[]>
getGame(id: string): Promise<Game | undefined>
saveGame(game: Game): Promise<void>
deleteGame(id: string): Promise<void>

// Players (opérations sur game.players)
addPlayer(gameId: string, player: Player): Promise<void>
updatePlayer(gameId: string, playerId: string, data: Partial<Player>): Promise<void>

// Settings
getSettings(): Promise<AppSettings>
saveSettings(settings: AppSettings): Promise<void>

// Custom data (injuries, localisations, perks)
getCustom<T>(store: CustomStore): Promise<T[]>
saveCustom<T>(store: CustomStore, item: T): Promise<void>
deleteCustom(store: CustomStore, id: string): Promise<void>
resetCustom(store: CustomStore): Promise<void>

// Merge helpers
getMergedInjuries(): Promise<Injury[]>
getMergedLocalisations(): Promise<Localisation[]>
getMergedPerks(): Promise<Perk[]>

// Export / Import
exportAll(): Promise<string>
importAll(json: string): Promise<void>
```

### Versioning

```typescript
const DB_NAME = 'medic_app';
const DB_VERSION = 1;
```

Les futures versions incrémentent `DB_VERSION` et migrent dans le callback `onupgradeneeded`.

## Web Components

### Liste

| Tag                 | Rôle                                                                                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<game-router>`     | Navigation interne des pages en-partie via hash routing (`#dashboard`, `#injury/treat`...). Écoute `hashchange`, render la vue correspondante.                  |
| `<body-selector>`   | SVG interactif du corps. Clic sur zone → `CustomEvent("zone-selected", { detail: { id, name } })`. Attribut `protection` pour basculer les blessures possibles. |
| `<treat-checklist>` | Étapes de soin ordonnées, validation manuelle par étape. Timer optionnel. Dispatch `treat-complete` ou `treat-failed`.                                          |
| `<countdown-timer>` | Timer visuel (cercle SVG ou barre). Attributs : `duration`, `autostart`. Event : `timer-end`.                                                                   |
| `<game-form>`       | Formulaire création/édition de partie. Valide et sauvegarde en IndexedDB.                                                                                       |
| `<player-form>`     | Ajout rapide d'un patient. Champ nom optionnel.                                                                                                                 |
| `<injury-editor>`   | CRUD sur blessures, localisations, perks personnalisés en IndexedDB.                                                                                            |

### Pattern commun

```typescript
class MyElement extends HTMLElement {
    static observedAttributes = ['...'];

    connectedCallback() {
        // Render (shadow DOM ou innerHTML)
        // Charger données depuis db.ts
        // Attacher event listeners
    }

    disconnectedCallback() {
        // Cleanup listeners
    }

    attributeChangedCallback(name: string, oldVal: string, newVal: string) {
        // Re-render si nécessaire
    }
}

customElements.define('my-element', MyElement);
```

### Communication

- **Web Component → Page** : `CustomEvent` avec `detail`
- **Page → Web Component** : attributs HTML ou propriétés JS
- **Web Component → DB** : import direct de `db.ts`
- Pas de state manager global. Chaque composant gère son propre état.

## Routing

### Pages Astro statiques (4)

| Route        | Page              | Description                                                   |
| ------------ | ----------------- | ------------------------------------------------------------- |
| `/`          | `index.astro`     | Accueil — liens vers nouvelle partie, charger partie, options |
| `/options`   | `options.astro`   | Options globales + `<injury-editor>` pour personnalisation    |
| `/game/new`  | `game/new.astro`  | `<game-form>` pour créer une partie                           |
| `/game/load` | `game/load.astro` | Liste des parties sauvegardées                                |

### Page `[id].astro` en mode SSG

Astro SSG requiert `getStaticPaths()` pour les routes dynamiques. Puisque les IDs de parties sont créés côté client (IndexedDB), on utilise un catch-all :

```typescript
// src/pages/game/[id].astro
export function getStaticPaths() {
    // Génère une seule page shell — le [id] est lu côté client
    return [{ params: { id: '_' } }];
}
```

Combiné avec `navigateFallback: "/"` de Workbox, toute URL `/game/xxx` sert le shell, et `<game-router>` lit l'ID depuis `window.location.pathname`.

### Routes internes `<game-router>` (7)

Toutes sous `/game/[id]#<route>`, gérées via hash routing par le Web Component :

| Route interne         | Vue            | Description                                |
| --------------------- | -------------- | ------------------------------------------ |
| `dashboard`           | Défaut         | Liste des patients, bouton nouveau patient |
| `options`             | Options partie | `<game-form>` en mode édition              |
| `stats`               | Statistiques   | Résumé de la partie                        |
| `injury/localisation` | Localisation   | `<body-selector>`                          |
| `injury/check`        | Diagnostic     | Tirage aléatoire de la blessure            |
| `injury/treat`        | Traitement     | `<treat-checklist>` + `<countdown-timer>`  |
| `injury/result`       | Résultat       | Soigné ou décédé, retour au dashboard      |

### Passage de données

- Entre pages Astro : navigation standard (liens)
- Dans `<game-router>` : hash routing (`#injury/treat?zone=head&protection=false`) pour le workflow injury
- Persistance longue : IndexedDB via `db.ts`

## PWA et offline

### Configuration `@vite-pwa/astro`

```typescript
AstroPWA({
    registerType: 'autoUpdate',
    manifest: {
        name: 'Medic App',
        short_name: 'Medic',
        description: "Assistant medic pour l'airsoft",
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
        navigateFallback: '/',
    },
});
```

### Stratégie offline

- **Précaching** : toutes les pages statiques et assets cachées au premier chargement
- **Runtime** : aucun appel réseau — tout est local (IndexedDB + assets cachés)
- **Mise à jour** : auto-update du service worker à chaque déploiement
- **`navigateFallback: "/"`** : les routes `/game/[id]` sont gérées côté client, le fallback redirige vers le shell Astro

## Flux utilisateur

```
Accueil (/)
├── Nouvelle partie (/game/new)
│   └── <game-form> → saveGame() → redirect /game/[id]
├── Charger partie (/game/load)
│   └── Liste depuis getAllGames() → redirect /game/[id]
└── Options (/options)
    └── <injury-editor> pour personnaliser blessures/zones/perks

Partie en cours (/game/[id]) — <game-router>
├── Dashboard
│   ├── Liste des patients traités
│   └── Bouton "Nouveau patient" → injury/localisation
├── Stats → résumé de la partie
├── Options → <game-form> mode édition
└── Workflow de soin (linéaire)
    ├── injury/localisation → <body-selector> → zone choisie
    ├── injury/check → diagnostic aléatoire (zone + protection)
    ├── injury/treat → <treat-checklist> + <countdown-timer>
    └── injury/result → soigné ✓ ou décédé ✗ → retour dashboard
```

## Transitions

- View Transitions Astro natives entre pages statiques
- Transitions CSS dans `<game-router>` entre les vues internes
- `prefers-reduced-motion` respecté (animations désactivées)

## Assets existants réutilisés

- `src/assets/fonts/` — Fira Code (woff2) : conservé tel quel
- `src/assets/icons/` — SVGs blessures et UI : conservés, intégrés via composants Astro
- `src/assets/images/body-*.svg` — Schémas corporels : intégrés dans `<body-selector>`
- `src/assets/images/logo.svg` — Logo : conservé
- `public/` — Favicons et icônes PWA : conservés
