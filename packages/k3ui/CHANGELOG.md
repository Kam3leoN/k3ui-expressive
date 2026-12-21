# Changelog

## [Unreleased]

### Changed

- Playground home support CTA (`Paye moi un café` / `Buy me a coffee`) opens `https://buymeacoffee.com/kam3leon`

## [3.0.1] — 2026-12-21

### Changed

- Multiline input lives on `k3-text-field` (`multiline`, `rows`, `grow` / `autosize`); the field wraps inside its parent and grows with the text. `k3-textarea` remains a compatibility alias.
- Related text fields group with `k3-field-group` on the Text fields page. A group holds several controls, so it stays a fieldset wrapper rather than a `k3-text-field` attribute. `k3-form-field` remains a compatibility wrapper; label, supporting text, and error live on `k3-text-field`.

### Removed

- Dedicated Text area playground page (`/#/textarea` redirects to `/#/text-field`)
- Dedicated Form field and Field group playground pages (`/#/form-field` and `/#/field-group` redirect to `/#/text-field`)

## [3.0.0] — 2026-12-20

### Added

- `k3-chart` — native SVG charts (area, line, bar grouped and stacked in vertical and horizontal layouts, gapped donut / pie, sparkline) with HCT color roles, Material shape markers, interactive legends and keyboard scrubbing

### Fixed

- `k3-chart` stacked vertical bars keep the same stack gap as horizontal stacks; polar slices use 6 dp corners, a 2 dp straight gap, and hide/show from the legend without filling the circle; donut hover offsets the active slice; line points show a 6 dp round hover pad and dashed series; line and area series run from the left plot edge to the right edge
- `k3-table` sort and pager icons use Translate-safe Material ligatures; playground table resource icons use `data-k3-icon`

### Removed

- Chart.js `k3-chart` (bar / line / pie / doughnut / radar / polar / bubble / scatter) and the Chart.js dependency; playground pages `charts-bar`, `charts-line`, `charts-other` and the Charts nav group
- `k3-qr-code` (encoder, renderer, payloads, qr.io assets) and the sample app `apps/qr-generator`; playground page `qr-code`

### Changed

- `k3-toc` shows reading progress, a straight stop rail with outlined round idle dots, a random Material shape on the active entry, an expressive half-turn with overshoot when the active stop changes, emphasized percent type, a tonal filled-card shell, and `scrollToTopToc`; the shell control uses `scrollToTopShell`
- `k3-table` adds a `plain` frame, 52 dp default rows, pill sort headers, and labelled row selection

## [2.4.4] — 2026-12-17

### Changed

- Re-release after npm phantom-staged `2.4.3` (HTTP 202 / E409, never indexed)
- npm `homepage` → `https://k3ui-expressive.vercel.app/`
- Home lift CTA: npm weekly downloads button (brand `#CB3837`)

## [2.4.3] — 2026-12-17

### Added

- Layout + Helpers playground hubs (breakpoints · containers · grid · gutters · z-index · clearfix · focus · ratio · truncate · visually hidden · display · a11y)
- Light-DOM focus ring tokens (`_focus.scss`) mirroring Compose 3→6→3 `focusRingStyles`
- Shell chrome reveal by scroll direction; floating FAB/STT clear `--k3-shell-*-chrome-h`

### Changed

- npm `homepage` → live playground demo (`https://k3ui-expressive.vercel.app/`)
- Accessibility + Display helpers moved out of Styles (Styles stays the 7 M3 foundations)
- Marketing footer breakout + full-gap above the bottom copyright bar

## [2.4.2] — 2026-12-16

### Added

- Compose-port strict layers (`*.tokens.ts` / `*.state.ts`) for Material 3 catalog components (actions, inputs, navigation, containment, feedback, pickers)
- Living tracker `docs/COMPOSE_PORT_MATRIX.md` (androidx pin `a5e8974a91cf`)

### Fixed

- Menu flyout hover radii no longer inherit parent first/last edge morph; shorter hover fade (no trail)
- Shared `observeResize`, locale bus, overlay Escape stack for menus/select/pickers
- `k3-index-list` sanitizes `item.html`; competitor citations removed from product surfaces

### Changed

- CDN entry `dist/k3ui.js`: Confetti / SoundFx helpers via `@kam3leon/k3ui/ux` only (leaner gzip)
- README: consumer guidance for lazy/`auto`, `/ux`, `/es/*`, `components/<tag>`

## [2.4.0] — 2026-12-14

### Added

- Absorbed former `@kam3leon/k3ux` UX catalog (confetti, snow, firework, charts, masonry, QR, rating, …) into this package
- Entry `@kam3leon/k3ui/ux` for named UX engines/helpers (outside the main `k3ui.js` gzip budget)
- Exports `./k3ux.css` and `./holo-effects.css` (GPL addon foils)

### Changed

- Lazy `components: 'auto'` registers UX tags from the unified catalog
- `ConfettiPresets` / `getSoundFx` available from the main `@kam3leon/k3ui` entry (moved to `@kam3leon/k3ui/ux` in 2.4.2 — keep CDN lean)

### Deprecated

- Separate `@kam3leon/k3ux` package — last release is a re-export stub (`0.4.x`)

## [2.3.2] — 2026-12-14

Same as 2.3.0 (npm rejected republish of staged 2.3.0 / 2.3.1).

## [2.3.1] — 2026-12-14 (staged / unpublished)

## [2.3.0] — 2026-12-14 (staged / unpublished)

### Added

- `k3-timetable` — weekly class schedule grid (day-count 5|7, week-start, locale clock, category filters, AAA event ink, auto-expanding hour axis)
- `k3-divider` middle-title pattern (Shop Now): `label` / default slot, `size` sm|md|lg|xl, `align`
- `npm run check:mcu` — watch `@material/material-color-utilities` for newer publishes

### Changed

- `k3-divider` labeled type ladder: sm 24 · md 32 · lg 45 · xl 57 (display scale)
- Theme MCU dependency is npm `@material/material-color-utilities@^0.4.0` (vendored git snapshot removed)

### Removed

- Material color spec **2026** / variant **CMF** / `secondary-seed` (not in published MCU 0.4.0)

## [2.2.1] — 2026-12-12

Same as the staged 2.2.0 (npm rejected republish of that version).

## [2.2.0] — 2026-12-12 (staged / unpublished)

### Removed

- Dropped standalone `k3-pagination` / `k3-pagination-alpha` (paging lives in `k3-table` via the built-in pager)
- Dropped `k3-slide-group` and `k3-adaptive-layout` (not useful as standalone UI primitives)
- Dropped demo-only `k3-mood-calendar` (not a Material 3 component); companion demos `k3-emoji-reaction` and `k3-power-off-slide` leave with k3ux
- Dropped helper-only `k3-truncate` (CSS ellipsis + conditional tooltip; not a Material 3 component)

### Added

- `k3-scroll-wheel` (Compose ScrollField / Material 3 Expressive TimeScroll column) and `k3-time-picker` `mode="scroll"` built on it; k3ux `k3-scroll-picker` uses the same wheels
- Contributor tooling for components ported from Compose Material 3: agent skill `skills/k3ui-compose-port` (tokens / state / rendering split, Kotlin → web mapping, semantics → ARIA, touch / mouse / keyboard gaps, templates) mirrored in `.cursor/skills` with the rule `.cursor/rules/compose-port.mdc`; `npm run tokens:compose` (`scripts/compose-tokens.mjs`) turns androidx `tokens/*.kt` into K3ui CSS values and flags values Compose keeps outdated, tokens K3ui lacks and unresolved references; `tests/unit/no-kotlin-public-api.test.ts` keeps Compose vocabulary (`Modifier`, `remember*`, `Dp` / `Sp`…) out of the public API (4 shipped `*_DP` exports listed for deprecation) and holds files tagged `@source androidx` to JSDoc + no `any`; ESLint rejects `any` in `src/**`
- `k3-top-app-bar.expandedHeight` (read-only): bar height before scroll-driven collapse — the content's top padding in overlay layouts
- Playground: the docs app bar is a small app bar titled "K3[ui] Expressive" with the visited page as its subtitle (Home, App bars, Typography… localized). The title stays in place when the modal rail expands over it — as in Compose, only layouts that take room (collapsed rail, standard drawer or sheet) move the bar

