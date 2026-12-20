---
name: k3ui
description: >-
  Build and edit UIs with the k3ui Material 3 Expressive web-component library
  (Lit custom elements, design tokens, K3UI.init). Use when installing or
  configuring k3ui, writing <k3-*> markup, theming with seeds/tokens, choosing
  full vs lazy vs pack bundles, UX via @kam3leon/k3ui/ux, or contributing
  components / playground demos in the k3-expressive monorepo.
---

# k3ui — Agent skill

Material 3 Expressive for the web (Lit custom elements). Not a CSS framework of
utility classes alone: you compose **tags** (`<k3-button>`, `<k3-dialog>`, …)
after `K3UI.init()`.

UX extras (confetti, holo cards, masonry…) ship **inside** `@kam3leon/k3ui`
(`components: 'auto'` + optional `@kam3leon/k3ui/ux`). There is **no** separate
`k3ux` consumer package for agents.

For Material 3 system design / review, also load **`material-design-3-ui`**
(`.cursor/skills/material-design-3-ui/`) and **`k3ui-playground.md`** when
editing playground layout (overlay grid tracks).

## LLM — premières créations (obligatoire)

Lire **[LLM.md](LLM.md)** avant tout scaffold d’app / écran :

0. **`@kam3leon/k3ui` seul** : CSS/JS + `components: 'auto'` (UX inclus) ; APIs
   nommées extras via `@kam3leon/k3ui/ux` si besoin (pas de second package).
1. **Toujours** `.k3-container` + `.k3-layout-grid` dès la première création.
2. **Breakpoints M3** : Compact `<600` · Medium `600–839` · Expanded `840–1199` ·
   Large `1200–1599` · Extra-large `≥1600`.
3. **Nav (swappable M3)** : Compact → `k3-nav-bar` ; Medium+ (`≥600`) →
   `k3-nav-rail layout="modal"`.
4. **App bar jamais au-dessus du rail** (`≥600`) — inset start = colonne compacte **seule**.
5. **App bar 16dp** : `--k3-top-app-bar-pad-inline: 1rem` (titre / trailing).
6. **Thème** : `variant: 'tonalspot'`, seed **`#0099ff`**.
7. **Fond page** : `--k3-sys-color-surface` (pas de canvas hardcodé).
8. **Toujours** une `<k3-top-app-bar>`.
9. **Cards** : `filled` sans elevation · média `bleed` (vertical + horizontal) ·
   actions uniquement en `slot="actions"`.

## Quick start (consumer app)

```bash
npm i @kam3leon/k3ui
# or: npm i k3ui  (alias / older installs)
```

```ts
import { K3UI } from '@kam3leon/k3ui';
import '@kam3leon/k3ui/k3ui.css';

await K3UI.init({
  locale: 'fr-FR',
  direction: 'ltr',
  theme: {
    seed: '#0099ff',
    mode: 'system',       // light | dark | system | auto
    variant: 'tonalspot', // défaut scaffolds — pas expressive
    contrast: 'auto',
    specVersion: '2025',
    motion: 'expressive',
  },
  motion: { reduce: 'system' },
  interaction: { ripple: true },
  overlays: { scrollLock: false },
  components: 'auto',     // or 'all' | ['k3-button', 'k3-dialog']
});
```

CDN / drop-in:

```html
<link rel="stylesheet" href="dist/k3ui.css" />
<script type="module" src="dist/k3ui.js"></script>
<k3-button variant="filled">Hello</k3-button>
```

Skip auto-init: set `window.K3UI_MANUAL = true` before the script, then call
`K3UI.init()` yourself. `init()` deep-merges on re-entry.

## Bundle choice

| Entry | When |
| --- | --- |
| `@kam3leon/k3ui` | Full catalog in one JS — simplest |
| `@kam3leon/k3ui/lazy` | Base + per-component chunks; default `components: 'auto'` |
| `import '@kam3leon/k3ui/components/k3-select'` | Bundler tree-shake / explicit |
| `@kam3leon/k3ui/ux` | Named UX helpers (confetti presets, …) — same package |
| Custom pack (`build:pack` / pack.html) | Fixed subset, one file + same CSS |

Prefer **`lazy` + `components: 'auto'`** for product apps. Use a pack only when
you know the closed set of tags.

Catalog metadata: `k3ui/components.json` (tag → file, deps, gzip).

## Markup rules (hard)

1. **Custom elements**, not BEM clones of M3 — `<k3-dialog>`, `.show()` / `.hide()`.
2. **Icons** — Material Symbols ligatures only, Translate-safe:

```html
<span class="ms notranslate" translate="no" lang="zxx"
  data-k3-icon="favorite" aria-hidden="true"></span>
```

