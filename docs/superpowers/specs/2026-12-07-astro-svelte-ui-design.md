# Medic App — UI en composants Astro + Svelte et styleguide

## Intention

L'app a été migrée d'un projet HTML vers Astro, mais l'UI n'exploite pas encore Astro :
presque tout l'écran est généré en chaînes HTML (`innerHTML`) dans des custom elements,
avec un routeur par hash (`game-router.ts`, 450 lignes) qui fait office de mini-SPA.
Résultat : des incohérences visuelles (deux en-têtes, titres `h1`/`h2` mélangés,
espacements irréguliers), du markup dupliqué, aucune réutilisation possible et une
faille d'injection (noms de partie interpolés sans échappement).

On reconstruit l'UI avec **des pages Astro et une bibliothèque de composants Svelte**,
et on la documente dans un **styleguide**. Le style actuel est conservé (sombre,
Fira Code, accent cyan, cartes sur fond `surface`) : on **harmonise**, on ne redessine pas.

## Objectifs

- Une seule source pour chaque élément d'UI : un composant Svelte, utilisé partout
- Des écrans cohérents : même en-tête, même hiérarchie de titres, même rythme d'espacement
- Un styleguide qui montre les tokens et chaque composant avec ses variantes et états
- Un écran = une page Astro ; plus de routeur par hash ni de HTML en chaînes
- La logique de jeu (diagnostic, stats, durées) extraite en fonctions pures testées

## Non-objectifs

- Pas de refonte visuelle (couleurs, typo, ambiance restent)
- Pas de changement de la couche data (`src/data/`, schéma, tests existants)
- Pas de nouvelle fonctionnalité de jeu
- Pas de serveur : ni SSR, ni API, ni base distante

## Anti-objectifs (échec même si « ça marche »)

- L'app ne fonctionne plus hors ligne, ou une mise à jour n'arrive plus sur le téléphone
- Une partie en cours (déjà en IndexedDB) devient illisible ou perdue
- Le parcours de soin devient plus lent ou demande plus de taps qu'aujourd'hui
- Le styleguide part en production
- Des composants « presque pareils » réapparaissent à côté de la bibliothèque

## Contraintes

- **Hébergement** : mutualisé OVH (Apache, pas de Node) → `output: 'static'` obligatoire
- **Données** : IndexedDB, côté téléphone uniquement → tout ce qui affiche des données
  utilisateur est rendu dans le navigateur
- **Versions** : Astro **7** (Node ≥ 22.23), `@astrojs/svelte` 9, Svelte 5 (runes : `$state`,
  `$derived`, `$props`), Tailwind **4** via `@tailwindcss/vite` (`@astrojs/tailwind` ne supporte
  pas Astro 6+), `@vite-pwa/astro` 2
- **Usage terrain** : mobile, une main, extérieur → cibles tactiles ≥ 48px, contraste fort, dark-only
- **PWA** : HTTPS, service worker `autoUpdate`, tout le parcours de jeu disponible hors ligne

## Approches considérées

| Approche                 | Principe                                                                                    | Pour                                                                                                            | Contre                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| A. Astro + `<template>`  | Markup en composants Astro, rendu dans des `<template>` clonés et remplis par du JS vanilla | Zéro dépendance                                                                                                 | Lourd dès qu'il y a de l'état (timers, étapes) ; deux mondes à synchroniser |
| **B. Astro + Svelte** ✅ | Pages Astro, composants Svelte rendus statiques ou interactifs selon la page                | Réactivité, échappement automatique, une seule bibliothèque pour le statique et l'interactif, styleguide fidèle | Une dépendance, deux formats de fichiers, syntaxe Svelte 5 à apprendre      |
| C. Garder le vanilla     | Helpers de template TS partagés                                                             | Aucun changement d'outil                                                                                        | Garde le routeur par hash et le HTML en chaînes, ne règle pas la cause      |

