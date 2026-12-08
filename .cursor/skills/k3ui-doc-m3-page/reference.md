# Doc M3 page — reference (Buttons contract)

## Anatomy

```
article#page-{id}[data-page][data-doc-m3-shell]
 ├─ .doc-hero.doc-hero--split.special (intro + scoped theme stage)
 ├─ #…-tabs-sentinel
 ├─ #…-tabs-sticky.doc-page-tabs-sticky
 │   └─ k3-tabs#…-doc-tabs (pill · 4 labels · icons)
 └─ .doc-tab-shell.k3-toc-layout
     ├─ .k3-toc-layout__content
     │   ├─ [data-*-tab=overview]   features + live demos
     │   ├─ [data-*-tab=specs]      tables + data-doc-mount=specs + measurements
     │   ├─ [data-*-tab=guidelines] prose + do/don’t + lives
     │   └─ [data-*-tab=accessibility] data-doc-mount=a11y + labs
     └─ aside > k3-toc#…-doc-toc
         scroll-root=".shell-scroll"  ← OBLIGATOIRE (même scrollport que sticky)
         items="[]"                   ← shell fills TOC_SPECS
```

## `DOC_BUTTONS_CONTRACT` (stable)

From `playground/doc-m3-shell.ts`:

- `pageId` `buttons` · `pageElId` `page-buttons`
- `shellReadyAttr` `data-buttons-shell` → `"ready"`
- `tabAttr` `data-buttons-tab`
- `tabsId` / `tabsStickyId` / `tabsSentinelId` / `tocId`
- `heroThemeId` / `heroToggleId`
- Tabs: overview · specs · guidelines · accessibility
- Live kinds: variant · size · padding · shape · icon · toggle · state

## Typography (md3.io parity)

| Surface | Token / value |
| --- | --- |
| Hero H1 | ~96px / lh 96 / wght 475 / `letter-spacing: -0.03em` |
| Hero blurb | title-large size · **30dp** line-height (m3 `.description`) |
| Section `h2`/`h3`, `.doc-table-title`, narrative, Usage | display-large 57/64 · wght 475 · tracking token |
| Mobile titles | display-small 36/44 |

All mounted API headings use `DOC_TABLE_TITLE_I18N` → `data-i18n="doc.section.*"` (Thème, Propriétés, Événements, Slots, Parts CSS, …).

## Overview live block

```html
<header class="section-head sub" id="{p}-overview-{kind}">…</header>
<div class="demo-block" data-btn-live="{kind}">
  <div class="demo-frame demo-frame--cases demo-frame--live" data-demo-enhance="off">
    <div class="demo-case"><div class="demo-case-stage">
      <k3-button data-btn-live-target …>
        <span data-btn-live-label data-i18n="…">…</span>
      </k3-button>
    </div></div>
  </div>
  <k3-button-group
    class="btn-live-opts"
    variant="connected"
    size="sm"
    selection="single"
    required
  >
    <k3-button data-btn-live-opt data-{attr}="…" size="sm" …>
      <span data-i18n="…">≤3 words</span>
    </k3-button>
  </k3-button-group>
</div>
```

### Live opts rules (regression hotspots)

1. **`variant="connected"`** horizontal — do **not** `flex-wrap` (inner radii look like a shape stuck on start).
2. **No `overflow-x: auto` / `k3-scroll`** on `.btn-live-opts` — scrollbars under chips.
3. Keep chip labels **≤ ~3 words** (EN + FR) so the row fits without wrap/scroll.
4. Listen **`k3-change` only** on the group (not `k3-click`) — avoids selection races.
5. Size = one target + XS…XL chips (not a static 5-up matrix). Default sample SM.
6. `k3-button-group` `.group` uses `overflow: visible` (clipping end pills was a morph-era regression).

### Example short labels (Buttons)

| Kind | FR | EN |
| --- | --- | --- |
| Icon none | Label sans icône | Label, no icon |
| Icon leading | Icône avant label | Icon before label |
| Icon trailing | Icône après label | Icon after label |
| Toggle round | Ronde sélection carrée | Round selected square |
| Toggle square | Carrée sélection ronde | Square selected round |

## Specs mounts

Place empty:

```html
<div data-doc-mount="specs"></div>
<div data-doc-mount="a11y"></div>
```

