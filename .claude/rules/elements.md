# Custom Elements — `src/elements/`

Interactivity is built with native custom elements (vanilla TS, no framework).
Astro pages render the tag and load the module in a `<script>`; there are no `client:*` islands.

## File & naming

- One element per file: `src/elements/<tag-name>.ts`, tag name in kebab-case with a dash
- Class name in PascalCase matching the tag: `countdown-timer` → `CountdownTimer`
- `customElements.define()` at the bottom of the file, guarded if the module can load twice:
  `if (!customElements.get('x-tag')) customElements.define('x-tag', XTag);`

## Lifecycle

- Render in `connectedCallback`, never in the constructor
- Everything started in `connectedCallback` is stopped in `disconnectedCallback`:
  intervals, timeouts, `window`/`document` listeners (keep bound references or an `AbortController`)
- Listeners on the element's own children can be left to garbage collection
- `static observedAttributes` + `attributeChangedCallback` for reactive attributes

## Rendering & security

- `innerHTML` templates only with trusted or escaped values
- Any user/IndexedDB string interpolated into HTML goes through `escapeHTML()`
  (names, custom injuries, imported JSON) — never raw
- JSON passed through attributes: serialize with `JSON.stringify` **and** escape for the
  attribute (`&`, `"`, `'`, `<`, `>`) — read back with `JSON.parse` in a `try/catch`
- Prefer `textContent` for single text updates (timers, counters)

## Querying the DOM

- Query inside the element (`this.querySelector`), never `document` for its own children
- Hooks via `data-*` attributes or `js-` classes, not styling classes or global `id`s
  (ids collide when an element is rendered twice)
- No non-null assertion (`!`): check the result and return early

## Communication

- Child → parent: `CustomEvent` with `bubbles: true`, kebab-case name (`timer-end`, `zone-selected`)
- Typed `detail`: declare an interface and narrow with `instanceof CustomEvent`
- Parent → child: attributes or public methods (`start()`, `stop()`)
- Data access goes through `src/data/db.ts`, never `indexedDB` directly in an element

## Accessibility

- Actions are `<button type="button">`, navigation is `<a href>`
- Dynamic status text (timers, diagnostics) in an `aria-live="polite"` region
- Move focus to the new view's heading after an in-element view change