**Choix : B**, validé. L'app est presque entièrement interactive ; Svelte supprime le câblage
manuel du DOM et un composant Svelte sans directive `client:` est rendu en HTML pur, donc
la même bibliothèque sert aussi aux pages statiques et au styleguide.

## Architecture

```
src/
├── components/
│   ├── ui/          # Primitives Svelte : Button, Icon, Field, Input, Select, Checkbox,
│   │                #   Badge, Card, EmptyState, ProgressBar, Dialog, PageTitle, SectionTitle
│   ├── layout/      # Astro : Header, Loader (structure de page, sans état)
│   └── game/        # Svelte composés : GameForm, GameList, PatientList, BodySelector,
│                    #   Diagnostic, TreatChecklist, CountdownTimer, StatsList,
│                    #   GameOptionsForm, VoiceSelector, InjuryEditor
├── lib/
│   └── game/        # Logique pure : diagnose(), computeStats(), stepDuration(),
│                    #   nextPlayerId(), speech.ts — testée dans tests/lib/game/
├── data/            # Inchangé
├── layouts/         # BaseLayout, AppLayout (un seul en-tête)
├── pages/           # Une page par écran (voir ci-dessous)
├── styleguide/      # Page et exemples du styleguide (hors routage de production)
└── styles/global.css
```

**Règle de répartition** : `.astro` pour les pages, layouts et la structure sans état ;
`.svelte` pour tout élément d'UI réutilisable. Un composant d'UI n'existe qu'une fois.

### Pages et parcours

| Écran           | Route                                | Données             | Îlot interactif                 |
| --------------- | ------------------------------------ | ------------------- | ------------------------------- |
| Accueil         | `/`                                  | —                   | aucun                           |
| Nouvelle partie | `/game/new`                          | réglages            | `GameForm`                      |
| Charger         | `/game/load`                         | parties             | `GameList`                      |
| Options appli   | `/options`                           | réglages, blessures | `VoiceSelector`, `InjuryEditor` |
| Tableau de bord | `/game/`                             | partie courante     | `PatientList` + bouton soigner  |
| Stats           | `/game/stats`                        | partie courante     | `StatsList`                     |
| Options partie  | `/game/options`                      | partie courante     | `GameOptionsForm`               |
| Localisation    | `/game/localisation`                 | localisations       | `BodySelector`                  |
| Diagnostic      | `/game/diagnostic?zone=&protection=` | partie, blessures   | `Diagnostic`                    |
| Soin            | `/game/soin?injury=`                 | blessure            | `TreatChecklist`                |
| Résultat        | `/game/resultat?dead=&injury=`       | blessure            | boutons                         |

- L'état du parcours vit dans IndexedDB (partie courante, patient non soigné) et dans les
  paramètres d'URL, comme aujourd'hui ; navigation avec `navigate()` d'`astro:transitions/client`
- Un îlot `client:load` par page interactive ; les primitives utilisées dans une page Astro
  restent statiques (zéro JS)
- Une page de partie sans partie courante affiche l'état vide « Partie introuvable »
- _Choix_ : **les composants de `game/` reçoivent leurs données par props** et ne lisent
  jamais IndexedDB eux-mêmes ; un petit composant d'îlot par page (`*Screen.svelte`) charge
  les données via `src/data/db.ts` et les passe. C'est ce qui permet au styleguide de les
  afficher avec des données fictives
- _Choix_ : **dans le parcours de soin** (localisation → diagnostic → soin → résultat), la
  navigation remplace l'entrée d'historique (`history: 'replace'`) : le bouton retour ramène
  au tableau de bord au lieu de relancer un diagnostic (qui retirerait une autre blessure)
- _Choix_ : pendant la transition (étapes 3–4), les nouvelles pages `/game/*` coexistent avec
  `[...id].astro` : les routes explicites sont prioritaires sur la route attrape-tout

## Harmonisation (le style ne change pas, ses règles deviennent uniques)