### Changed

- Playground: stuck doc tabs no longer stretch the app bar down to their middle. What scrolls above the pill's middle is masked out of the scrollport instead (`shell-tabs-cut.ts`, nothing painted over the page), so the backdrop — surface, the `#home-ambient` mesh, a pattern or an image — stays whole; the pill keeps its shape, its elevation fades in under the middle, and the masked band takes no clicks. `#shell-appbar[transparent]` now lets the backdrop through the docs app bar while scrolled content stays hidden under it; `--doc-tabs-cut-fade` softens the cut edge (0 by default)
- `k3-top-app-bar` scroll behaviors follow Compose `TopAppBarDefaults`: `pinned` never collapses (medium / large flexible included) and fills with surface container once content is under it; `enter-always` on medium / large flexible collapses to the small bar (the 64dp row stays); collapsing small bars shrink their 64dp row with the content kept centred (`SingleRowTopAppBar`) instead of translating it; near the top, settling scrolls the content with the bar (default-effects spring) so it never ends up under an expanded bar
- Playground: the app bar sandbox uses an overlay layout (content follows the bar 1:1, same surface as the bar at rest, no overflow action); the docs app bar fills with surface container on scroll (no shadow)
- `k3-top-app-bar` settles after the drag is released (Compose `onPostFling`): a finger held still on a phone / tablet, or a held scrollbar thumb, no longer makes the bar snap — and the content scroll under the finger — mid-gesture; a new touch stops a running settle
- `k3-top-app-bar` `transparent` option (Material 3 Expressive): the container stays transparent on scroll and the icon buttons take a container fill (tonal by default: `--k3-top-app-bar-floating-button-container` / `-color`) so they float above the content
- `k3-icon-button`: standard buttons read `--k3-icon-button-standard-color` / `--k3-icon-button-standard-container` (defaults unchanged) so a host can recolor them
- `k3-top-app-bar` pads the horizontal window insets too (`env(safe-area-inset-left / right)`, Compose `TopAppBarDefaults.windowInsets` = Horizontal + Top): in landscape on notched phones the icons and title clear the cutout while the fill stays edge to edge (no change without `viewport-fit=cover`)

### Fixed

- `k3-top-app-bar` title layout (Compose `TopAppBarLayout`): titles start at 16dp without a navigation icon (was 8dp) and the medium / large flexible headline at 16dp (was 28dp); without subtitle the last baseline keeps `titleBottomPadding` (24 / 28dp) instead of touching the bottom edge
- `k3-top-app-bar` flexible heights: the expanded row is measured from the headline itself — toggling the subtitle or switching medium ↔ large no longer keeps a stale height (clipped title, 136 instead of 152) — and wrapped headlines grow the bar instead of being clipped
- `k3-top-app-bar` centered titles stay centred on the bar but never run under the navigation / actions (shift, then truncate); the collapsed row of a centered flexible bar is centred on the bar width
- `k3-top-app-bar`: the top window inset (`env(safe-area-inset-top)`) is added outside the 64dp row instead of eating it
- `k3-top-app-bar`: a medium / large flexible headline wraps to two lines at most, then truncates (Material 3; `--k3-top-app-bar-headline-max-lines`, default 2)
- `k3-top-app-bar`: the navigation icon takes OnSurface and the action icons OnSurfaceVariant (Compose leading / trailing colors) — the icon button painted its own OnSurfaceVariant over the bar's color
- `k3-top-app-bar` ignores elastic overscroll (iOS / macOS rubber-banding): bouncing at the top no longer tints the bar with the scrolled color or collapses it, and bouncing at the bottom no longer makes an `enter-always` bar peek in
- Playground: on tablets (navigation rail shown) the docs app bar row starts beside the 96dp rail instead of under it; the fill stays full-bleed
- Playground: the app bar demo only offers the Material 3 scrolling pairs — Fixed + Revealed (`enter-always`: hides, then reappears on scroll up) on small, Fixed + Unfixed (`exit-until-collapsed`: compresses into small until the page is back at the top) on medium and large flexible; a moving choice follows the size. The component still accepts every behavior on every variant, as Compose does

## [2.1.0] — 2026-12-09

### Changed

- Playground docs: every component, utility, animation and style page uses the Buttons doc shell — split hero (title · blurb · badges | sample or icon, light / dark), sticky Overview · Specs · Accessibility tabs, feature list, outboard TOC, light / dark toggle on every demo frame, and one live stage per multi-case demo driven by a connected `k3-button-group`. Built from the existing page markup (`playground/doc-m3-auto-shell.ts`); Buttons, Buttons Grid, Buttons Group, Navigation drawer and Toolbar keep their hand-made shells
- Playground demos: split button `actionable`, loading indicator `value` / `max`

### Fixed

- `k3-tree`, `k3-nav-menu`: no longer scroll the page to their first row on connect or when rows are added / removed — keyboard moves still reveal the active row
- `k3-tree-item`: no `TypeError` when nested items already in the document upgrade parent-first
- `k3-tabs`, `k3-carousel`, `k3-quote`, `k3-codeblock`: resize observers come back after the element is moved in the DOM (disconnect → reconnect)

## [2.0.0] — 2026-12-09

Material 3 Expressive fidelity pass (Compose Material 3 1.4 as the reference).

### Added

- Motion engine `motion/spring-physics`: closed-form springs with initial velocity (`springMotion`, `springValueAt`, `springVelocityAt`), Compose-style settle times (`springSettleMs`), CSS `linear()` sampling (`springLinearEasing`) and an interruptible `SpringAnimatable` — full bundle only
- Generated spring tokens `--k3-sys-motion-spring-<scheme>-<speed>-<spatial|effects>-*` + scheme-aware aliases `--k3-sys-motion-spring-<speed>-<kind>-{easing,duration,bezier,bezier-duration}` (`npm run gen:motion`)
- `k3-split-button[actionable]`: the leading segment becomes the primary-action button (focus, state layer, own press morph, `k3-click`)
- `k3-loading-indicator` determinate mode: `value` / `max` (Circle → SoftBurst, −180°, `role=progressbar`)
- Self-hosted **Google Sans Flex** (variable `wght`, OFL-1.1) in `fonts-ui.css`, metric-matched `Google Sans Flex Fallback`; `fonts-ui-opsz.css` (optical size) and `fonts-ui-google-sans.css` (previous static faces)
- Emphasized type tokens: `display-medium/-small` and `body-small` weights, `*-emphasized-tracking` for every style, `--k3-ref-typeface-weight-*`
- `build:types`: per-module declarations in `dist/types/`

### Changed

- Effects curves use the published spring conversions (`0.31, 0.94, 0.34, 1` / `0.34, 0.8, 0.34, 1` / `0.34, 0.88, 0.34, 1`); `data-k3-motion='standard'` spatial = `0.27, 1.06, 0.18, 1` at 350 / 500 / 750 ms
- Buttons / icon buttons: press shape morph on the DefaultEffects spring (no bounce); toggles and selectable / connected groups keep FastSpatial (`--k3-btn-shape-*`, `--k3-ib-shape-*`)
- Split button: corners, width and chevron on the DefaultEffects spring; small leading icon 20dp
- FAB / extended FAB: elevation 3 at rest / focus / press, 4 on hover (hover devices); no press shape morph by default (`--k3-fab-radius-pressed` / `--k3-efab-radius-pressed` opt back in)
- Loading indicator: real spring(0.6, 200) morphs every 650 ms with overshoot and +90° kicks (reduced motion unchanged)
- Typeface stack `'Google Sans Flex', 'Google Sans', 'Google Sans Flex Fallback', system-ui, sans-serif`; tracking display-large −0.2px, title-medium / body-medium 0.2px; label emphasized weight 700
- State layers focus / pressed 10%; elevation shadows mix `--k3-sys-color-shadow`
- `k3ui-react` peer dependency is `@kam3leon/k3ui`

