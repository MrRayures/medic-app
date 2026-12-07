# Tailwind — Styling Conventions

Tailwind CSS 3 is the styling system. No SCSS: global styles are plain CSS in `src/styles/`.

## Design tokens

- `tailwind.config.mjs` is the **single source of truth** for colors, fonts, font sizes,
  spacing, radii and z-index — extend the default theme, never override it
- CSS custom properties needed outside Tailwind (e.g. inside a `<dialog>` backdrop) are
  derived from the config in `:root` with `theme()` — never redefine a value by hand
- Root font-size is 62.5% → `1rem = 10px`; spacing tokens are named in px (`gap-16` = 1.6rem)

## Arbitrary values

- No `[...]` value when a token exists — use the token
- A missing value that will be reused → add a token in the config
- Allowed for one-off layout values only: `min-h-[50vh]`, `w-[90%]`, `max-w-[32rem]`

## Utility-first

- Utilities directly in the markup: `.astro` templates and HTML strings in `src/elements/*.ts`
- States with variants: `hover:`, `focus-visible:`, `disabled:`, `backdrop:`, `landscape:`
- Responsive: mobile-first `sm: md: lg:`, grouped per element
- Long class lists: order layout → box → typography → color → state

## Component classes (`@apply`)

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