- **En-tête unique** : logo 36px, navigation de partie optionnelle, lien retour optionnel
- **Titres** : un `h1` par page via `PageTitle` (actuel `c-view-title`), `h2` via `SectionTitle`
- **Rythme vertical** : 24 entre blocs de page, 32 entre sections, 16 dans une carte, 12 entre éléments de liste
- **Largeurs** : tokens `narrow` (28rem), `dialog` (32rem), `menu` (36rem), `content` (48rem)
  remplacent les valeurs en dur
- **Icônes** : `Icon.svelte` en SVG inline (`currentColor`), tailles 16/20/24/32 ; les icônes
  monochromes passent en `currentColor`, les multicolores gardent leurs couleurs
- **Cibles tactiles** ≥ 48px sur tous les boutons et zones du corps
- **Classes `c-*`** : remplacées par les composants Svelte ; `global.css` ne garde que la base
  (fonts, reset, focus, reduced-motion, view transitions)
- Corrections visibles déjà repérées : haut du tableau de bord trop serré, zones du sélecteur
  corporel étirées en hauteur

## Styleguide

- Route `/styleguide`, injectée **uniquement en `astro dev`** par une petite intégration
  locale (`injectRoute` si `command === 'dev'`) : absente du build et du cache PWA
- Sections : tokens (couleurs, typo, espacements, rayons, largeurs), primitives (chaque
  variante et état : normal, survol, focus, désactivé, erreur), composants de jeu avec
  données fictives, icônes
- Chaque exemple utilise le vrai composant ; aucun markup recopié

## Outillage et règles

- Ajouter `@astrojs/svelte@^9`, `svelte@^5`, `svelte-check`, `eslint-plugin-svelte`,
  `prettier-plugin-svelte`
- Tokens Tailwind 4 dans `@theme` (`global.css`), seule source des valeurs ; `svelte-check` ajouté à `npm run verify`
- Règles : nouvelle `.claude/rules/svelte.md` ; `astro.md` (« zéro JS sauf écrans
  interactifs »), `tailwind.md` (composants Svelte au lieu des classes `c-*`) mis à jour ;
  `elements.md` supprimée à la fin de la migration
- Tests : fonctions de `src/lib/game/` testées avec Vitest ; les composants sont vérifiés
  dans le styleguide et à la main (pas de tests de composants dans ce chantier)

## PWA et déploiement OVH

- Toutes les pages de `/game/*` sont prérendues et précachées ; `navigateFallback`
  n'est plus nécessaire pour le routeur par hash
- `public/.htaccess` : `sw.js` jamais mis en cache, `/_astro/*` en cache long immuable,
  en-têtes de sécurité (CSP, `X-Frame-Options`, `nosniff`, HSTS)
- Déploiement : envoyer `dist/` dans `www/` (script `deploy` en SFTP possible plus tard)

## Ordre de migration

Chaque étape est une branche `feature/*` mergée dans `develop` ; l'app reste utilisable entre deux étapes.

0. **Montée de version** : Node (Volta), Astro 7, Tailwind 4 (tokens convertis en `@theme`),
   PWA et outillage à jour ; guides de migration officiels Astro 6/7 et Tailwind 4 suivis ;
   aucun changement fonctionnel, validé par `npm run verify` et un passage manuel du parcours
1. **Socle** : intégration Svelte, outillage, tokens de largeur, primitives, `Icon`, styleguide
2. **Hors partie** : accueil, nouvelle partie, charger, options appli
3. **Partie** : tableau de bord, stats, options de partie (le routeur par hash renvoie vers ces pages)
4. **Parcours de soin** : localisation → diagnostic → soin → résultat ; suppression de `game-router`
5. **Nettoyage** : suppression de `src/elements/`, des classes `c-*`, mise à jour des règles, `.htaccess`

## Laissé au développeur

- API exacte des composants (noms de props, slots/snippets), dans l'esprit des classes actuelles
- Découpage fin des fichiers dans `components/game/`
- Détails des transitions entre pages