### Fixed

- `ide/global-tags.d.ts` pointed at unpublished `../src/` (TS2307 per tag); `./events` export pointed at a file missing from the tarball
- `dist/tokens.json` exported the last override (reduced-motion `0ms`, fluid aliases, dark status tones) instead of the `:root` defaults
- k3ux lint errors on main (unused `orb-face` field, `m2PaletteHex` peer typing)

## [1.2.13] — 2026-12-08

### Fixed

- Doc tables: stop “D·e·s·c·r·i·p·t·i·o·n” squash on phones — `@container` ≤ 900px sets table to `width: max-content` (so cell floors force horizontal scroll) and cells to `break-word`
- Table cells: readable min-widths + 16dp pad; last prose column floor 12rem; headers nowrap; drop cell `max-width: 100%` in narrow frames

### Changed

- `.doc-m3-table-wrap` / `.doc-table-wrap` are named inline-size containers so reflow keys on frame width (rail + side panel), not viewport

## [1.2.12] — 2026-12-07

### Added

- M3 window-size reflow for compact (&lt;600) / medium (600–904): demo packs, spans/offsets, connected card-sets
- Doc pill tabs: horizontal scroll below expanded + `revealActiveDocTab` (Buttons / Grid / Group)
- Systematic playground i18n key scan (`playground-i18n-keys` test)

### Fixed

- Missing Buttons live labels / TOC `doc.toc.onThisPage` (raw keys on first paint)
- Playground `applyPlaygroundI18n` no longer paints unresolved keys over HTML fallbacks
- Demo stages / split heroes / rail gap under 905dp (M3 single-pane layout)

### Changed

- Grid doc blurbs: packs reflow + `.k3-demo-cols-fixed` opt-out; offsets from 905dp

## [1.2.11] — 2026-12-06

### Added

- Buttons / Buttons Grid / Buttons Group md3 doc shells (Overview · Specs · Guidelines · Accessibility, TOC, deep links)
- `k3-button` loading / determinate `progress` in the leading icon slot
- Button Grid layouts + expressive cluster geometry; Button Group doc live playgrounds

### Fixed

- Standard `k3-button-group` press: pin host width + width-only transition (no L/R slide when centered)
- Doc TOC anchors: require `scroll-root=".shell-scroll"` on shell `k3-toc` (Buttons Group / Grid)
- Button hero badges under blurb; Grid hero FAB + tonal pad side-by-side
- Root scripts / CI: workspace flag `-w @kam3leon/k3ui` (Vercel `build:playground`)

### Changed

- Doc M3 skill: hard rule for TOC `scroll-root`; mirrored under `packages/k3ui/skills/`

## [1.2.10] — 2026-12-04

### Added

- First npm publish as `@kam3leon/k3ui` (unscoped `k3ui` blocked — too similar to existing `k3-ui`)
- DocSearch / pnpm-style `k3-kbd` keycaps + MaterialMe transparent demo-frame dots
- Executable usage-snippet coverage + published URL registry

### Changed

- Playground demo stages: transparent canvas, soft 4dp circle dots
- Chip reduced-motion: drop unsupported `:host-context`

## [1.2.9] — 2026-12-03

### Added

- Playground settings hub: Color · Type · Icons · Motion · Sound tabs with per-tab reset (enabled only when dirty)
- Google Sans Flex axes (wght / wdth / opsz / slnt / GRAD / ROND) + Material Symbols icon axes
- Theme seed from image + HEX / MD2 presets wiring
- Home Flex wordmark with proximity letter hover (no ROND Soft)

### Changed

- Home glass card compacted after wordmark moved outside; morph cluster scales with copy height
- Solar orbits pause when Animations is off (`syncHomeOrbitsMotion`)
- Hero title size capped at 150px (`clamp(4.5rem, 13vw, 150px)`)

## [1.2.8] — 2026-12-02

### Added

- Home stats: K3ui count · Material You, K3ux DLC count, 100% free open source, live version badge
- k3ux companion: emoji-reaction, swipe-deck, photo-stack, price-flow, power-off-slide, music-toggle, swap-panel, number-animation (+ orb-face)

### Changed

- Version bump to 1.2.8

## [Unreleased]

### Changed — Tree as a file explorer (`k3-tree`, `k3-tree-item`)

- Explorer rows by default (VS Code / Cursor): 26 px rows, 18 px indent, 24 px icons, 16 px chevron; label in the code face (JetBrains Mono) at body-medium **emphasized**, tracking −0.06em. The M3 list scale stays available with `density="0" | "-1" | "-2" | "-3"`
- SVG elbow connectors (`├ └ │`, 2 px, 50 % opacity) drawn per row from the tree tokens (`--k3-tree-connector-*`); mirrored in RTL; `hide-connectors` to turn them off
- Default file / folder icons from **Material Icon Theme** — manifest and SVGs load on demand (pinned CDN, `configureTreeIcons({ base })` to self-host); light variants follow `data-k3-color-mode`; `icons="none"` opts out
- Icon overrides for files and folders: item `icon` / `open-icon` (theme name or image URL; `<icon>-open` used automatically), global `configureTreeIcons({ resolve })`; a failing icon falls back to the theme default
- Lazy children: item `lazy` + tree `loader(item)` (or a `k3-load` listener with `detail.waitUntil`) — `k3-loading-indicator` while loading, `k3-load-end` / `k3-load-error`, failed loads stay retryable; checked folders cascade to children loaded later
- `tree.data` builds items from plain `K3TreeNode[]`; `createTreeItems()` exported; the tree now tracks items added deep inside items (lazy loads, app edits)
- Material 3 Expressive motion: group height on the spatial-default spring (effects on close), chevron on spatial-fast, staggered rows + connector draw on open, icon pop; all off under reduced motion / standard scheme
- Multi selection uses `k3-checkbox` only (no row tint); single selection keeps the secondary-container row
- i18n: `tree.loading`, `tree.loadError`, `tree.select` (en · fr); RTL through `isRtl()` for keys, chevron and drawing; file names keep their own direction (`unicode-bidi: plaintext`)

### Changed — Navigation rail fluid motion (`k3-nav-rail`)

- `data-k3-motion="fluid"`: expand / collapse curves the opening edge instead of the scale jelly — anchored at its end corners, the middle bows outward on expand and inward on collapse (sag follows edge velocity, max 28 px and 12 % of the curved span)
- Same behaviour for every layout: `standard`, `modal`, `xr` contained (`.rail`) and `xr` spatialized (`.xr-shell`), LTR and RTL; follows the live end-corner radii (modal 0 → 28, xr pill 48)
- Shared `FluidEdgeCurve` (`motion/fluid-edge-curve.ts`); rail wrapper `nav-rail-curve.ts`; nothing is set at rest; off under reduced motion and non-fluid schemes

### Changed — Sheet / menu fluid edge (`k3-sheet`, `k3-menu`)

- Same curved free-edge under `data-k3-motion="fluid"` during scale enter/exit (visual size via `getBoundingClientRect`)
- Bottom sheets / menus bow the free block edge; side sheets bow the page-facing inline edge
- Unchanged: non-fluid schemes, drag dismiss, reduced motion

### Changed — Snackbar fluid motion (`k3-snackbar`)

- `data-k3-motion="fluid"` + `mode="expressive"`: gooey metaball motion replaces the scale jelly — the screen edge swells, a drop rises and pinches off into the circle, the bar stretches with swollen end bulbs, then drops back into the edge on close
- New `snackbar-goo.ts` (SVG blur + alpha threshold, springs from `springPhysics.fluid`); the filter is removed at rest so the bar keeps crisp edges
- Unchanged: standard mode, stacked / behind arrivals, slide and swipe exits, reduced motion

### Added — Status (`k3-status`)

- Tonal status chip with overhanging icon circle — boolean (`true`/`false`) or variants success · error · warning · info · neutral
- Material Symbols glyphs (check · close · warning · info · remove), `icon` override, `disabled`
- Leading / trailing / none, RTL, custom color tokens (`--k3-status-*`); inner `.chip` resists document `*` padding reset
- Playground page, catalog, home gallery card, registry, unit tests

