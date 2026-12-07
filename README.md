# Medic App

Assistant médic PWA pour l'airsoft.

## Stack

- Astro 7 (SSG) + îlots Svelte 5
- TypeScript strict
- Tailwind CSS 4
- IndexedDB (via idb)
- PWA hors ligne (`@vite-pwa/astro`, Workbox)

## Scripts

- `npm run dev` — Serveur de dev (localhost:4321)
- `npm run build` — Build statique
- `npm run preview` — Preview du build
- `npm run test` — Tests unitaires
- `npm run verify` — Lint, types, tests et build (avant une release)
- `npm run format` — Formatage Prettier

Le styleguide des composants est disponible en dev sur `/styleguide`.

## Déploiement (OVH mutualisé)

1. `npm run verify`
2. Envoyer le contenu de `dist/` (dont `.htaccess`) dans `www/`
3. Une fois le certificat SSL actif, décommenter la redirection HTTPS de `.htaccess` :
   le mode hors ligne (service worker) n'existe qu'en HTTPS
