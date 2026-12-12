# k3ui — component catalog

Tags live under `packages/k3ui/src/components/{actions,inputs,feedback,containment,navigation,pickers,media,theme}`.
Importing a module defines the custom element; registry deps pull children
(`src/registry/deps.ts`).

## Actions

| Tag | Notes |
| --- | --- |
| `k3-button` | `variant`: filled · tonal · outlined · text · elevated… |
| `k3-icon-button` | Icon-only; uses ripple |
| `k3-button-group` / `k3-button-menu` / `k3-split-button` | Grouped / menu / split |
| `k3-button-grid` / `k3-button-pad` / `k3-button-pill` / `k3-button-smart` / `k3-button-segmented` | Specialized layouts |
| `k3-fab` / `k3-extended-fab` | FAB ladders ≠ xs–xl size scale |
| `k3-fab-menu` / `k3-fab-dial` / `k3-fab-rail` | Speed-dial style menus |
| `k3-shape-chip` | Shape + chip hybrid |

## Inputs

| Tag | Notes |
| --- | --- |
| `k3-text-field` / `k3-textarea` / `k3-select` | Form-associated |
| `k3-autocomplete` / `k3-search` | Search-style fields |
| `k3-checkbox` / `k3-radio` / `k3-switch` | Selection |
| `k3-chip` / `k3-chip-set` | Chips |
| `k3-slider` / `k3-counter` / `k3-pin-field` | Value inputs |
| `k3-field-group` / `k3-field-row` | Field layout |

## Feedback

| Tag | Notes |
| --- | --- |
| `k3-snackbar` / `k3-toast` | Also `K3UI.snackbar.show` / `K3UI.toast` |
| `k3-banner` / `k3-alert` / `k3-badge` / `k3-status` | Inline feedback |
| `k3-progress` / `k3-loading-indicator` / `k3-skeleton` | Progress & placeholders |
| `k3-tooltip` | Must escape overflow (popover / fixed) |
| `k3-lazy` | Skeleton + deferred registration |
| `k3-kbd` / `k3-text-marquee` | Keyboard glyph / marquee |

## Containment

| Tag | Notes |
| --- | --- |
| `k3-card` / `k3-card-set` | Surfaces |
| `k3-dialog` / `k3-sheet` / `k3-bottom-sheet` | Modals / sheets |
| `k3-list` / `k3-list-item` | Lists |
| `k3-accordion` / `k3-expansion-panel` | Expansion |
| `k3-carousel` / `k3-carousel-item` | Carousel |
| `k3-coverflow` / `k3-coverflow-item` | 3D cover flow |
| `k3-avatar` / `k3-avatar-group` | Avatars |
| `k3-menu` / `k3-menu-item` / `k3-menu-group` | Menus |
| `k3-command-palette` | ⌘K-style palette |
| `k3-codeblock` | Docs / syntax |
| `k3-divider` / `k3-bubble` / `k3-halftone` | Misc |
| `k3-table` / `k3-tree` / `k3-tree-item` | Data |

## Navigation

| Tag | Notes |
| --- | --- |
| `k3-top-app-bar` / `k3-bottom-app-bar` / `k3-footer-bar` | Bars |
| `k3-nav-bar` / `k3-nav-rail` / `k3-nav-drawer` / `k3-nav-item` | Destinations |
| `k3-tabs` / `k3-toolbar` | Tabs / toolbar |
| `k3-breadcrumb` / `k3-toc` / `k3-doc-nav` | Wayfinding |
| `k3-pagination` / `k3-pagination-alpha` / `k3-index-list` | Lists & pages |
| `k3-stepper` / `k3-step` | Steps |
| `k3-scroll-to-top` | FAB-like scroll control |

## Pickers

| Tag | Notes |
| --- | --- |
| `k3-date-picker` / `k3-calendar` | Dates |
| `k3-time-picker` / dial / scroll / toggle | Time (`mode="scroll"` = TimeScroll wheels) |
| `k3-scroll-wheel` | Single ScrollField column (shared by time + scroll-picker) |

## Theme / media

| Tag | Notes |
| --- | --- |
| `k3-theme` | Declarative theme host |
| Waveform helpers under `media/` | Used by audio surfaces |

## Common registry deps (auto-pulled)

```
k3-select → text-field, menu, menu-item
k3-dialog → button
k3-date-picker → button, calendar, toggle, icon-button, text-field
k3-fab-menu / dial / rail → fab
k3-lazy → loading-indicator, skeleton
k3-command-palette → dialog, kbd, list-item
k3-audio-player (if present) → slider, buttons, progress
```

Full map: `src/registry/deps.ts`. Sizes: `k3ui/components.json` after build.

## k3ux (not k3ui)

Import separately: confetti, text bounce/scramble, heart burst, holo / scratch /
lenticular cards, charts, sound-fx, qr-code, sparkle-mouse, etc. Optional
`k3ux/holo-effects.css` is GPL-3.0-only.
