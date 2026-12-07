# Svelte 5 — UI components

All reusable UI lives in Svelte components; Astro files only assemble pages and layouts.

## Where things go

- `src/components/ui/` — primitives (Button, Icon, Field, Dialog…), exported from `index.ts`
- `src/components/game/`, `options/`, `treatment/` — composed screen components grouped by
  area; they **receive data through props** and never read IndexedDB themselves (so the
  styleguide can render them with mock data)
- `*Screen.svelte` in those folders — one island per page: loads data through
  `src/data/db.ts`, then renders the components
- Timers and other reactive helpers shared by components: `*.svelte.ts` modules next to them
- `src/components/layout/` — Astro structure without state (Header, Loader)
- `src/lib/game/` — pure game logic, unit tested in `tests/lib/game/`

## Syntax (runes only)

- Props: `interface Props` + `const { … }: Props = $props()`; use `let` only with `$bindable()`
- State: `$state`, derived values: `$derived`, side effects: `$effect` (keep them rare)
- Content: snippets (`children: Snippet`, `{@render children()}`), never `<slot>`
- Events: callback props (`onclick`, `onselect`), never `createEventDispatcher`
- Unique ids for labels/aria: `$props.id()`
- `{@html}` only for trusted local assets (icons), never data or user input

## Hydration

- A Svelte component used in an `.astro` page without `client:` renders static HTML (zero JS)
- Interactive pages: one `client:load` island per page; no island for static content
- Navigation between pages: `navigate()` from `astro:transitions/client`

## Styling

- Tailwind utilities in the markup; variants as typed maps (`Record<Variant, string>`)
- Accept a `class` prop for layout tweaks (margins, width), never to restyle the component
- Touch targets ≥ 48px (`min-h-48`)

## Styleguide

- Every new primitive or game component gets an example in `src/styleguide/index.astro`
  (states and variants included) — the styleguide only exists in `npm run dev`