`mount-doc-page.ts` fills Usage / API / Theming / keyboard / focus / motion / a11y when **both** mounts exist. Table titles via `createDocTable` + `DOC_TABLE_TITLE_I18N`.

## Theme scope

- Hero + overview frames: `applyScopedDocTheme` / `releaseScopedDocTheme`
- Never flip `document.documentElement` from the card toggle
- Call `release*DocShell()` when leaving the page

## Focus / overflow

- Shared `focusRingEscapeStyles` + `.k3-focus-escape` on clipping hosts (button-group, tabs, toc)
- Demo frames: `overflow: visible` (tooltips / menus / rings)
- Sticky tabs: scroll-margin via `--doc-sticky-chrome` on `[id^='btn-']`

## CSS zones to copy (or share under `[data-doc-m3-shell]`)

1. Hero split + scoped stage (`letter-spacing` / blurb 22/30)
2. Overview airy frames: `.demo-frame--cases|--demo|--live`
3. `.demo-frame__theme-toggle` — **bottom-start** only
   (`inset-block-end` + `inset-inline-start` under `[data-doc-m3-shell]`;
   never top / inline-end). Hero `.doc-hero__theme-toggle` is separate.
4. Section titles display-large (all tabs + `.doc-table-title`)
5. `.btn-live-opts` nowrap + overflow visible
6. Sticky: `.doc-page-tabs-*` (often global already)
7. `--doc-sticky-chrome` scroll-margin
8. TOC breakpoints 1199 / 1280
9. `.doc-m3-table*` / labs (color swatches, baseline, touch overlay)

## Intentional gaps vs m3.material.io

Document as product choices (not bugs):

- No Availability / M2 / Expressive May 2025 marketing blocks
- Guidelines: no Anatomy section yet; fewer Do/Don’t pairs
- Specs: HTML tables + baseline switcher (not Figma embeds)
- k3ui-only: API CE mounts, loading/progress, trailing-icon, a11y Labs + known gaps
- **Buttons Grid**: Custom + Expressive chips; counts 4·6·8·9·10 (duo → Button Group); PIN `count=10` + `order=shuffle`; maison Expressive
- **Buttons Group**: Official + Expressive; live opts variant/selection/shape/size/orientation/labels + arrows; prefix `bgrp`

## Hero badges

Place **after** the blurb (not above the title): row, start-aligned.

```html
<h1>…</h1>
<p class="doc-hero__blurb" data-i18n="…">…</p>
<div class="doc-hero__badges" role="list">
  <k3-chip class="doc-hero-badge doc-hero-badge--filled" …>
    <span data-i18n="doc.badge.official|custom">…</span>
  </k3-chip>
  <k3-chip class="doc-hero-badge doc-hero-badge--tonal" …>
    <span data-i18n="doc.badge.expressive">Expressive</span>
  </k3-chip>
</div>
```

- Official M3 pages: Official (filled) + Expressive (tonal)
- Maison: Custom (filled) + Expressive (tonal)

## Tabs (`DOC_TABBED_PAGE_TABS`)

```ts
DOC_TABBED_PAGE_TABS = {
  buttons: DOC_PAGE_TABS,
  'buttons-grid': DOC_PAGE_TABS,
  'buttons-group': DOC_PAGE_TABS,
};
```

`parseDocRoute` / `docRouteHash` only expose allowed tabs; unknown → overview.

## Tests to mirror

| File | Asserts |
| --- | --- |
| `*-overview-m3.test.ts` | hero tracking/blurb, live size, section titles, i18n short chips |
| `doc-*-labs.test.ts` | labs wired from shell, TOC anchors |
| `doc-*-tab-scroll.test.ts` | pin scroll |
| `*-toc-breakpoints.test.ts` | media queries |
| `doc-route.test.ts` | hash tabs + aliases + **subset** (Grid rejects guidelines) |
| `doc-buttons-grid-shell.test.ts` | contract, ribbon markup, catalog `custom`, app release |
| `button-group.test.ts` | `.group` overflow visible + focus-escape |
| `e2e/*-doc-shell.spec.ts` | ready, hero invert, deep links, sticky, TOC, size live |
| `e2e/buttons-grid-doc-shell.spec.ts` | ribbon, 3 tabs, sticky, specs/a11y deep links |

## Icon guidance (Buttons)

- **M3**: `slot="icon"` leading (`inline-start`, RTL flips)
- **Extra**: `slot="trailing-icon"` stays `inline-end` — document as extra, not guideline default
