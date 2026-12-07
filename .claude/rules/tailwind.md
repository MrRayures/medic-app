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

- Utilities directly in the markup: `.astro` templates and HTML strings in `src/elements/*.ts`
- States with variants: `hover:`, `focus-visible:`, `disabled:`, `backdrop:`, `landscape:`
- Responsive: mobile-first `sm: md: lg:`, grouped per element
- Long class lists: order layout → box → typography → color → state

## Component classes (`@apply`) — legacy

- Reusable UI is now a **Svelte component** (see `svelte.md`); the `c-*` classes below only
  remain for screens not yet migrated and are deleted at the end of the migration

- Only for patterns used **3+ times** (buttons, inputs, labels, badges, dialogs, cards…)
- Declared in `src/styles/global.css` inside `@layer components`, with the `c-` prefix
- Flat naming: `.c-btn`, `.c-btn--primary`, `.c-field-label` — never `.c-btn .icon`
- A component class must not be mixed with a utility that overrides one of its properties
- Single-use classes are not allowed — write the utilities in the markup instead
- Modifiers (`.c-btn--ghost`, `.c-field--checkbox`) belong to their component and may be used once
- Repeated markup in a template → render it from an array with `map()`, not a new class
- Classes used as JS hooks use `js-` prefix or a `data-` attribute, never a styling class

## Scoped styles

- Prefer utilities over `<style>` blocks in `.astro` files
- `<style>` only for what Tailwind cannot express (keyframes, complex selectors)

## Motion

- Transitions with `transition-*` / `duration-*` utilities, transforms and opacity only
- Respect `motion-reduce:` / `prefers-reduced-motion`

## Dark mode

- The app is dark-only (airsoft night use): no `dark:` variants needed
