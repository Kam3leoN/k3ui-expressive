# Compose-port matrix

Living tracker for Material 3 Expressive Compose-port strict layers.

| Field | Value |
| --- | --- |
| androidx pin | `a5e8974a91cf` (sparse `compose/material3/material3/src`) |
| Path | `D:\\androidx` |
| Updated | 2026-12-15 |

Legend: **tokens** / **state** = Compose layers; **Lit** = element present; **a11y** / **i18n** / **tests** filled per lot. Scope `m3-port` = full Compose-port; `hygiene` = a11y/i18n/sec only (K3 extension / non-Compose).

Regenerate scaffold: `node scripts/gen-compose-matrix.mjs` (overwrites — merge notes first).

| Tag | Scope | tokens | state | Lit | a11y | i18n | tests | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `k3-button` | m3-port | yes | yes | yes | btn | — | state | Vague B1 |
| `k3-ripple` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-icon` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-icon-button` | m3-port | yes | yes | yes | btn | — | state | Vague B1 |
| `k3-fab` | m3-port | yes | yes | yes | btn | fab.* | state | Vague B1 |
| `k3-extended-fab` | m3-port | yes | yes | yes | btn | fab.* | state | Vague B1 |
| `k3-button-group` | m3-port | yes | yes | yes | group | — | state | Vague B1 |
| `k3-split-button` | m3-port | yes | yes | yes | btn+menu | — | state | Vague B1 |
| `k3-button-menu` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-fab-menu` | m3-port | yes | yes | yes | menu | fabMenu.* | state | Vague B1 |
| `k3-fab-menu-item` | m3-port | yes | yes | yes | menuitem | — | state | Vague B1 (tokens via fab-menu) |
| `k3-fab-dial` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-fab-dial-item` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-fab-rail` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-fab-rail-item` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-shape-chip` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-button-pill` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-button-smart` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-button-pad` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-button-grid` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-button-segmented` | m3-port | yes | yes | yes | radiogroup | segmented.* | state | Vague B1 |
| `k3-text-field` | m3-port | yes | yes | yes | textbox | textfield.* | state | Vague B2 |
| `k3-textarea` | alias of `k3-text-field multiline` | yes | yes | yes | textbox | — | — | Vague B2 |
| `k3-field-group` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-field-row` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-form-field` | compatibility wrapper — prefer `k3-text-field` label/supporting/error | n/a | n/a | yes | — | — | — | |
| `k3-pin-field` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-date-field` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-checkbox` | m3-port | yes | yes | yes | checkbox | checkbox.* | state | Vague B2 |
| `k3-switch` | m3-port | yes | yes | yes | switch | switch.* | state | Vague B2 |
| `k3-radio` | m3-port | yes | yes | yes | radio | — | state | Vague B2 |
| `k3-chip` | m3-port | yes | yes | yes | btn | chip.* | state | Vague B2 |
| `k3-chip-set` | m3-port | yes | yes | yes | group | — | state | Vague B2 |
| `k3-counter` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-slider` | m3-port | yes | yes | yes | slider | slider.* | state | Vague B2 |
| `k3-select` | m3-port | yes | yes | yes | combobox | select.* | state | Vague B2 (MenuTokens) |
| `k3-autocomplete` | m3-port | yes | yes | yes | combobox | autocomplete.* | state | Vague B6 (ExposedDropdownMenu / MenuTokens) |
| `k3-search` | m3-port | yes | yes | yes | search | search.* | state | Vague B2 |
| `k3-search-view` | m3-port | yes | yes | yes | search | searchView.* | state | Vague B2 |
| `k3-progress` | m3-port | yes | yes | yes | progressbar | progress.* | state | Vague B5 |
| `k3-loading-indicator` | m3-port | yes | yes | yes | status | loading.* | state | Vague B5 |
| `k3-skeleton` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-lazy` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-snackbar` | m3-port | yes | yes | yes | status | snackbar.* | state | Vague B5 |
| `k3-toast` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-alert` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-banner` | m3-port | n/a | yes | yes | region | banner.* | state | Vague B5 (no Compose BannerTokens) |
| `k3-tooltip` | m3-port | yes | yes | yes | tooltip | tooltip | state | Vague B5 |
| `k3-badge` | m3-port | yes | yes | yes | status | — | state | Vague B5 |
| `k3-status` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-headline` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-kbd` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-divider` | m3-port | yes | yes | yes | separator | — | state | Vague B4 |
| `k3-dialog` | m3-port | yes | yes | yes | dialog | dialog.* | state | Vague B4 |
| `k3-card` | m3-port | yes | yes | yes | region | — | state | Vague B4 |
| `k3-card-set` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-menu` | m3-port | yes | yes | yes | menu | menu.* | state | Vague B4 |
| `k3-menu-item` | m3-port | yes | yes | yes | menuitem | — | state | Vague B4 (tokens via menu) |
| `k3-menu-group` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-list` | m3-port | yes | yes | yes | list | — | state | Vague B4 |
| `k3-list-item` | m3-port | yes | yes | yes | listitem | — | state | Vague B4 (tokens via list) |
| `k3-expansion-panel` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-accordion` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-tree` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-tree-item` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-command-palette` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-sheet` | m3-port | yes | yes | yes | dialog | sheet.* | state | Vague B4 |
| `k3-bottom-sheet` | m3-port | yes | yes | yes | dialog | sheet.* | state | Vague B4 (via sheet) |
| `k3-side-sheet` | m3-port | yes | yes | yes | dialog | sheet.* | state | Vague B4 (via sheet) |
| `k3-bubble` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-quote` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-codeblock` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-carousel` | m3-port | n/a | yes | yes | region | carousel.* | state | Vague B4 (no Compose token object) |
| `k3-carousel-item` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-coverflow` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-coverflow-item` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-table` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-timetable` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-avatar` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-avatar-group` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-avatar-group-count` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-split-pane` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-content-pane` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-top-app-bar` | m3-port | yes | yes | yes | banner | — | state | Vague B3 |
| `k3-footer-bar` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-bottom-app-bar` | m3-port | yes | yes | yes | banner | — | state | Vague B3 (deprecated alias) |
| `k3-nav-item` | m3-port | yes | yes | yes | tab | — | state | Vague B3 |
| `k3-nav-bar` | m3-port | yes | yes | yes | tablist | — | state | Vague B3 |
| `k3-nav-rail` | m3-port | yes | yes | yes | tablist | — | state | Vague B3 |
| `k3-nav-drawer` | m3-port | yes | yes | yes | dialog | drawer.* | state | Vague B3 (deprecated sheet alias) |
| `k3-navigation-drawer-item` | m3-port | yes | yes | yes | btn | — | state | Vague B3 |
| `k3-navigation-drawer` | m3-port | yes | yes | yes | navigation | drawer.* | state | Vague B3 |
| `k3-nav-menu` | m3-port | yes | yes | yes | tree | — | state | Vague B6 (NavigationDrawerTokens) |
| `k3-nav-menu-item` | m3-port | yes | yes | yes | treeitem | — | state | Vague B6 (tokens via nav-menu) |
| `k3-drawer-layout` | m3-port | n/a | yes | yes | region | — | state | Vague B3 (no Compose token object) |
| `k3-tabs` | m3-port | yes | yes | yes | tablist | tabs.* | state | Vague B3 |
| `k3-stepper` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-step` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-step-panel` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-stepper-next` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-stepper-previous` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-stepper-reset` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-toolbar` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-doc-nav` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-breadcrumb` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-toc` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-index-list` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-scroll-to-top` | hygiene | n/a | n/a | yes | — | — | — | |
| `k3-calendar` | m3-port | yes | yes | yes | grid | datepicker.* | state | Vague B5 (DatePickerModalTokens) |
| `k3-date-picker` | m3-port | yes | yes | yes | dialog | datepicker.* | state | Vague B5 |
| `k3-date-picker-toggle` | m3-port | n/a | yes | yes | btn | datepicker.* | state | Vague B5 (tokens via date-picker) |
| `k3-time-picker` | m3-port | yes | yes | yes | dialog | timepicker.* | state | Vague B5 |
| `k3-time-picker-dial` | m3-port | yes | yes | yes | dial | timepicker.* | state | Vague B5 (tokens via time-picker) |
| `k3-time-picker-scroll` | m3-port | yes | yes | yes | listbox | timepicker.* | state | Vague B5 (reinforced) |
| `k3-scroll-wheel` | m3-port | yes | yes | yes | listbox | — | state | Vague B5 (pin a5e8974a91cf) |
| `k3-time-picker-toggle` | m3-port | n/a | yes | yes | btn | timepicker.* | state | Vague B5 (tokens via time-picker) |
| `k3-theme` | hygiene | n/a | n/a | yes | — | — | — | |

