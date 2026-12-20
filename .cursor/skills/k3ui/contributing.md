# k3ui — contributing in this monorepo

Workspace root: `k3-expressive` (`packages/k3ui` — UI + UX in one package).

## Commands

```bash
npm ci
npm run dev              # playground (UI + UX catalog)
npm run build -w @kam3leon/k3ui
npm test -w @kam3leon/k3ui
npm run test:e2e -w @kam3leon/k3ui
npm run skills:gen -w @kam3leon/k3ui   # regenerate agent component refs
npm run skills:check -w @kam3leon/k3ui # fail if refs drift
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
- [ ] Regenerate agent refs: `npm run skills:gen` (catalog ↔ `skills/k3ui/references/`)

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
  <div class="variant-guide">…</div>
</div>
```

- Frame surface = MaterialMe stage (`transparent` + 4dp soft `circle` dots) — not outline-only
- `overflow: visible` so menus/tooltips are not clipped
- Doc blurbs full-width (no invented `max-width: 40rem`)
- Page template order: `.cursor/rules/doc-page-template.mdc`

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
