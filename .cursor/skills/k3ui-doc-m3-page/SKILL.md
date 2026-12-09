---
name: k3ui-doc-m3-page
description: >-
  Duplicate the Material 3 Expressive playground doc shell used by Buttons
  (hero split, sticky pill tabs, Overview/Specs/Guidelines/Accessibility,
  TOC, live option playgrounds, labs). Use when creating or migrating a
  component doc page to the md3.io-style tabbed layout, or when the user
  mentions doc M3 shell, buttons doc pattern, or k3ui-doc-m3-page.
---

# k3ui — Doc page M3 (shell Buttons)

Buttons (`#page-buttons`) is the **reference** tabbed doc. Clone it for other
components — do not invent a second layout language.

## When to use

- New / migrate playground page → Overview · Specs · Guidelines · Accessibility
  (or a **short V1** subset — see below)
- Sticky pill tabs + outboard TOC (≥1280)
- Live option playgrounds (`data-btn-live` / `data-*-live`) or a11y / baseline labs
- Deep links `#/{page}/{tab}` (+ `develop` → `specs` if needed)

## Custom ribbon + maison Grid · official Group

| Page | Hero chips | Contract |
| --- | --- | --- |
| Buttons / Buttons Group | Official + Expressive | `DOC_BUTTONS_*` / `DOC_BUTTONS_GROUP_*` |
| Buttons Grid (maison) | Custom + Expressive | `DOC_BUTTONS_GRID_*` · `custom: true` |

| Concern | Rule |
| --- | --- |
| Tabs | Full set via `DOC_TABBED_PAGE_TABS` — Overview · Specs · Guidelines · Accessibility |
| Grid counts | `4\|6\|8\|9\|10` (default 9); **duo → `k3-button-group`**; `count=2` → fallback 9 |
| CSS | Share chrome via `:is(#page-buttons, #page-buttons-grid, #page-buttons-group)`; badges = `.doc-hero__badges` |

## Source of truth

| Layer | Path |
| --- | --- |
| Markup | `packages/k3ui/playground/index.html` → `#page-buttons` · `#page-buttons-grid` · `#page-buttons-group` |
| Shell | `doc-buttons-shell.ts` · `doc-buttons-grid-shell.ts` · `doc-buttons-group-shell.ts` |
| Shared primitives | `playground/doc-m3-shell.ts` (`DOC_BUTTONS_*` contracts, sticky, TOC, scoped theme) |
| Overview live | `doc-buttons-overview-live.ts` · `doc-buttons-grid-overview-live.ts` · `doc-buttons-group-overview-live.ts` |
| Guidelines live | `playground/doc-buttons-guidelines-live.ts` (Buttons only) |
| Labs | `playground/doc-buttons-labs.ts` (Buttons only) |
| Route | `playground/doc-route.ts` (`DOC_TABBED_PAGE_TABS` / `DOC_TABBED_PAGES`) |
| Mount split | `playground/mount-doc-page.ts` (`data-doc-mount="specs|a11y"`, `data-doc-mount-prefix`) |
| API tables | `playground/doc-tables.ts` (`createDocTable`, `DOC_TABLE_TITLE_I18N`) |
| Sections data | `playground/doc-sections.ts` |
| CSS | `playground/playground.css` (`#page-buttons*`, `.doc-hero__badges`, `.doc-page-tabs-*`) |
| i18n | `playground/i18n/{en,fr}.json` → `doc.button*` + `doc.badge.*` |
| Wire | `playground/app.ts` (`wire*DocShell` + `release*DocShell`) |
| Detail checklist | [reference.md](reference.md) |

## Generic shell — every other page

Component / utility / animation / style pages that are **not** hand-made
(`HAND_MADE_DOC_M3_PAGES`) get the same chrome at first visit, built from
their legacy markup — no per-page code.

| Layer | Path |
| --- | --- |
| Page set · badges | `playground/doc-m3-auto-pages.ts` (`AUTO_DOC_M3_PAGES`, `docM3BadgesFor`) |
| Upgrade · wiring | `playground/doc-m3-auto-shell.ts` (`upgradeAutoDocPage` → `wireAutoDocShell` → `releaseAutoDocShell`) |
| CSS | `[data-doc-m3-auto]` in the shared `:is(#page-buttons, …)` rules + the "Generic M3 doc shell" block |
| Tests | `tests/unit/doc-m3-auto-shell.test.ts` (upgrades the real `index.html`) |

What the upgrade reads from the legacy article:

- `header.section-head` → hero copy (h1 + blurb + badges); `.doc-intro` → lead section.
- `.section-head.sub` with title + blurb → feature list (≤ 6), display titles, TOC anchors `{page}-ov-*`.
- `.demo-block > .demo-frame--cases` with 2–6 cases + its `ol.variant-guide` → one live stage +
  connected `k3-button-group` (labels cut to ≤ 22 chars, full label as caption).