### Fixed — Packaging & optional k3ux

- `package.json#sideEffects` keeps published component chunks (via `./dist/**/*.js`); `import 'k3ui/components/<tag>'` must not be tree-shaken away
- Guards: `npm run check:consumer` (run at the end of `npm run build`) bundles a side-effect import of every published component and fails if a component chunk is dropped; `tests/unit/package-side-effects.test.ts` checks every built file that defines an element is covered
- Playground runs, builds and tests without the sibling `../k3ux`: `@k3ux/*` imports go through an alias when the sibling exists and resolve to empty modules otherwise (`scripts/k3ux-optional.mjs`); with `../k3ux` present, behaviour is unchanged
- `home-stats` and `qr-generator` tests skip their k3ux parts without the sibling; `scripts/k3ux-sibling.d.mts` types the helper for `tsc`
- List API table: `target`, `rel`, `download` documented as separate properties; inherited `density` described under `variant`

### Added — Stepper (`k3-stepper` / `k3-step`)

- Horizontal and vertical headers, linear mode, step states (completed · optional · error · disabled), supporting slot, `next()` / `previous()` / `reset()`, `selected-index`, `k3-change`
- WAI-ARIA tablist / tab / tabpanel — arrows, Home, End
- Playground page, catalog, registry, unit tests

### Added — Tree (`k3-tree` / `k3-tree-item`)

- Nested items, expanded / selected, selection `none` | `single` | `multiple`, leading and trailing slots
- Cancelable `k3-expand-start` on lazy expand; tree keyboard (arrows, Home, End, `*`, typeahead); `aria-level`, `aria-setsize`, `aria-posinset`
- Playground page, catalog, registry, unit tests

### Added — Expansion panel (`k3-expansion-panel` / `k3-accordion`)

- Slots header / supporting / content / actions; `open`, `disabled`, `toggle-position`, `hide-toggle`
- `k3-accordion` exclusive unless `multi`; lifecycle `k3-expand-start/end` · `k3-collapse-start/end` via `emitLifecycle`
- Reuses `expand-collapse.styles.ts`; playground page, catalog, registry, unit tests

### Added — List (`k3-list` / `k3-list-item`)

- `multi` (promotes `none` / `single` to `multiple`), read-only `value` (`null` · string · string[]); `k3-select-start` (cancelable) and `k3-select-end` around each selection change
- Action rows: `href` · `target` · `rel` · `download` on `k3-list-item` — full-surface link, the anchor is the tab stop, `disabled` drops the href; list arrow keys focus the link
- Dividers: `k3-divider` / `hr` children render in standard lists (inset via `--k3-list-divider-inset-start-size` / `-end-size`) and are hidden in segmented lists
- Leading media detection (`video` › `image` › `avatar` › `icon`) when `leading` is not set (`leadingContentType` / `trailingContentType`); rows without leading content reserve the width used by their siblings so headlines stay aligned; standard lists bleed leading video to the edge
- Density: `density="-1…-3"` (or `--k3-list-density-scale` / `--k3-sys-density-scale`) — 4 dp shorter rows per step
- Expand: `open` alias of `expanded`, slot `items` (nested `k3-list` = folder), slot `toggle-icon`, toggle pill filled while open in segmented lists, `aria-controls`; lifecycle `k3-expand-start` / `k3-collapse-start` (cancelable on user toggle) and `k3-expand-end` / `k3-collapse-end`
- Slot aliases `leading-icon`, `trailing-icon`, `trailing-supporting-text`
- Theming tokens for every part of the row: spacing (`--k3-list-item-between-space`, `-leading-space`, `-trailing-space`, `-{one,two,three}-line-{top,bottom}-space`, `-{one,two,three}-line-height`), typography (headline · overline · supporting · trailing text), colors (label · overline · supporting · leading · trailing · container), shapes (container · hover · focus · selected), media sizes / shapes (icon · avatar · image · video), disabled and selected variants, state layers (hover · focus · pressed); segmented remaps through `--k3-segmented-list-*` (`-item-container-color`, `-item-container-shape`, `-item-hover-container-shape`, `-item-focus-container-shape`, `-item-selected-container-shape`, `-item-spacing`, `-item-image-shape`, `-item-video-shape`); `--k3-list-padding-block`
- `k3-divider`: `--k3-divider-space`, `--k3-divider-inset-start-size`, `--k3-divider-inset-end-size` (defaults unchanged)

### Changed — List visuals

- Segmented shapes: container 16 · item 4 · hover 12 · focus 16 · selected 16 (was 24 outer / selected); pressed uses the hover shape; item spacing 12 dp; media corners 8 dp (standard 0)
- Standard: rest 0 · hover 12 · focus 16 · selected 16 on the row surface; no block padding on the list (`--k3-list-padding-block`)
- Selection: the indicator replaces non-control trailing content (`hide-selection-indicator` brings it back; a slotted checkbox / radio / switch still acts as the indicator); the indicator no longer grows rows past 56 dp; selected icons render filled; re-activating the selected row of a single-select list no longer fires `k3-change`
- Disabled: content at 38 % on-surface, media dimmed, segmented rows keep their container; selected + disabled uses a 10 % on-surface fill
- Focus shows a 10 % state layer; folder expand: header top and nested terminal child take the container shape
- Video leading is 100 × 56 in every density; two-line rows use 8 dp block padding (height stays 72)

### Added — Banner (`k3-banner`)

- Full-bleed strip above sticky app bars — variants, `position` fixed/static, dismissible, optional action / marquee
- Publishes `--k3-banner-offset` so sticky app bars, nav rails, and sheets retract under the strip
- Enter/leave like a top sheet (`scaleY` + spacer push); forced `color` / `color-on` for flash fills
- Playground: live banner demo, dismiss reset buttons, init failures surface as a fixed error banner

### Changed — Snackbar: M3 Expressive redesign

- `k3-snackbar` now defaults to `mode="expressive"`: an icon button rises from the screen edge, its icon scales in, then it stretches from the center into a full-radius pill (Material 3 Expressive springs as exact CSS `linear()`); it closes back into the circle and leaves through the edge. `mode="standard"` keeps the M3 bar (slides in at full width); `data-k3-motion="standard"` and the stacked long-action layout always use it
- Wide windows (≥ 600 dp) hug the content (measured before the stretch, max 600 dp); compact windows stay full width
- Built-in icons render as SVG (`SNACKBAR_ICONS`) — pixel centered on iOS / WebKit; other names keep the ligature font
- Close button glyph is now an SVG; every shape is full radius (stacked long action: extra-large corners)

### Added — Snackbar

- `variant` (`inverse` · `emphasized` · `tonal` · `error`), `edge` (`bottom` · `top` — enter and leave through that edge)
- Leading content: `icon`, `icon-path`, `avatar`, slot `icon`; `brand-icon` shows a brand mark in the circle at opening only; `supporting-text` second line; `hide-icon` for the standard bar
- `loading` — `k3-loading-indicator` shape morph in place of the icon; the timer waits, then the icon pops in (registry dep `k3-snackbar` → `k3-loading-indicator`)
- Swipe to dismiss follows the finger (touch / pen, toward the edge or sideways, ≥ 48 dp or fling) and springs back otherwise; Escape dismisses when focus is inside
- `showSnackbar()` options: `mode`, `variant`, `edge`, `icon`, `iconPath`, `avatar`, `brandIcon`, `supportingText`, `hideIcon`, `loading`, `onCreate(el)`
- Playground snackbar page: mode, variant, leading content, loading, edge and consecutive queue examples

### Fixed — Snackbar layout & M3 queue

- Loading indicator sized to the icon box and vertically centered (no overflow hang)
- Two-line label wraps at ~360 dp (68 dp height) instead of hugging one endless line; supporting-text gets proper 2-line padding
- Expressive expanded height grows for avatar / supporting / two-line while keeping leading centered
- **Stack removed for M3 compliance** — guidelines: “Only one snackbar may be displayed at a time” / “Don’t stack snackbars”. `setStack(>1)` is a no-op with a one-shot warning; messages stay in a FIFO consecutive queue

