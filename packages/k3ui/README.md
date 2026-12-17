# K3ui

**Material 3 Expressive** for the web — by **Kam3leoN**.

**Demo:** [k3ui-expressive.vercel.app](https://k3ui-expressive.vercel.app/) · **npm:** [`@kam3leon/k3ui`](https://www.npmjs.com/package/@kam3leon/k3ui)

Complete product rewrite of the legacy class-based K3ui (same product name, new architecture — **not** a semver reset). Lit custom elements, TypeScript, SCSS design tokens, Tailwind CSS with purge. One JS + one CSS drop-in. Source of truth: this monorepo ([k3ui-expressive](https://github.com/Kam3leoN/k3ui-expressive)).

> Not affiliated with Google. “Material Design” and “Material 3” are trademarks of Google LLC.

## Install / use

```html
<link rel="stylesheet" href="dist/k3ui.css" />
<script type="module" src="dist/k3ui.js"></script>

<k3-button variant="filled">Hello</k3-button>
```

```bash
npm i @kam3leon/k3ui
```

```ts
import { K3UI } from '@kam3leon/k3ui';
import '@kam3leon/k3ui/k3ui.css';
import '@kam3leon/k3ui/fonts-ui.css'; // self-hosted Google Sans Flex (variable wght)

await K3UI.init({
  locale: 'fr-FR',             // BCP 47 tag or 'fr' / 'en'
  direction: 'ltr',            // writes <html dir>
  theme: {
    seed: '#00639B',
    mode: 'system',            // light · dark · system (OS) · auto (07:00–18:00 light)
    variant: 'expressive',
    contrast: 'auto',          // default · medium · high · auto (OS prefers-contrast)
    specVersion: '2025',
    motion: 'expressive',      // expressive · standard
  },
  motion: { reduce: 'system' },       // 'always' = reduced for everyone; the OS setting always wins
  interaction: { ripple: true },
  overlays: { scrollLock: false },    // true: lock page scroll while a modal dialog / sheet is open
  haptic: true,
  debug: false,
});
```

### Which entry?

| Entry | When |
| --- | --- |
| `@kam3leon/k3ui` → `dist/k3ui.js` | CDN / single-file drop-in (UI catalog inlined; **no** Chart.js / QR / firework audio / Confetti helpers) |
| `@kam3leon/k3ui/lazy` | Apps that want chunks on demand — default `components: 'auto'` |
| `@kam3leon/k3ui/components/<tag>` | Bundler apps: import only the tags you use |
| `@kam3leon/k3ui/es/*` | Deep ES imports (tree-shakeable modules under `dist/es/`) |
| `@kam3leon/k3ui/ux` | UX extras (confetti presets, SoundFx, charts, QR, masonry, …) |

```ts
// Bundled app — pay only for what you import
import { init } from '@kam3leon/k3ui/lazy';
await init(); // components: 'auto' — defines tags present in the DOM, then watches for new ones

import 'k3ui/components/k3-select'; // or: import '@kam3leon/k3ui/es/components/inputs/select.js'

// Imperative UX helpers (kept off the CDN full bundle)
import { ConfettiPresets, getSoundFx } from '@kam3leon/k3ui/ux';
```

`init()` can be called again at any time: options **deep-merge** with the previous call
(`K3UI.init({ theme: { mode: 'dark' } })` keeps the seed), calls run one after the other,
and only what changed is re-applied. Unknown keys and invalid values are ignored with a
`console.warn`. `getInitOptions()` returns the options in effect.

Manual bootstrap (skip auto-init):

```html
<script>
  window.K3UI_MANUAL = true;
</script>
<script type="module" src="dist/k3ui.js"></script>
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Playground |
| `npm run build` | `dist/k3ui.js` + `dist/k3ui.css` + `tokens.json` + budget check |
| `npm run build:lazy` | `dist/lazy/` — base + one chunk per component (part of `build`) |
| `npm run build:pack -- select dialog` | Custom single-file pack with only these components (+ their children) |
| `npm run dev` → `/pack.html` | Pack builder page (needs `npm run build:lazy` once) |
| `npm test` | Vitest |
| `npm run test:e2e` | Playwright: smoke, dialog / sheet keyboard & ARIA, forms, perf budgets (`PW_CHROMIUM_PATH=…` to use a local Chromium, `K3UI_E2E_ALL_BROWSERS=1` for Firefox + WebKit) |
| `npm run version:bump -- patch` | Bump version + CHANGELOG |
| `npm run manifest` | Regenerate `custom-elements.json` (CEM) |
| `npm run build:types` | Per-module declarations → `dist/types/` (used by `ide/global-tags.d.ts` and the `./events` subpath; part of `build`) |
| `npm run gen:ide` | VS Code / WebStorm IDE metadata → `ide/` (incl. `ide/global-tags.d.ts`) |

## Fonts

Self-hosted, never inlined in `k3ui.css` (files under `dist/fonts/`):

| Import | Face |
| --- | --- |
| `@kam3leon/k3ui/fonts-ui.css` | **Google Sans Flex**, variable `wght` 1–1000, latin + latin-ext (~51 kB + 26 kB) |
| `@kam3leon/k3ui/fonts-ui-opsz.css` | Same family with the optical-size axis (`opsz` 6–144) — for display / headline sizes |
| `@kam3leon/k3ui/fonts-ui-google-sans.css` | Previous static Google Sans 400 / 500 |
| `@kam3leon/k3ui/fonts-code.css` | JetBrains Mono (code) |
| `@kam3leon/k3ui/fonts.css` | `fonts-ui.css` + `fonts-code.css` |

`--k3-ref-typeface-plain` / `-brand` = `'Google Sans Flex', 'Google Sans', 'Google Sans Flex Fallback', system-ui, sans-serif`.
The fallback face is local Arial scaled to Flex's metrics, so the swap does not shift layout.
Google Sans Flex is licensed under the SIL Open Font License 1.1 (`dist/fonts/google-sans-flex/LICENSE`).

## Architecture

- `src/core` — base element, lifecycle, focus trap, state layers
- `src/registry` + `src/bootstrap` — sole registration / `init()` path
- `src/components/{actions,inputs,feedback,containment,navigation,pickers,theme}`
- Lifecycle: `k3-open-start|end`, `k3-close-start|end`, plus press/select/change/morph where relevant (`preventDefault` on `*-start` cancels)

## v1 → v2 mapping (doc only)

| v1 | v2 |
| --- | --- |
| `K.Dialog` / `.dialog` AutoInit | `<k3-dialog>` + `.show()` / `.hide()` |
| `window.K3UI_OPTIONS` | `window.K3UI_OPTIONS` or `K3UI.init(options)` |
| SCSS class `.btn` | `<k3-button variant="…">` |
| Multi-chunk `dist/js` | Single `dist/k3ui.js`, or on-demand chunks with `k3ui/lazy` |

## Overlays & keyboard

Modal `k3-dialog` and `k3-sheet` move focus into the panel when they open, keep Tab /
Shift+Tab inside it (slotted controls included), close on Escape and give focus back to the
element that opened them. Only the top-most modal reacts to Escape; a widget inside it that
handles Escape itself (menu, select, autocomplete, visible tooltip) calls `preventDefault()`
and the modal stays open. Closed panels are `inert`.

## Forms

`k3-text-field`, `k3-textarea` and `k3-select` are form-associated: their value is in
`FormData`, and `required` / `pattern` / `type` / length constraints block native submission
and match `:invalid`. `checkValidity()`, `reportValidity()`, `setCustomValidity()`,
`validity` and `form.reset()` behave like native inputs.

## Registration

Importing a component module defines its tag (guarded, like Material Web). With the
registry, dependencies come along: `K3UI.init({ components: ['k3-dialog'] })` also
defines `k3-button` (`src/registry/deps.ts`, kept in sync by
`tests/unit/registry-deps.test.ts`).

## On-demand loading

`k3ui` is one file with the **UI** catalog (CDN story). UX-heavy tags (chart, QR, firework,
confetti CE, …) are **not** inlined there — use `k3ui/lazy` + `components: 'auto'`, or
`@kam3leon/k3ui/ux` for a drop-in / named helpers. `k3ui/lazy` is the shared API split in
chunks: a base (init, theme, registry, i18n, core helpers) and one chunk per component,
fetched only when the page uses it. Lit stays a peer dependency of the lazy entry; the Pack
Builder embeds a pre-bundled Lit vendor so downloads stay self-contained.

```html
<link rel="stylesheet" href="k3ui/dist/k3ui.css" />
<script type="module" src="k3ui/dist/lazy/k3ui.js"></script>

<k3-select label="Country">…</k3-select>
<!-- loads select + text-field + menu + menu-item, nothing else -->
```

```ts
import { init } from 'k3ui/lazy';

await init(); // components: 'auto' is the default of this entry
```

- `components: 'auto'` defines the k3 elements present in the document, then watches it:
  an element added later (router view, `innerHTML`, framework render) is loaded as it
  enters the DOM. It also works with the full bundle: `init({ components: 'auto' })`.
- `K3UI.registry.observe(root)` does the same for a subtree or a shadow root you own
  (`.disconnect()` to stop, `.ready` to await); `registry.registerPresent(root)` is the
  one-shot version. An explicit list still works: `init({ components: ['k3-dialog'] })`.
- Children a component renders always come along (`src/registry/deps.ts`).
- With a bundler you can also import elements directly — each entry imports its children:
  `import 'k3ui/components/k3-select';`
- Exports that embed component code are only in the full bundle: the Material shapes
  helpers, `K3Coverflow` / `K3CoverflowItem` and the snackbar constants. With `k3ui/lazy`
  take the classes from their entry (`k3ui/components/k3-coverflow`).
- Confetti presets, SoundFx, Chart.js helpers and QR APIs: `@kam3leon/k3ui/ux` (not the
  CDN full entry).
- `k3ui/components.json` lists every tag with its file, dependencies and gzip size.

## Custom pack

One self-contained file with the core and only the components you choose — dependencies
are resolved for you (`k3-select` brings `k3-text-field`, `k3-menu` and `k3-menu-item`).

**Pack builder page** — `pack.html` on the documentation site
(<https://k3ui-expressive.vercel.app/pack.html>): tick the components (the core is always
in), each row shows its gzip size, the total updates as you go, and *Download* assembles
`k3ui.pack.js` in the browser. The selection lives in the URL
(`pack.html#components=select+dialog`) so it can be shared or reopened later; the same link
is written at the top of the pack.

**From a clone** — same result on the command line:

```bash
npm run build:pack -- --list                      # components and what they require
npm run build:pack -- select dialog               # → dist/packs/k3ui.pack.js
npm run build:pack -- select,dialog --name shop --out dist/packs
```

Use the pack in place of `dist/k3ui.js`, with the same `dist/k3ui.css`; `init()` registers
everything the pack holds.

### Missing component guard

A pack knows what it holds (`globalThis.K3UI_PACK`). When the page uses a K3UI element it
was built without, the element is not left blank in silence:

- `console.error` with the link that reopens the builder — the pack's components and the
  missing ones already ticked;
- a `k3-missing-component` event on `document` (`detail: { tag, missing, rebuildUrl }`) for
  your error tracker; `K3UI.registry.missing` lists them;
- on development hosts (localhost, private LAN, `*.local` / `*.test`, `file:`) a banner on
  the page and a dashed outline on the elements.

`init({ missingComponents: 'auto' | 'overlay' | 'console' | 'silent' })` — `auto` is the
default; `overlay` shows the banner in production too. If you would rather never rebuild,
use `k3ui/lazy`: it fetches whatever the page needs.

## Lazy loading

Two layers — use the one that fits:

- **Utility** (logic only): `await registry.registerWhen(el, 'visible')` defines the k3
  elements under `el` once it scrolls into view (`idle`, `interaction`, `eager` too).
  `whenTriggered()` / `pendingCustomElements()` are the underlying primitives.
- **Component** (states + a11y): `<k3-lazy>` adds a `k3-skeleton` around the real content
  (or `fallback="indicator"`), an optional `loader` promise, errors with Retry, `aria-busy`.

```html
<k3-lazy trigger="visible">
  <k3-card>…</k3-card>
</k3-lazy>
```

## Theming

`K3UI.init({ theme: { seed: '#00639B', variant, specVersion } })` — `variant` defaults to
`expressive`. Colours follow the Material **2025** color spec by default (Material 3
Expressive): Expressive keeps the seed hue on primary and rotates secondary / tertiary.
`specVersion: '2021'` (or `<k3-theme spec-version="2021">`) restores the legacy palette,
where Expressive rotated the primary hue by +240°.

## Halftone

`<k3-halftone>` screen-prints an image: inks are separated (poster, CMYK, riso, mono or your
own `inks`), each ink gets its own rotated screen and dot sizes follow the tones exactly.

```html
<k3-halftone preset="cmyk" shape="ellipse" size="7">
  <img src="photo.jpg" alt="Harbour at dusk" />
</k3-halftone>
```

Cross-origin images need CORS (`crossorigin="anonymous"`) — otherwise the component falls back
to its CSS dot overlay and fires `k3-error`. Any other slotted content keeps that overlay.

## Animations & UX extras (`@kam3leon/k3ui/ux`)

Decorative / heavy UX (confetti, snow, firework, charts, QR, masonry, rating, holo / scratch /
lenticular cards, …) ships in the same package behind **`@kam3leon/k3ui/ux`**, so the CDN
`dist/k3ui.js` stays a lean UI drop-in. Prefer lazy + `components: 'auto'` when you only need
custom elements on demand.

```bash
npm i @kam3leon/k3ui
```

```js
import '@kam3leon/k3ui/k3ui.css';
import { ConfettiPresets, getSoundFx } from '@kam3leon/k3ui/ux';
import '@kam3leon/k3ui/holo-effects.css'; // optional GPL-3.0 foils for k3-holo-card

// Or: import '@kam3leon/k3ui/ux' to define every UX CE in one shot (vendor drop-in).
```

Legacy `@kam3leon/k3ux` is a deprecated re-export stub — new code should use `/ux`.

## Cover flow

`<k3-coverflow>` turns a row of covers in 3D: the centred one faces you, the others turn
towards it. Endless by default (`mode="bounded"` stops at the ends), with a mirror reflection
(`no-reflection` removes it). Covers only — no caption, category or scrollbar. Each cover is a
link (`href`, `target`, `rel`) or turns over (`flip`, `slot="back"`) once centred.

```html
<k3-coverflow label="Gallery" lightbox arrows bullets full-width>
  <k3-coverflow-item href="big/dunes.webp"><img src="dunes.webp" alt="Desert dunes" /></k3-coverflow-item>
  <k3-coverflow-item flip>
    <img src="2.webp" alt="Card" />
    <img slot="back" src="2-back.webp" alt="" />
  </k3-coverflow-item>
</k3-coverflow>
```

- `lightbox` — the centred link cover opens its `href` image in a built-in viewer: scrim, top
  layer (Popover API, no `<dialog>`, no new tab), ← → / side buttons / swipe, Escape or a click
  on the scrim to close, focus trapped then returned. `open()` / `close()`, `k3-open` / `k3-close`.
- `arrows` — previous / next buttons on the sides (hidden at the ends when bounded).
- `bullets` — one per cover; the active one is 3× wider and the width follows the motion.
- `full-width` — side covers and spacing are computed so the covers reach both edges of the
  container (narrow screens keep the default layout).
- `orientation="vertical"` — covers stacked top to bottom, tilting around x and fading at the
  edges: ↑ ↓ keys, vertical drag and wheel, arrows on the side, bullets in a column, flips around
  x, no reflection. Height from `--k3-coverflow-height` (default 2.6 × cover height).
- `effect="slide"` — no 3D: a flat row (or column, with `orientation="vertical"`) that fills the
  viewport, the centred cover growing to `active-scale` (default 1.4) while its neighbours make
  room as it slides. Same navigation, lightbox, arrows, bullets, flip and optional mirror reflection.

Drag / swipe with momentum, click a side cover, ← → Home End, horizontal wheel (`wheel` adds the
vertical one). `k3-change` `{ index }` when a cover is centred, `k3-flip` `{ flipped }`. Size with
`--k3-coverflow-item-width` / `--k3-coverflow-item-height` / `--k3-coverflow-bullet-size`; tune
with `angle`, `gap`, `spacing`, `depth`, `visible`. Only `http(s)`, `mailto`, `tel` and relative
links are followed. The playground demo images are CC0 / public domain
(`playground/public/coverflow/CREDITS.md`).

## Untrusted content

- `sanitizeHTML(html)` / `sanitizeHTMLDetailed(html)` — allowlist sanitizer returning a
  `DocumentFragment` (inert parsing, DOM rebuilt node by node, Trusted Types friendly).
- `sanitizeSVG(markup, { allowIds })` — inline SVG icons: shapes and presentation
  attributes only. `k3-tabs` passes its SVG icons through it.

## Syntax highlighting

`<k3-codeblock language="php">` uses a lightweight built-in tokenizer (no Prism). Languages
ship in `k3ui.js`. The legacy `k3ui/syntax` entry still exists as an empty stub so older
`syntax.use()` calls stay harmless.

```js
import { syntax } from 'k3ui';
syntax.highlight('SELECT 1', 'mysql');
```

Default `theme="dark"` uses a fixed dark panel; `theme="material"` follows M3 roles.
Override any `--k3-code-*` variable for custom colours. Source uses JetBrains Mono.

## Lighthouse scores (playground home)

The playground home shows its own Lighthouse scores as gauges (performance, accessibility, best
practices, SEO — desktop and mobile, with the FCP / LCP / TBT / CLS / Speed Index metrics).

- **Stored audit** — `playground/public/lighthouse.json`, refreshed with Lighthouse in Chromium:

  ```bash
  npm run build:playground && npm run preview   # other terminal
  npm run lighthouse                            # or: npm run lighthouse -- http://127.0.0.1:4173/
  ```

- **Live audit** — the "Run the audit" button measures the page now. On `localhost` the dev /
  preview server runs Lighthouse in headless Chromium (`/__k3-lighthouse/*`, loopback clients
  only, same-origin pages only) and links the full HTML report; use `npm run preview` for
  representative performance. On a public address the page asks PageSpeed Insights (Lighthouse
  in Chrome, Google) — set `data-psi-key` on `#lighthouse-root` for a higher quota.

Lighthouse is not a dependency: the runner uses a local install, `LIGHTHOUSE_BIN`, or
`npm exec lighthouse@12.8.2`. Chrome / Chromium is found automatically (`CHROME_PATH` to force one).

## Development

k3ui lives in the [k3-expressive monorepo](../../README.md) next to `k3ux` (npm workspaces).
Run the commands from the repository root:

```bash
npm ci                # installs both packages, links k3ui ↔ k3ux
npm run dev           # playground
npm run check         # lint (tsc) + tests + build, both packages — same as CI
npm run build:playground
```

The playground self-hosts its Material Symbols subset. To use a new ligature, add it to
`playground/icons.json`, then regenerate the font:

```bash
pip install fonttools brotli
python3 scripts/subset-icons.py path/to/MaterialSymbolsRounded[FILL,GRAD,opsz,wght].woff2
```

## Agent skill (AI / Cursor)

Cursor Agent Skill that teaches models how to install, init, and compose k3ui
(and when to open the longer refs). Source of truth:

```
packages/k3ui/skills/k3ui/
  SKILL.md          # entry — auto-discovered via .cursor/skills/k3ui in this repo
  components.md     # tag catalog
  patterns.md       # init / forms / overlays / tokens
  contributing.md   # monorepo + playground conventions
```

In another project: copy `skills/k3ui/` into that repo’s `.cursor/skills/k3ui/`,
or point the agent at this folder. Not an MCP server — a **skill** (markdown
playbook the agent loads when the task mentions k3ui / `<k3-*>`).

## License

MIT © Kam3leoN