- First self-contained demo → hero sample (≤ 3 pieces, ids stripped) — else the page icon
  (`iconForComponent`, must be in `icons.json`).
- Tabs: Overview always; Specs / Accessibility only when their `data-doc-mount` has content.

Opt-outs: `data-doc-m3-live-off` on a block (keeps the numbered frame), `data-doc-theme="off"`
on a frame (no light/dark toggle), `ICON_HERO_PAGES` for overlay / fixed-position demos.
Needs Guidelines or labs → write a hand-made shell and add the page to `HAND_MADE_DOC_M3_PAGES`.

## Hard rules

1. **Keep stable IDs** once shipped (`#btn-*`, `data-buttons-tab`, shell `ready` attr) — tests + deep links.
2. **TOC** = shell `TOC_SPECS` only — `k3-toc items="[]"` in HTML (no duplicate JSON).
   **Obligatoire :** `scroll-root=".shell-scroll"` sur chaque `k3-toc` de shell doc
   (même attribut que `#buttons-doc-toc`). Sans ça, les clics utilisent
   `scrollIntoView` (viewport) → titres sous les tabs sticky + spy faux.
   Checklist clone : TOC markup = `id` + `scroll-root=".shell-scroll"` + `items="[]"`.
3. **Icons** — `data-k3-icon` + `notranslate`; register ligatures in `icons.json`.
4. **Layout** — `.k3-layout-grid` / gutters; demos `overflow: visible`; scroll → `.k3-scroll`.
5. **Sizes** — API `xs|sm|md|lg|xl` badges SM·MD… (convention A).
6. **Release** scoped themes when leaving the page (`release*DocShell`).
   Scoped demo toggles (`.demo-frame__theme-toggle`) → **bottom-start** under
   `[data-doc-m3-shell]` (never top / inline-end). See `doc-m3-demo-theme-toggle` rule.
7. **Titles** — section `h2`/`h3` + mounted `.doc-table-title` = `display-large` (57/64, wght 475) on all tabs; i18n via `data-i18n` / `DOC_TABLE_TITLE_I18N`.
8. **Live opts** — `k3-button-group` `variant="connected"` **horizontal** `nowrap`; labels **≤ ~3 words**; never `flex-wrap` on connected (breaks `data-bg` corners); never `overflow:auto` (scrollbars). Listen **`k3-change` only**.
9. **No decorative shapes** behind section titles (not md3.io doc chrome).
10. Mirror skills under `packages/k3ui/skills/` after editing `.cursor/skills/`.

## Clone recipe (checklist)

1. Catalog (+ `custom: true` if maison) + `DOC_TABBED_PAGE_TABS[pageId]` in `doc-route.ts`
2. Article: `data-page` · `data-doc-m3-shell="{id}"` · hero (+ optional `.doc-hero__badges`) · sentinel · sticky tabs · panes (3 or 4) · TOC
3. Prefix IDs (`{p}-overview-*`, `{p}-specs-*`, `{p}-a11y-*`) — register in `TOC_SPECS`;
   `k3-toc` → `scroll-root=".shell-scroll"` (jamais omettre — voir Hard rule 2)
4. i18n `doc.{component}.*` (tabs, options, specs tables, a11y) + shared `doc.section.*` for API titles
5. `doc-{cmp}-shell.ts` wrapping `doc-m3-shell` helpers; optional `*-overview-live.ts` / `*-labs.ts`
6. `app.ts`: wire on mount + `release` when `resolvedId !== page`
7. `doc-sections.ts` + both `data-doc-mount` for Usage/API/a11y split
8. CSS: prefer `:is(#page-buttons, #page-{id})` / `[data-doc-m3-shell]` shared rules
9. Tests: unit contract + route subset + e2e shell (tabs, sticky, deep link; no Guidelines if omitted)
10. Smoke: Overview live, Specs mounts, (Guidelines if present), A11y, `#/{page}/specs`

## Do not

- Leave static TOC `items='[…]'` that drifts from `TOC_SPECS`
- Ship `k3-toc` **without** `scroll-root=".shell-scroll"` (ancres / spy cassés)
- Ship e2e asserting removed IDs (`btn-develop-gaps`, `demo-frame--size-matrix`)
- Hardcode EN tab labels without `data-i18n-labels` / runtime `tabs.labels`
- Skip `release*` for scoped `themeApi.apply` targets
- Wrap connected `.btn-live-opts` or add horizontal scroll just to fit long chips — **shorten copy** instead
- Reintroduce spinning Material blobs behind doc titles
