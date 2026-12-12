# Platform gaps — touch (Compose on a phone) vs web (mouse, keyboard, touch)

Compose material3 is written for touch first; Foundation adds mouse and
keyboard on Android and desktop. A web component must serve all three input
models in the same page, often on the same device. Walk this list for every
component and record what applies in the PR.

## 1. Hover vs press

- Compose: `HoverInteraction` only exists with a mouse / stylus; on a phone
  there is no hover at all.
- Web: touch browsers emulate `:hover` and keep it after a tap (sticky hover).
- Do: hover state layer (0.08) only under `@media (hover: hover)` or for
  `pointerType !== 'touch'`; press layer (0.10) from `pointerdown` for every
  pointer; never open menus / tooltips on hover alone for touch
  (`core/hover-open.ts`, `canHoverOpen`).

## 2. Press origin and cancel

- Ripple starts at the pointer; keyboard Space / Enter has no point → ripple
  from the center.
- `pointercancel` (a scroll took the gesture) cancels the press: no click, no
  selected state.
- Long-press on touch competes with the context menu and text selection:
  prevent only inside the component, never on the document.

## 3. Focus

- Compose shows focus only in keyboard input mode. Web: `:focus-visible`
  (`focusRingStyles`), never `outline: none` without a replacement.
- Return focus to the trigger when an overlay closes; keep focus inside
  modal surfaces (`core/focus-trap.ts`).

## 4. Keyboard patterns Compose does not have

material3 handles keys in Slider, DatePicker, DateRangePicker, TimePicker,
SearchBar, ExposedDropdownMenu, NavigationDrawer, FloatingActionButtonMenu,
WideNavigationRail, BasicTooltip, ScrollField. Everything else relies on
Foundation focus traversal (Tab only). Implement the APG pattern:

| Component | Pattern |
| --- | --- |
| Tabs | roving tabindex, ←/→ (mirrored in RTL), Home / End, automatic or manual activation |
| Radio group, segmented button (single) | roving tabindex, arrows move and select |
| Chips (filter set), segmented (multi) | Tab between, Space toggles |
| Menu | arrows, Home / End, typeahead (`core/typeahead.ts`), Escape returns focus, Enter / Space activates |
| List, tree | arrows, Home / End, → / ← expand / collapse (RTL mirrored) |
| Dialog, sheet | Escape closes (unless blocking), focus trapped |
| Slider | port Compose's keys (arrows, Page Up / Down, Home / End) |

## 5. Tooltips

- Compose `BasicTooltip`: long-press on touch, hover on mouse.
- Web: hover + focus (with delay) for mouse / keyboard, long-press for touch
  without blocking scroll, Escape dismisses, `aria-describedby` links it,
  top layer so overflow never clips it (rule `tooltip-overflow-escape`).

## 6. Drag and swipe

- Thresholds from Compose: sheet 56dp positional / 125dp/s velocity
  (`SheetDefaults`), drawer 0.5 of its width, swipe-to-dismiss 56dp
  positional (`SwipeToDismissBoxDefaults`) / 125dp/s velocity.
- Web: Pointer Events + `setPointerCapture`, `touch-action` set on the drag
  surface only, own velocity estimate.
- Mouse users need a visible handle; keyboard users need an alternative
  (button, arrow keys) — a drag-only interaction fails WCAG 2.5.7.

## 7. Scroll, fling, overscroll

- `NestedScrollConnection` (app bar collapse, sheets) has no web equivalent:
  listen to scroll, settle after release / `scrollend`, never fight momentum.
- Clamp elastic overscroll (iOS / macOS) before deriving state from
  `scrollTop` (`motion/app-bar-scroll.ts`).

## 8. Density and pointer precision

- Compose can switch to denser paddings when a mouse **and** a keyboard are
  attached (`ComposeMaterial3Flags.isPrecisionPointerComponentSizingEnabled`,
  default `false`). The web has no keyboard signal: keep default sizes; use
  `@media (pointer: fine)` only when the spec defines a dense variant.
- Touch targets: 48px minimum through a hit-area pseudo-element.

## 9. Windows, insets, orientation

- `WindowInsets` → `env(safe-area-inset-*)`; pad horizontal insets in
  landscape; fills stay edge to edge.
- Window size classes drive layout (rail vs bar, modal vs standard sheet):
  compact < 600, medium 600–839, expanded 840–1199, large 1200–1599,
  extra-large ≥ 1600.

## 10. Direction

- `LocalLayoutDirection` → `dir`, logical properties, `:dir()`.
- Arrow keys and swipe directions mirror in RTL.
- Measured geometry in JS uses physical rects: test LTR and RTL.

## 11. Motion

- Compose springs keep velocity when retargeted; CSS transitions restart.
  Use `SpringAnimatable` for interruptible motion, `springLinearEasing()` /
  `--k3-sys-motion-spring-*` for fire-and-forget.
- Standard vs expressive scheme (`data-k3-motion`), `prefers-reduced-motion`
  and `data-k3-reduce-motion` → snap or fade.

## 12. Text and zoom

- sp → rem; test 200% zoom and large default font sizes; let labels wrap or
  truncate the way the spec says (never clip).

## 13. Back and dismiss

- Android back → Escape, close buttons, light dismiss for popovers, history
  only for full-screen flows.

## 14. Platform-only features

- Haptics → optional (`core/haptic.ts`).
- Forced colors / high contrast have no Compose counterpart →
  `@media (forced-colors: active)` (`core/forced-colors-interactive.ts`).
- Dynamic color → MCU seed, not the Android wallpaper.

## PR checklist

- [ ] Hover gated to fine pointers; no sticky hover on touch
- [ ] Press from pointer and keyboard; `pointercancel` handled
- [ ] Visible focus; focus restored / trapped where needed
- [ ] APG keyboard pattern implemented and tested
- [ ] Tooltip / menu: hover + focus + long-press, Escape, top layer
- [ ] Drag: Compose thresholds, handle for mouse, keyboard alternative
- [ ] Scroll-driven state clamps overscroll and settles after release
- [ ] 48px targets; density unchanged unless the spec defines it
- [ ] Insets, window classes, RTL, reduced motion, forced colors, 200% zoom