Never put raw ligature text as `textContent` without `data-k3-icon`. In the
playground subset, every new icon must be registered (see contributing ref).

3. **Form controls** (`k3-text-field`, `k3-textarea`, `k3-select`, …) are
   form-associated — native `FormData`, `required`, `checkValidity()`, etc.
4. **Overlays** — modal dialog/sheet trap focus, Escape closes top-most unless a
   child calls `preventDefault()`. Closed panels are `inert`.
5. **Lifecycle events** — `k3-open-start|end`, `k3-close-start|end` (cancel on `*-start`).
6. **Tokens** — spacing/color/elevation/type via `--k3-sys-*` / `--k3-layout-*`.
   Do not hardcode `8px`/`16px`/`24px` or ad-hoc shadows.

## Minimal patterns

```html
<k3-button variant="filled">Save</k3-button>
<k3-button variant="tonal">Tonal</k3-button>
<k3-button variant="outlined">Outlined</k3-button>
<k3-button variant="text">Text</k3-button>

<k3-dialog id="dlg" headline="Confirm">
  <p>Discard draft?</p>
  <k3-button slot="actions" variant="text" data-k3-dialog-close>Cancel</k3-button>
  <k3-button slot="actions" variant="filled">Discard</k3-button>
</k3-dialog>
```

```ts
document.querySelector('#dlg')?.show();
K3UI.snackbar.show({ message: 'Saved', action: { label: 'Undo', onClick() {} } });
```

Sizes (API): `xs` · `sm` · `md` · `lg` · `xl` only — never invent `xxs`/`xxl`.
FAB icon-only uses `default` · `medium` · `large` (separate ladder).

## Layout (apps & playground)

- Grid tracks: `repeat(var(--k3-layout-columns), minmax(0, 1fr))`
- Gutter: `var(--k3-layout-gutter)` (= 8dp) — not `1.5rem` / `max(10px, …)`
- Helpers: `.k3-layout-grid`, `.k3-demo-cols-2|3|4`, `.k3-container`
- Scrollports: always `.k3-scroll` (never naked Windows scrollbar). If
  `border-radius` > 0 → set `--k3-scroll-track-inset` ≥ that radius.
- Floating UI (tooltips, volume bars): top-layer (`popover`) or `position: fixed`
  via `getBoundingClientRect` — never clip under `overflow: hidden` ancestors.

## Theming

- Scaffolds : seed **`#0099ff`** + `variant: 'tonalspot'` + `specVersion: '2025'`.
- Runtime: `K3UI.theme` / `<k3-theme>`. Prefer `theme.apply` path for dynamic color.
- CSS roles live under `--k3-sys-color-*`. Elevation: `--k3-sys-elevation-level0…5`.
- Voir [LLM.md](LLM.md) pour les défauts projet.

## Progressive disclosure

Read only what the task needs:

- **[references/components.md](references/components.md)** — generated index;
  then **only** the category file for the tag
  (`references/components/{actions,inputs,pickers,feedback,containment,navigation,media-and-ux}.md`)
- [patterns.md](patterns.md) — init variants, lazy, forms, overlays, snackbar/toast
- [contributing.md](contributing.md) — monorepo layout, playground demos, icons subset, tests
- Skill **`k3ui-doc-m3-page`** (+ `reference.md`) — clone the Buttons M3 tabbed doc
  (hero, sticky tabs, live connected opts ≤3-word chips, display-large titles, mounts)

**Do not** load every component reference file — pick the category that matches the
tag (e.g. `k3-button` → `actions.md`, `k3-dialog` → `containment.md`).

Repo rules (always-on in this workspace): `.cursor/rules/*.mdc`
(layout, demos, icons, scrollbar, sizes, M3 styles, tests).

## Do / don’t

| Do | Don’t |
| --- | --- |
| `K3UI.init` then `<k3-*>` | Invent React wrappers as the default API |
| `data-k3-icon` + `notranslate` | Ligature as plain text / Google Fonts CDN in playground |
| Tokenized spacing & elevation | Magic rem gaps / box-shadow hex |
| `k3-scroll` on overflow | Native `overflow: auto` alone |
| Register deps via registry / lazy | Assume a pack contains every tag |
| UX via `@kam3leon/k3ui/ux` / `components: 'auto'` | Install a separate `k3ux` package |
| `k3-focus-ring` (+ `k3-focus-escape` / `--inset`) | Fake host `outline` / ignore overflow clip |
| `<ol class="variant-guide"><li>…` | Loose spans as a “bullet list” under demos |
| Load one category ref file | Ingest all `references/components/*.md` at once |
