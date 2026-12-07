# Tailwind — Styling Conventions

Tailwind CSS 4 (`@tailwindcss/vite`) is the styling system. No SCSS: global styles are plain CSS in `src/styles/`.

## Design tokens

- The `@theme` block of `src/styles/global.css` is the **single source of truth** for colors,
  fonts, font sizes, radii and max widths (`--container-*`); there is no `tailwind.config`
- Font sizes and radii reset their namespace (`--text-*: initial`) so only project values exist
- Named z-index layers are `@utility` classes (`z-sticky`, `z-overlay`…)
- In plain CSS use the generated variables (`var(--color-secondary)`) — never a hand-written value
- Root font-size is 62.5% → `1rem = 10px`; `--spacing: 0.1rem` makes every number a px value
  (`gap-16` = 1.6rem = 16px, `w-40` = 40px)

## Arbitrary values

- No `[...]` value when a token exists — use the token
- A missing value that will be reused → add a token in the config
- Allowed for one-off layout values only: `min-h-[50vh]`, `w-[90%]`, `max-w-[32rem]`

## Utility-first

- Utilities directly in the markup of `.astro` and `.svelte` files
- States with variants: `hover:`, `focus-visible:`, `disabled:`, `backdrop:`, `landscape:`
- Responsive: mobile-first `sm: md: lg:`, grouped per element
- Long class lists: order layout → box → typography → color → state

## Reuse

- A repeated UI pattern becomes a **Svelte component** (see `svelte.md`), never an `@apply`
  class: `global.css` only holds tokens and base styles
- Variants are typed maps of utility strings inside the component (`Record<Variant, string>`)
- Repeated markup in a template → render it from an array (`{#each}` / `map()`)

## Scoped styles

- Prefer utilities over `<style>` blocks in `.astro` files
- `<style>` only for what Tailwind cannot express (keyframes, complex selectors)

## Motion

- Transitions with `transition-*` / `duration-*` utilities, transforms and opacity only
- Respect `motion-reduce:` / `prefers-reduced-motion`

## Dark mode

- The app is dark-only (airsoft night use): no `dark:` variants needed