## Baseline (Vague 0 → B6)

| Check | Result |
| --- | --- |
| lint | **pass** 2026-12-15 (B6 closeout: `tsc --noEmit && eslint .`) |
| unit | **pass** 2026-12-15 (~2014 passed / 2 skipped) |
| build+budget | **pass** — `k3ui.js` 544.4 / CSS 23.9 / lazy 43.0 kB gzip (limits 625 / 28 / 45); **not raised** |
| e2e Chromium | **pass** critical set — smoke + overlay-a11y + keyboard-nav (9/9) |

Status: **Compose-port B1–B6 complete** for all `m3-port` tags (tokens+state layers, androidx `a5e8974a91cf`). No remaining `tokens=no` / `state=no` m3-port rows. Remaining matrix work is hygiene / a11y-i18n depth, not missing Compose layers.

## Perf notes (Vague A)

- A1 Shared `observeResize` migration
- A2 Locale bus uniqueness
- A3 Motion CSS variable (no `:host-context` reduce-motion)
- A4 Overlay stack / top-layer
- **A5 Bundle / packaging (done)** — UX catalog (Chart.js, QR, firework audio, …) stays out of `dist/k3ui.js` via `ux-catalog` + `@kam3leon/k3ui/ux`; Confetti / SoundFx helpers removed from the CDN full-entry re-exports; consumer README covers `components: 'auto'`, `/lazy`, `/es/*`, `/components/<tag>`, `/ux`. Budgets not raised.