### Added — Command palette & kbd

- `k3-kbd` — Material-style keycaps for chords (`Ctrl+K`, `Alt+H`, …)
- `k3-command-palette` — searchable actions/nav hosted in `k3-dialog` (search headline + emphasized list)
- Playground shell: **Ctrl/Cmd+K** opens the palette; **Alt+H** → home; **Ctrl/Cmd+,** → settings
- Cross-pack catalog search (k3ui ↔ k3ux) with product switch from suggestions

### Added — Pack builder page and missing-component guard

- Pack builder as a **shell page** (`#/pack`, same nav-rail / app bar): checkboxes, gzip sizes, live total, download `k3ui.pack.js` from the on-demand build; shareable `?components=select+dialog#/pack` (legacy `pack.html` redirects)
- Same page for **K3ux** (product switch or `?product=k3ux`): catalog from `k3ux/dist/lazy`, download `k3ux.pack.js` (peers `k3ui` / `lit` / `chart.js` stay external)
- Packs describe themselves (`globalThis.K3UI_PACK` + banner with the rebuild link); the CLI (`build:pack`) writes the same header
- Guard: a K3UI element used on the page but absent from the pack is reported — `console.error` with the rebuild link, `k3-missing-component` event, `registry.missing`; banner + outline on development hosts. `init({ missingComponents: 'auto' | 'overlay' | 'console' | 'silent' })`
- `registry.isMissing()` / `registry.isPartial()`; `dist/lazy/pack.js` entry and richer `components.json` (version, group, own chunk, shared chunks, per-file sizes)

### Changed

- `build:playground` runs `build:lazy` first and publishes it as `/k3ui-lazy/` for the pack builder
- CLI packs keep every tag in the catalog (loaders of the excluded ones are stubs) so the guard can name what is missing
- `k3-list-item` trailing icon font only on `.ms` / `[data-k3-icon]` (keeps `k3-kbd` on the plain typeface)
- `k3-search` suggestions: light-DOM scroll + non-passive wheel; dialog `--k3-dialog-max-width` for wider palette

## [1.2.7] — 2026-11-13

### Added — On-demand components (`k3ui/lazy`) and custom packs

- `k3ui/lazy` (`dist/lazy/`): same API as `k3ui`, split into a base (≈ 92 kB gzip vs ≈ 465 kB for the single file) and one chunk per component
- `init({ components: 'auto' })` — default of `k3ui/lazy`: defines the k3 elements present in the page, then the ones added later (`registry.observe()`, `registry.registerPresent()`)
- `k3ui/components/k3-*` entries (each imports the children it renders) and `k3ui/components.json` (file, dependencies, gzip size per tag)
- `npm run build:pack -- select dialog` builds a single-file pack with the chosen components and their dependencies
- Library strings only in `dist/lazy` and packs: the documentation site keys (`doc.*`, `playground.*`) are left out of the locale catalogs
- Bundle budget: lazy base ≤ 105 kB gzip

### Added — Floating chrome end / start insets

- `--k3-floating-chrome-inset-inline-end` **and** `-start` (+ `measure` / `sync` / `observe`) so sticky chrome stops before FAB / extended / fab-menu / STT on **either** bottom corner (LTR + RTL)
- Sticky audio inset morph uses `spatial-fast` (elastic when motion scheme is expressive)

### Changed — Icon-button group press morph (Noph transport)

- Standard `k3-button-group`: `k3-icon-button` with `width="narrow|wide"` joins Compose-style +15% press width morph (default square still fixed)
- Press corner morph also runs in `selection="none"` groups (solo transport / playback)
- Tip wrappers mirror morph widths so flex layout stays in sync
- `src/index.ts` split: shared API in `src/base.ts` (no static component import); `dist/k3ui.js` exports are unchanged (+ `bootstrapGlobal`)

### Fixed

- `k3-select` registers `k3-menu` (rendered in its template, missing from `COMPONENT_DEPS` — `registry-deps` test was failing)

## [1.2.5] — 2026-11-13

### Fixed — QR generator Vercel deploy (lit resolve)

- QR Vite config dedupes / aliases `lit` to k3ui `node_modules` (k3ux peer — not installed with `--omit=dev`)

## [1.2.4] — 2026-11-13

### Fixed — QR generator Vercel deploy

- `apps/qr-generator/vercel.json` clones sibling `k3ux-expressive` before `npm ci` so `@k3ux` / `qr-code` resolve on Vercel (same pattern as the playground)

## [1.2.3] — 2026-11-13

### Fixed — Select variant demo alignment

- Playground `items-end` stages use flex column + `justify-content: flex-end` so outlined / filled / standard field chromes share one horizontal baseline
- Select variants demo rewritten as `k3-demo-cols-3` cases (no orphan headers / uneven stacks)

## [1.2.2] — 2026-11-13

### Fixed — Select menu stacking / width consistency

- Open `k3-select` / `k3-menu` raise `z-index` so the panel never paints under the next field
- `match-width` panels use Popover top-layer + 100% field width CSS fallback before JS fit
- Fitted panel `z-index: 1200`

All notable changes to this project will be documented in this file.

## [1.2.1] — 2026-11-13

### Fixed — Select chevron rotation

- `k3-select` mirrors `open` on menu `open-start` / `close-start` (attribute + property in the same turn) so the field chevron rotates with the elastic menu instead of after motion ends
- Select composes `k3-menu` with `match-width` (Noph-style full field width + FastSpatial scaleY)

## [0.2.0] — 2026-11-13

### Changed — Date / time picker open motion (Noph / dialog spring)

- `k3-date-picker` / `k3-time-picker` open with the same FastSpatial **scaleY** spring as menus and basic dialogs (`enterScaleYPopover`) — replaces the short2 / standard fade; **scaleY close** via `data-closing`
- Modal pickers use **center** transform-origin (like `enterDialogMotion`); docked keeps top / flip-bottom
- Docked: prefer below the **field outline** (8dp gap); flip above only when below is tight; `data-clip` + overflow auto so dial cannot paint over the field
- Dial face enter/leave uses **spatial-fast** (snappier than panel morph)
- Modal scrim: pickers join `overlayStack`; `wouldOpenBeside` blocks a second dialog/picker beside an open scrim (nested from inside still OK)
- Motion: `allowsExpressiveMotion()` — **standard** / reduce = brute (no spring enter/exit / dial morph); expressive keeps springs
- Time dial while open: **dial ↔ keyboard** scales the face (0.8↔1) and **morphSize**s the panel height (Noph `setMode`); hand angle unwraps the short way (11→12 = +30°)
- `morphSize` / `spatialDefaultTiming` in `src/motion/morph.ts`
- Tests: dial enter/leave, docked top parity, overlay beside-scrim

### Changed — `k3-nav-rail` (M3 Expressive)

- `layout` `modal` (default) · `standard` — modal = flush start edge + end-side radii; standard = flush rail, no inset sheet; elevation-1 on compact and expanded; `appearance` kept as alias
- `position` `start` · `center` · `bottom` — leading destinations group alignment
- Slots `leading` / `trailing` (horizontal divider); deprecated `foot` still works
- Compact: end border removed in favour of elevation level 1

### Added — Lighthouse gauges on the playground home

- Section "Lighthouse K3[UI] scores": four 270° gauges (curved label, icon, value, Lighthouse colour bands 0–49 / 50–89 / 90–100 with legend), Desktop / Mobile tabs, FCP / LCP / TBT / CLS / Speed Index with band shapes (not colour only), last audit date and Lighthouse version. Gauges animate to each new score (reduced motion: instant), `role="meter"` with values
- Stored audit `playground/public/lighthouse.json` (`npm run lighthouse`: Lighthouse 12.8.2 in Chromium, desktop + mobile)
- Live audit button: dev / preview server endpoint `/__k3-lighthouse` (`run`, `ping`, full HTML `report`) running Lighthouse in headless Chromium — loopback clients with a localhost Host header only, same-origin paths only, one audit at a time; PageSpeed Insights on public hosts
- Loaded on demand when the section nears the viewport: no change to the home start-up (Lighthouse home desktop 100 / 100 / 100 / 100, mobile 97–99); its strings are merged with `i18n.extend()` from the section module, not added to the library catalogs
- Tests: 8 unit (summary, bands, arc, endpoint guards), 3 e2e (stored scores per form factor, live run with spinner then animation, no endpoint)

