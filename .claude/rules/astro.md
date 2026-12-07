# Astro — Project Conventions

## Architecture

- Static output (`output: 'static'`), every page prerendered
- Zero client JS except on interactive screens: one Svelte island (`client:load`) per page
  (see `svelte.md`)
- `is:inline` scripts only for what must run before paint

## Components

- `.astro` for pages, layouts and stateless structure (`src/components/layout/`);
  every reusable UI element is a Svelte component (`src/components/ui/`, `game/`, `treatment/`…)
- Typed `interface Props`, destructured in the frontmatter with defaults
- Layouts in `src/layouts/` (`BaseLayout` = document shell, `AppLayout` = app chrome,
  `GameLayout` = in-game chrome with the game navigation)

## Routing

- File-based routing in `src/pages/`
- No dynamic route: runtime state (current game, patient) lives in IndexedDB and the query
  string (`/game/soin?injury=…`), read on the client by the page island
- Links between pages are plain `<a href>`; programmatic moves use `navigate()` from
  `astro:transitions/client` (`history: 'replace'` inside the treatment flow)

## Styling

- Tailwind utilities in the template (see `tailwind.md`)
- No `<style>` block unless Tailwind cannot express it; no inline `style=""`

## Imports

- Path aliases: `@data/*`, `@lib/*`, `@components/*`, `@layouts/*`, `@styles/*`

## Assets & performance

- Fonts and icons in `src/assets/`; static files (manifest icons) in `public/`
- `<Image />` from `astro:assets` for raster images, explicit width/height
- Preload the main font in `BaseLayout`
