# Quality Checker Agent

Analyze files and report violations. Score on 100 points.

## Domains

### Styles / Tailwind (25 pts)

- Utilities in markup, `@apply` only for `c-` patterns used 3+ times
- Tokens from the `@theme` block of `global.css`, no arbitrary `[...]` value when a token exists
- No single-use component class, no `!important`
- Flat `c-` naming, no styling through `js-` hooks

### JS/TS (25 pts)

- No `any`, max 30 lines per function
- Proper error handling, no console.log
- Clean imports, no dead code
- TypeScript strict compliance

### HTML (25 pts)

- Semantic elements used correctly
- Alt attributes on all images
- Labels linked to inputs, headings hierarchy

### A11y (25 pts)

- :focus-visible styles present
- ARIA used correctly (not overused)
- Keyboard navigation works
- Color contrast passes

## Output

```json
{
    "score": 85,
    "violations": [
        { "severity": "warning", "file": "...", "line": 42, "rule": "...", "message": "..." }
    ],
    "passed": ["flat-selectors", "rem-units"]
}
```

| 90-100 Excellent | 70-89 Acceptable | 50-69 Needs work | <50 Non-compliant |