### Added — `k3-coverflow` / `k3-coverflow-item`

- `effect="slide"`: carousel without the 3D effect — covers side by side filling the viewport (as many as reach the edges), the centred one growing to `active-scale` (default 1.4) with the neighbours making room continuously (no overlap while sliding); horizontal and vertical, 1:1 drag, same lightbox / arrows / bullets / flip / optional mirror reflection as coverflow. `coverflowSlidePose()`, `coverflowSlideVisible()`. Playground toolbar Coverflow|Slide + Horizontal|Vertical; 7 unit tests, 1 e2e test

- `orientation="vertical"`: covers stacked top to bottom on the y axis, tilting around x towards the centre, fading at the top and bottom edges; ↑ ↓ keys, vertical drag (touch `pan-x`) and wheel, up / down arrows on the side, bullet column with the active bullet 3× taller, flip covers turn over around x, no reflection; viewport height `--k3-coverflow-height`; `full-width` fits the covers to the top and bottom edges. Playground toolbar Horizontal|Vertical, 5 unit tests, 1 e2e test

- 3D cover flow: centred cover facing the viewer, side covers turned towards it, mirror reflection (`no-reflection`), endless loop by default (`mode="bounded"` to stop at the ends). Covers only — no captions, categories or scrollbar
- Each cover is a link (`href` / `target` / `rel`, unsafe schemes dropped, `noopener noreferrer` added for `_blank`) or turns over (`flip`, `slot="back"`, `k3-flip`, cancelable through `k3-change-start`); a side cover first comes to the centre on click
- Drag / swipe with momentum (exact critically damped spring, rubber band when bounded), arrow keys / Home / End with roving focus (RTL mirrored), horizontal wheel (`wheel` for the vertical one); `goTo()`, `next()`, `prev()`, `index`, `k3-change`; geometry props `angle`, `gap`, `spacing`, `depth`, `visible`
- A11y: `region` with `aria-roledescription`, covers named "alt (n of total)", off-centre covers `aria-hidden` and out of the tab order, live announcement; reduced motion: instant moves and flips
- `lightbox`: the centred link cover opens its image in a built-in viewer — scrim, top layer through the Popover API (no `<dialog>`, no new tab), image preloaded before it opens, ← → / side buttons / swipe move the covers and the image, Escape / scrim / close button, focus trapped and returned to the centred cover, Escape shared with the modal overlay stack; `open()`, `close()`, `k3-open`, `k3-close`; link gets `aria-haspopup="dialog"`
- `arrows`: previous / next side buttons (hidden at the ends when bounded, mirrored in RTL)
- `bullets`: one per cover, the active one 3× wider — width and colour follow the stage position frame by frame (drag included); roving focus, `aria-current`
- `full-width`: side covers and spacing computed (`coverflowFit`, perspective-exact `coverflowExtent`) so the covers reach both edges of the container; refitted on resize
- Direction read from the element's own computed style (arrows / bullets and covers always agree)
- Playground page `#/coverflow` (lightbox, flip and full-width demos), usage snippet, API tables. Demo images are royalty-free only: ten scenes painted from code (CC0, `scripts/coverflow-art.py`) and four CC0 / public-domain photos from the scikit-image sample data — `playground/public/coverflow/CREDITS.md`
- Tests: 32 unit tests, 8 e2e tests
- Bundle budget 610 → 620 kB gzip (`k3ui.js` 616.9 kB: +10.1 kB with the component, its options and doc strings)

### Tests — suite élargie (see `docs/TESTING.md`)

- Playwright : projets mobile Chromium (Pixel 5 + iPhone 12 metrics), specs clavier, mémoire, stress, visuel (snapshots), concurrent destroy/recreate ; CI `e2e` avec `K3UI_E2E_MOBILE=1`
- Vitest : fuzz sanitizer HTML/SVG, matrice config init, lifecycle registre, composants simultanés
- Budgets bundle JS **620** / CSS 28 kB gzip (relevé pour `k3-coverflow` + lightbox / arrows / bullets)

### Lighthouse — playground (see `docs/LIGHTHOUSE_2026-11.md`)

- Playground home: desktop **100 / 100 / 100 / 100** (was 95 perf); mobile perf 68 → 88–96 (TBT 1 900 → 210–470 ms, LCP 2.1 → 1.5 s, SI 4.3 → 1.6 s), A11y / BP / SEO 100. Deep-linked pages 85–91 → 94–98, all A11y 100
- `index.html` ships the shell + home only (490 → 70 kB); other pages go to `assets/doc-pages-<hash>.json`, stamped after first paint in short tasks; catalog grid prerendered at build; app requested after the static LCP; deep links show the loading veil (no flash of home, CLS 1.3 → 0); holo-effects CSS loads with its page
- Accessibility (library): host `aria-label` / `aria-expanded` / `aria-haspopup` / `aria-controls` now reach the inner `<button>` of `k3-button`, `k3-fab`, `k3-icon-button` (unnamed icon buttons); `k3-slider` names its handles from the host `aria-label`; `k3-fab-dial` / `k3-fab-rail` triggers named; `k3-text-field` inner control named by its label; `k3-select` items are `option`s; `k3-list` role + name on its item container, selection indicator `inert`; `k3-mood-calendar` grid rows / cells, years `group`; `k3-alert` status container is a `div`; `k3-text-bounce` readable text without `aria-label` on `<p>`; `k3-quote` `job-title` attribute (`role` kept); carousel label text-shadow
- Performance (library): `k3-button-group` no forced layout on first render; `k3-fab-menu` no style read while closed; `k3-scroll-to-top` one scroll read per frame; nav rail / bar selection without forced `offsetWidth`; `k3-loading-indicator` starts its cycle only once visible; `K3UI.init()` slices the cold colour-scheme computation (`theme.prepare()`, scheme cache) and yields between steps — `yieldToMain()` (scheduler.yield / MessageChannel, works with fake timers)
- Tests: 11 unit tests (ARIA forwarding, roles, names, fake-timer init) and e2e `playground-load.spec.ts` (deep link veil, CLS, stamped pages). `tests/unit/alert.test.ts` queries `.base` instead of `aside.base` (internal element changed)

### Fixed — audit 2026-11 (see `docs/AUDIT_2026-11.md`)

