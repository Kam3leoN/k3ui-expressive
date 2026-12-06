# k3ui — contributing in this monorepo

Workspace root: `k3-expressive` (`packages/k3ui`, `packages/k3ux`).

## Commands

```bash
npm ci
npm run dev              # playground (includes k3ux docs)
npm run build -w k3ui
npm test -w k3ui
npm run test:e2e -w k3ui
npm run check            # lint + test + build (CI parity)
```

## Source map

| Path | Role |
| --- | --- |
| `src/core` | Base element, focus trap, state layers, scrollbar styles |
| `src/bootstrap` / `src/registry` | `init()`, registration, deps |
| `src/components/*` | Component families |
| `src/tokens/*.scss` | Color, type, shape, spacing, layout, elevation, icons, motion |
| `playground/` | Docs site — demos, i18n, usage snippets |
| `playground/doc-m3-shell.ts` | Shared M3 doc shell primitives (Buttons reference) |
| skill `k3ui-doc-m3-page` | Recipe to duplicate the Buttons tabbed doc page |
| `tests/unit` · `tests/e2e` | Vitest · Playwright |
| `.cursor/rules/*.mdc` | Hard UI conventions (always apply) |

## New / changed component checklist

- [ ] Slots + `::part()` documented
- [ ] Lifecycle events if overlay/selection (`k3-*-start` cancelable)
- [ ] i18n via `t()` — no hardcoded FR/EN strings in templates
- [ ] Touch target ≥ 48px · logical properties (RTL)
- [ ] Forced-colors focus visible
- [ ] Form-associated when it is a form control
- [ ] Unit tests + e2e if interaction/overlay
- [ ] Playground page + `USAGE_BY_PAGE` entry (`playground/usage-snippets.ts`)
- [ ] Registry deps if the element renders children (`src/registry/deps.ts`)

See also `docs/COMPONENT_CHECKLIST.md`, `docs/TESTING.md`.

## Playground demos

Follow `.cursor/rules/demo-cases-m3.mdc` + `demo-layout-columns.mdc` +
`layout-grid-container.mdc`:

```html
<div class="demo-block">
  <div class="demo-frame demo-frame--cases k3-layout-grid k3-demo-cols-2" data-demo-enhance="off">
    <div class="demo-case">
      <div class="demo-case-stage">…</div>
      <span class="demo-case-num" aria-hidden="true">1</span>
    </div>
    <!-- … -->
  </div>
  <ol class="variant-guide" aria-hidden="true">
    <li>
      <span class="pill-num">1</span>
      <span class="variant-label" data-i18n="…">Label</span>
    </li>
  </ol>
</div>
```

- Frame surface = tonal `surface-container` + dots — not outline-only
- `overflow: visible` so menus/tooltips are not clipped
- Doc blurbs full-width (no invented `max-width: 40rem`)
- Page template order: `.cursor/rules/doc-page-template.mdc`
- **Legend** — always `<ol class="variant-guide">` + `<li>` + `.pill-num` +
  `.variant-label` (never loose `<div>` / bare `<span>` siblings — pills break)
- **Focus** — `focusRingStyles` + class `k3-focus-ring` (3px / 2px,
  secondary). Clip containers (`overflow: hidden|auto`, `k3-scroll`): also
  `focusRingEscapeStyles` + class `k3-focus-escape` on the clip ancestor
  (pad + `:focus-within { overflow: visible }` — z-index alone cannot escape).
  Pill / inset tracks: `k3-focus-ring--inset`. Live demos: real Tab targets;
  optional still `data-focus-demo` → `[data-k3-focus]`. **Never** fake a host
  `outline` in playground CSS.

## Icons subset (blocking)

Playground does **not** load full Google Fonts. Any new ligature:

1. Add snake_case name to `playground/icons.json` (sorted alpha)
2. Regenerate: `python scripts/subset-icons.py path/to/MaterialSymbolsRounded….woff2`
3. Showcase app: also update `apps/showcase/index.html` `icon_names=`
4. Markup: `data-k3-icon` + `translate="no"` / `notranslate` (or `setMsIcon()`)

Tests: `tests/unit/icon-subset.test.ts`, `icon-ligature.test.ts`.

## Scrollbars

Every `overflow-y: auto|scroll` → `.k3-scroll`. Shadow DOM: import
`edgeScrollbarStyles` from `src/core`. Radius → `--k3-scroll-track-inset`.
Rule: `.cursor/rules/edge-scrollbar.mdc`.

## Tooltips / floats

Never `position: absolute` tip inside `overflow: hidden|auto` ancestors.
Use popover top-layer or `fixed` + `getBoundingClientRect`. Rule:
`.cursor/rules/tooltip-overflow-escape.mdc`.

## Sizes nomenclature

API: `xs|sm|md|lg|xl`. Badges: `XS|SM|MD|LG|XL`. Never `S`/`M`/`L` alone or
`XXS`/`XXL`. FAB has its own ladder — see `.cursor/rules/size-nomenclature.mdc`.

## Tests policy

If you add or change a feature, add the missing Vitest / Playwright coverage in
the same task (`.cursor/rules/complete-tests-required.mdc`). Do not raise
`budget:bundle` gzip limits to make CI green.
