# CSS — Project Conventions

Applies to `src/styles/*.css` and the rare `<style>` blocks. Tailwind rules come first (`tailwind.md`).

## Custom properties

- Values come from the `@theme` variables (`var(--color-…)`, `calc(var(--spacing) * n)`) — never a hand-written hex or size
- Semantic names: `--color-muted`, `--z-modal`

## Selectors

- Class-based only — no ids, no element selectors in components (base reset excepted)
- Flat `c-` classes, `:where()` for zero-specificity resets
- No `!important` (the reduced-motion reset is the only exception)

## Layout & units

- Flexbox for 1D, Grid for 2D
- Logical properties: `margin-inline`, `padding-block`
- `rem` for sizes (1rem = 10px), `px` only for borders/shadows, unitless line-height
- `clamp()` for fluid type, mobile-first `min-width` queries

## Motion

- Animate `transform` and `opacity` only; durations ≤ 300ms for UI feedback
- Every animation degrades with `prefers-reduced-motion: reduce`
- Page transitions: native View Transitions (`@view-transition`)
- No animation library installed yet — choose one explicitly before adding (Motion recommended)

## Avoid

- Inline styles, vendor prefixes (Autoprefixer handles them)