- **Dialog / modal sheet keyboard access**: focus now moves into the panel on open, Tab / Shift+Tab cycle through shadow *and* slotted controls, Escape returns focus to the trigger. `FocusTrap` walks the composed tree (it only saw the shadow panel, so Tab left the modal). Closed panels are `inert` (their controls were reachable with Tab) and the panel is named by its headline (`aria-labelledby`)
- **Escape closes one layer at a time**: modal dialogs / sheets share an overlay stack — only the top-most closes; an Escape consumed by an inner menu, select or visible tooltip (`preventDefault()`) no longer also closes the dialog
- **XSS**: `k3-tabs` `icons` / `customIcons` SVG markup was rendered with `unsafeHTML`; it now goes through the new `sanitizeSVG()`
- `K3UI.init()` deep-merges successive calls (a later `theme: { mode }` kept no seed), no longer resets a theme set with `K3UI.theme.apply()`, and runs concurrent calls one after the other (auto-bootstrap + app call)
- `K3UI.init()` leaked one document-wide `MutationObserver` per call (icon ligature guard) — now one per root
- `theme.apply({ target })` (e.g. `<k3-theme global="false">`) stored the local target as the default of every later global call, and replaced the document's OS / clock listeners; targets now keep their own state (`theme.release(target)`)
- `k3-text-field` / `k3-textarea`: `required`, `pattern`, `type`, `minlength`… now reach the form (`ElementInternals.setValidity`): native submit blocking, `:invalid`, `form.checkValidity()`; `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `validity`, `validationMessage`, `form`, form reset / disabled fieldset / state restore. `k3-select` `required` reports `valueMissing`
- `k3-loading-indicator` re-rendered on every animation frame forever (background spin in JS) — the spin is a compositor CSS animation; spin and morph cycle pause off-screen and in hidden tabs (no `k3-morph-*` events there)
- `k3-progress` indeterminate canvas loop kept painting off-screen — paused until visible
- Audio player: the on-demand Material Color Utilities import pulled the whole package namespace into `k3ui.js` (−20 kB raw)
- `k3-heart-burst` particles built with `innerHTML` (Trusted Types sink) — DOM API now
- `syntax.resolve('constructor' | '__proto__')` returned Object internals; `i18n.t()` the same for prototype keys
- `registry.registerWhen(el)` skipped `el` itself when it is the lazy k3 element
- `?k3ui-debug=<unknown>` silenced the logger instead of using `info`
- Public property types: `k3-codeblock` `collapsedHeight`, `k3-qr-code` `color` / `background`, `k3-heart-burst` `count` were typed as their default literal (`150`, `"#000000"`…), rejecting any other value in TypeScript — also the cause of the failing `npm run lint`

### Added — audit 2026-11

- `K3UI.init()` options `direction`, `theme.contrast: 'auto'` (OS `prefers-contrast`, live), `motion.reduce` (`system` · `always`), `interaction.ripple`, `overlays.scrollLock` (opt-in); unknown keys / invalid values warn and are ignored; `__proto__` & co. never merged. `getInitOptions()`
- `locale` accepts BCP 47 tags (`fr-FR` → `fr`); `normalizeLocale()`
- `k3-tabs` WAI-ARIA keyboard pattern: roving tabindex, ←/→ (mirrored in RTL), Home / End
- `sanitizeSVG(markup, { allowIds })` — allowlist SVG icon sanitizer (shapes + presentation attributes; no handlers, `style`, `href`, `use`, `image`, `foreignObject`, animation; ids only on request)
- Core: `overlayStack`, `tabbableElements()`, shared on-screen signal (`src/core/visibility.ts`, one `IntersectionObserver` for all subscribers)
- Tests: 37 unit tests (focus trap, overlay stack, SVG sanitizer, init config, theme targets, tabs, forms, robustness) and Playwright specs for dialog / sheet keyboard & ARIA, nested Escape, forms and performance budgets. `PW_CHROMIUM_PATH` / `K3UI_E2E_ALL_BROWSERS` in `playwright.config.ts`; CI runs e2e (Chromium, + informative Firefox / WebKit job)

### Changed

- `k3-chart` — engine helpers renamed `ensureChartEngine()` / `ChartEngine` (aliases `ensureChartJsRegistered` / `ChartJs` kept); docs and playground present the charts as k3ui charts only; without a `height` attribute the frame follows `--k3-chart-height` (default 280px)
- `HoloCardEffect` lists the add-on foil names (autocomplete); the playground-only `cosmos` / `radiant` / `ice` approximations are replaced by the add-on
- `k3-codeblock` rewritten without `k3-list` / line numbers: dark panel (`#24292e`, 16px radius), `k3-tabs` title + copy/download icon buttons (theme colours); default `theme="dark"` (`okaidia` alias, `material` for M3 adaptive); collapse UI removed
- Syntax highlighting — Prism removed; lightweight built-in tokenizer in `src/syntax` (all languages in `k3ui.js`). `k3ui/syntax` remains an empty stub for `syntax.use()` compat. `prismjs` / `vendor:prism` dropped

### Added

- `k3ui/holo-effects.css` — optional add-on with 13 foils for `k3-holo-card` (`holo`, `reverse`, `cosmos`, `rainbow`, `rainbow-alt`, `secret`, `v`, `vmax`, `vstar`, `full-art`, `shiny`, `radiant`, `full-art-wave`), adapted from pokemon-cards-css and pixel-identical to it; painted through `::part(card|shine|glare)` with the `--k3-holo-*` variables, card layout via `--k3-holo-art-window`, `--k3-holo-reverse-clip`, `--k3-holo-art-clip`, `--k3-holo-texture`. **GPL-3.0**: source in `addons/holo-effects/`, built to `dist/holo-effects/` (CSS, images, license) by `npm run build:holo-effects`, never part of `k3ui.js` / `k3ui.css`; package license field is now `MIT AND GPL-3.0-only`
- Playground *Card holographic*: the model select lists every foil (gold card for `secret`); *Card scratch*: live scratched percentage next to the reset button
- `k3-holo-card` — holographic trading card: 3D tilt toward the pointer on a damped spring (mouse, touch, device tilt via `enableMotion()`), built-in `prism` foil (rainbow bands, grain, sparkles, glare — textures generated in SVG, no image), `max-rotate`, `reset-delay`, `motion-range`; `::part(card|shine|glare)` and `--k3-holo-*` variables so other foils can be painted from outside
- `k3-scratch-card` — scratch-off layer over any content: `silver` / `gold` covers drawn in canvas (metal bands, grain, engraved localized label) or an image, four erase styles reproducing scratchcard-js (`line`, `circle`, `spray`, `brush`), `reveal-at`, `reveal-duration`, `revealed`, `reveal()` / `reset()` / `percent`, `k3-scratch` / `k3-reveal` / `k3-error`; sharp on high-density screens, keeps the scratches on resize, finger scratching without scrolling, content hidden from assistive tech until revealed and a “Reveal all” button on keyboard focus
- `k3-lenticular-card` — lenticular image: each child is a view; tilting the card (pointer, finger, arrow keys, device tilt) switches views, interleaved in stripes under ridged plastic mid-switch; `axis`, `rest-frame`, `transition`, `max-rotate`, `keyboard`, `show()`, `k3-change`, announced to screen readers
- Playground pages *Card holographic*, *Card lenticular*, *Card scratch* (Containment → Cards submenu); `data-i18n-alt` translates image `alt` text
- `k3-marquee`: text version styling (`text-size`, `text-font`, `text-weight`), sanitized `html` content (`html` property, `{ html: true }` for `addContent` / `replaceContent`, `k3-sanitize` event), `drag` (grab to move with mouse, pen or touch — links are not followed after a drag), `pause-on-scroll`, `k3-loop` event, templates (`variant`: plain · tonal · filled · outlined) and a fixed `label` slot
- `sanitizeHTML()` / `sanitizeHTMLDetailed()` — allowlist HTML sanitizer for untrusted strings: inert parsing, DOM rebuilt node by node (no `innerHTML`, no mutation XSS, Trusted Types friendly), dangerous elements dropped with their content, no event handlers / `style` / `id` / `name`, URL scheme checks, forced `noopener noreferrer`, custom elements never instantiated, size / node / depth limits
- `k3-marquee` `pause-at-items` + `item-pause` — dwell when each item’s start reaches the near edge, then scroll to the next; `k3-item-pause` event; demo #6
- `K3UI.init({ theme: { specVersion } })`; playground settings: Material color spec select (2025 / 2021) applied live, persisted and replayed before first paint
- `k3-halftone` **print mode** — real screen-print halftone of an image (`<img>` / `<canvas>` / `<video>` / `src`): ink separation with grey-component replacement, one rotated screen per ink, tone-accurate dots (area-true lookup table), plates overprinted on paper; presets `poster` · `cmyk` · `riso` · `mono`, custom `inks`, `shape` (circle · ellipse · square · line), `contrast`, `black`, `dot-gain`, `angle`, `misregistration`, `paper`, `grain`, `roughness`, `ink-opacity`, `toBlob()` / `download()`, `k3-render`; animated register drift without re-rendering. `renderHalftone()` engine exported
- `specVersion` theme option (`'2025'` default · `'2021'`), `<k3-theme spec-version>`, `DEFAULT_COLOR_SPEC`, `AUTO_LIGHT_START_H` / `AUTO_LIGHT_END_H`
- `k3-qr-code` — styled QR: zero-dependency encoder (ISO/IEC 18004, v1–40, ECC L–H), qr.io patterns / markers / centres, gradient, logo, CTA frames; PNG / SVG / JPEG / WebP export
- `buildQrPayload()` / `validateQrPayload()` helpers
- `i18n.extend()` — merge app/demo locale dictionaries into the runtime catalogs
- `src/registry/deps.ts` — registering a component also defines the elements it renders
- Every component module self-registers its tag on import (guarded)
- `resolveIdRef()` — `for="…"` targets resolve inside shadow roots (date / time pickers, slider)
- `--k3-text-field-max-width`; CI workflow and `npm run check`
- `themeCssVars()` — pure scheme → CSS custom properties (prerender / SSR); same values `themeApi.apply()` writes
- `k3-lazy` — lazy region: trigger (`visible` · `idle` · `interaction` · `eager` · `manual`), registers the k3 elements it contains, optional `loader`, `k3-skeleton` around the real content (no layout shift) or `k3-loading-indicator` after 150 ms (kept 300 ms), custom `fallback` / `error` slots, Retry, `aria-busy`, `k3-load-start` / `k3-load-end`
- Lazy utilities (no UI): `whenTriggered()`, `pendingCustomElements()`, `registry.registerWhen()`; lifecycle phases `load-start` / `load-end`

