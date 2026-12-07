# Astro — Project Conventions

## Architecture

- Static output (`output: 'static'`), every page prerendered
- Zero client JS by default; interactivity = custom elements (see `elements.md`),
  loaded by a `<script>` in the page — no `client:*` framework islands
- `is:inline` scripts only for what must run before paint (theme, SW registration)

## Components

- `.astro` for static UI, in `src/components/<group>/PascalCase.astro`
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
