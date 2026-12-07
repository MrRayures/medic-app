# Astro — Project Conventions

## Architecture

- Static output (`output: 'static'`), every page prerendered
- Zero client JS except on interactive screens: one Svelte island (`client:load`) per page
  (see `svelte.md`); legacy custom elements (`elements.md`) are being migrated away
- `is:inline` scripts only for what must run before paint

## Components

- `.astro` for pages, layouts and stateless structure (`src/components/layout/`);
  every reusable UI element is a Svelte component (`src/components/ui/`, `game/`)
- Typed `interface Props`, destructured in the frontmatter with defaults
- Layouts in `src/layouts/` (`BaseLayout` = document shell, `AppLayout` = app chrome)

## Routing

- File-based routing in `src/pages/`
- Dynamic routes (`[...id].astro`) need `getStaticPaths()`; runtime ids go through
  the hash router of `game-router` and the PWA `navigateFallback`

## Styling

- Tailwind utilities in the template (see `tailwind.md`)
- No `<style>` block unless Tailwind cannot express it; no inline `style=""`

## Imports

- Path aliases: `@data/*`, `@elements/*`, `@components/*`, `@layouts/*`, `@styles/*`

## Assets & performance

- Fonts and icons in `src/assets/`; static files (manifest icons) in `public/`
- `<Image />` from `astro:assets` for raster images, explicit width/height
- Preload the main font in `BaseLayout`