### Changed

- `k3-marquee` rewritten on the MarqueeJS model (Vincent Loy, MIT): time-based scrolling in px/s (`requestAnimationFrame`, same speed at any refresh rate), `direction` up / down, `start="edge"` (enters from the far edge — the screen edge, not the content width) or `filled`, `clone-count`, `separator`, `pause-on-focus` (default on), `paused`, MarqueeJS methods (`start`, `pause`, `resume`, `toggle`, `restart`, `addContent`, `replaceContent`, `getContentList`, `recalculate`), `k3-pause` / `k3-play` events, automatic pause off-screen and in hidden tabs. Previous attributes and `play()` / `stop()` / `durationFromSpeed()` keep working; copies are real DOM clones (no HTML string) refreshed when the content changes; the host takes the full width so a classic pass crosses the whole space
- Bundle budget 500 → 600 kB gzip: k3ui.js now carries the chart engine (≈ 70 kB); syntax is a small custom highlighter (Prism removed)
- `k3-codeblock` tokens keep `.token.*` class names; the rendered `<code>` keeps the author's language class next to the canonical one (`language-html language-markup`)
- `k3-halftone`: any non-image content keeps the CSS dot overlay (previous behaviour, same attributes); `mode="overlay"` forces it for images
- Material Color Utilities 0.2.7 → 0.4.0 with the **2025 color spec** by default: the Expressive variant keeps the seed hue on primary (the 2021 spec rotated it by +240°, so a purple seed gave a teal UI). Tonal spot / vibrant / neutral also follow the 2025 tones; `specVersion: '2021'` keeps the previous colours
- Replaced `qr-code-styling`-based QR with in-house encoder + SVG renderer
- QR generator wizard moved out of the published package to `apps/qr-generator` (`npm run dev:qr`)

### Fixed

- Playground navigation — the *Charts* submenu lists its pages again (`charts-bar` / `charts-line` / `charts-other` were missing from the catalog, so Graphiques opened an empty flyout)
- `k3-chart` — no more jump from 0 to the chart height when the element upgrades after the first paint: k3ui.css reserves the frame (`--k3-chart-height`, or the `height` attribute where CSS can read it)
- `k3-marquee` in RTL pages: the continuous loop showed gaps and the edge start was off-screen (the track inherited the page direction). The strip geometry is now physical in both directions, each copy keeps the page reading direction, and the layout is re-measured when `dir` changes; text set with `text-size` keeps a proportional line height (bigger text was clipped)
- Playground: colours flipped at load / refresh for customised themes — `<k3-theme>` re-applied its static attributes over the saved theme; it is now synced before it upgrades, and returning visitors replay their cached theme before first paint
- `K3UI.keyboard` / `K3UI.mouse` were typed on the global but missing at runtime
- `k3-sheet` drag-to-dismiss threw a ReferenceError (`isRtl` undefined)
- `k3-card-set` keyboard navigation never moved focus (`nav.index` → `itemIndex`)
- Outlined fields (`text-field`, `select`, `textarea`): the notch stayed open on empty fields
- `k3-select` showed Lit part markers in option labels; `k3-codeblock` glyphs rendered as ligature text
- Accessible names: `k3-switch` (slotted label or host `aria-label`), `k3-fab-menu` trigger, `k3-nav-item` (WCAG 2.5.3 label in name)
- TypeScript errors (`npm run lint` passes), 2 wrong test fixtures, dead code
- `npm run build` failed outside the author's machine (`D:/K3ui` hard-coded in scripts)
- Redundant render cycles in `text-field`, `scroll-picker`, `toolbar`, `button-segmented`; external `selectedIndices` writes now apply
- Missing / hard-coded English strings now localized (FR / EN): autocomplete, scroll-to-top, codeblock, countdown, slider, wheel-picker, button-grid, counter, breadcrumb, segmented, fab-menu

### Changed (playground / site)

- Lighthouse (mobile): 98 performance · 100 accessibility · 100 best practices · 100 SEO
- Self-hosted Material Symbols subset (`playground/icons.json` → `scripts/subset-icons.py`); no Google request on page load
- Static page paints first: default locale prerendered at build, app booted after first paint, no whole-app fade, reserved shell sizes (CLS 0), lazy images, loading veil hidden at boot
- Catalog warm-up on first interaction (idle, never with Save-Data) instead of every page view; Material Symbols variable fonts load only on their pages
- Vercel: immutable cache for hashed assets, security headers
- Default theme prerendered at build (`playground/theme-defaults.ts`): no purple → teal colour flash when the app boots
- API tables and Usage snippets load with their page (own chunks); Usage blocks no longer pre-mounted for every page at boot
- Icon glyphs of not-yet-upgraded elements stay out of layout (icon font leaves the critical window); bottom nav bar placeholder matches the final bar
- Dialog, settings switches and page footer nav register after first paint
- Build-time HTML compaction (comments, indentation; `pre` / `code` / `script` / `style` untouched — rendered text identical): 541 → 429 KB
- Code-sample and package-manager toggles follow the WAI-ARIA tabs pattern (roles, `aria-selected`, roving tabindex, arrow keys) — accessibility 100 on component pages
- New docs page *Lazy loading* (`k3-lazy`: skeleton, indicator, error + Retry, Replay)

## [0.1.0] — 2026-10-31

Premier jalon pre-1.0 après le greenfield `0.0.1`. API encore évolutive (pas de promesse de stabilité 1.x).

### Added

- `k3-qr-code` — patterns body / eye frame / eye ball, rendu neighbor-aware, couleurs MD2 500, ECC L–H, générateur playground
- `k3-carousel` (+ items / keylines), `k3-signature`, `k3-rating`, `k3-alert`, `k3-quote`, `k3-button-card`
- Audio player (card / compact / toolbar / sticky), waveform PCM, volume toolbar, hotkeys média
- Confetti presets + sound FX, haptic selection (switch, dialog, menu, slider ticks, snackbar)
- Core helpers : keyboard, mouse, media-hotkeys ; FAB visibility
- Playground : Material Symbols catalog, sponsors, demos & i18n FR/EN élargis

### Changed

- Tooltip top-layer (escape overflow), edge scrollbar, sheet chrome shift
- Progress / scroll-to-top / fab-menu polish ; button-group & slider refinements
- Version badge playground lit `VERSION` (`src/version.ts`)

## [0.0.1] — 2026-10-17

### Added

- Greenfield K3ui v2: Lit custom elements, SCSS tokens, Tailwind v4 purge
- Centralized `K3UI.init()` + component registry
- Core: lifecycle events, focus trap, state layers, form-associated helpers
- i18n FR/EN, debug logger, dynamic theme (Material Color Utilities)
- Full component catalog (actions, inputs, feedback, containment, navigation, pickers, theme)
- Dist artefacts: `k3ui.js`, `k3ui.css`, `tokens.json`, typings
- Vitest unit tests, Playwright smoke, bundle budget script
