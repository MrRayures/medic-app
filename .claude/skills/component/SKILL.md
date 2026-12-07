# /component [name]

Scaffold a new component. Pick the right kind first:

- **Static UI** (no client logic) → Astro component
- **Interactive UI** → custom element (see `.claude/rules/elements.md`)

## Files Created

Astro component:

```
src/components/{group}/{Name}.astro
```

Custom element:

```
src/elements/{kebab-name}.ts        # class + customElements.define
tests/elements/{kebab-name}.test.ts  # only for extracted pure logic
```

## Conventions

- Typed `Props` interface (Astro) or typed attributes/getters (custom element)
- Named exports, explicit return types
- Semantic HTML, accessible markup
- Tailwind utilities in markup; `c-` component class only if reused 3+ times

## Post-creation Checklist

1. Renders without errors (`npm run dev`)
2. Keyboard accessible, visible `:focus-visible`
3. Listeners removed in `disconnectedCallback` (custom element)
