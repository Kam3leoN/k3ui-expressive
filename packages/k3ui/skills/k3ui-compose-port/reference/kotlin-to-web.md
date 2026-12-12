# Compose (Kotlin) → K3ui (web) mapping

Port the **meaning**, not the syntax. Every row ends in web vocabulary.

## Units and literals

| Compose | K3ui | Note |
| --- | --- | --- |
| `40.0.dp` | `2.5rem` in CSS, `40` (px) in TS (`sizePx`) | 1dp = 1 CSS px; rem keeps user font scaling |
| `14.sp` | `0.875rem` | sp follows font scale → always rem |
| `0.25.sp` letter spacing | `0.015625rem` | K3ui tracking tokens are rem |
| `0.38f` opacity | `0.38` | |
| `300.0` duration (MotionTokens) | `300ms` / `--k3-sys-motion-duration-*` | |
| `CubicBezierEasing(0.2f, 0f, 0f, 1f)` | `cubic-bezier(0.2, 0, 0, 1)` / `--k3-sys-motion-easing-*` | |
| `spring(dampingRatio, stiffness)` | `--k3-sys-motion-spring-*-{easing,duration}` (CSS `linear()`), `springLinearEasing()` / `SpringAnimatable` (`motion/spring-physics.ts`) | Use `SpringAnimatable` when an interruption must keep velocity |
| `Color(0xAARRGGBB)` | `#rrggbbaa` | Only for fixed colors (scrim); roles otherwise |
| `RoundedCornerShape(8.dp)` / `CornerSize(8.dp)` | `border-radius: 0.5rem` | `CornerSize(50)` → `50%` |

## Token references

| Compose | K3ui custom property |
| --- | --- |
| `ColorSchemeKeyTokens.SurfaceContainerLow` | `var(--k3-sys-color-surface-container-low)` |
| `ShapeKeyTokens.CornerExtraLarge` | `var(--k3-sys-shape-corner-extra-large)` |
| `TypographyKeyTokens.LabelLarge` | `--k3-sys-typescale-label-large-{size,line-height,weight,tracking}` |
| `MeasurementTokens.Space200` | `var(--k3-sys-spacing-space200)` (space100 = 8dp) |
| `ElevationTokens.Level1` | `var(--k3-sys-elevation-level1)` (a box-shadow; Compose holds the dp) |
| `StateLayerTokens.HoverOpacity` | `var(--k3-sys-state-hover-opacity)` (0.08; focus 0.10, pressed 0.10, dragged 0.16) |
| `MotionSchemeKeyTokens.DefaultSpatial` | `--k3-sys-motion-spring-default-spatial-{easing,duration}` |
| `TypefaceTokens.Plain` | `var(--k3-ref-typeface-plain)` |
| `PaletteTokens.Primary40`, `ColorLightTokens.*` | none — K3ui builds schemes with MCU (`theme/apply.ts`); keep the role |

`npm run tokens:compose` applies this table and flags references K3ui lacks.

## Runtime (composition → custom element)

| Compose | K3ui |
| --- | --- |
| `@Composable fun Slider(...)` | `class K3Slider extends K3Element` + `render()` |
| parameters (`enabled`, `checked`, `value`) | `@property()` reflected attributes, typed with unions |
| `onCheckedChange: (Boolean) -> Unit` | `this.dispatchEvent(new CustomEvent('k3-change', { detail, bubbles: true, composed: true }))` |
| `remember { … }` | private field / `#field` |
| `mutableStateOf(x)` | `@state()` (internal) or `@property()` (public) |
| `derivedStateOf { … }` | getter or `willUpdate(changed)` |
| `LaunchedEffect(key) { … }` | `updated(changed)` when `changed.has('key')` |
| `DisposableEffect` | `connectedCallback` / `disconnectedCallback` + `AbortController` for listeners |
| `rememberCoroutineScope().launch { animate… }` | Web Animations API / `SpringAnimatable`, cancelled on disconnect |
| `snapshotFlow`, `onSizeChanged`, `onGloballyPositioned` | `ResizeObserver`, `IntersectionObserver`, `core/shared-resize-observer.ts` |
| `CompositionLocal` (`LocalContentColor`, `LocalTextStyle`) | inherited CSS custom properties (`--k3-x-color`) |
| `XxxDefaults.colors(...)` class | CSS custom properties on the host (`--k3-x-container-color`) + `::part` |

## Layout

| Compose | K3ui |
| --- | --- |
| `Row` / `Column` / `Box` | flex / grid / positioned boxes |
| `Arrangement.spacedBy(8.dp)` | `gap: var(--k3-sys-spacing-space100)` |
| `Modifier.padding / size / heightIn` | CSS on the part; the component exposes custom properties, never a modifier bag |
| custom `Layout { measurables, constraints -> }` | CSS first; measured math in the state layer fed by `ResizeObserver` (px in, px out) |
| `LocalLayoutDirection` | `dir` / `:dir()` / logical properties; physical rects only for measured geometry |
| `WindowInsets` (`systemBarsForVisualComponents`, horizontal + top) | `env(safe-area-inset-*)` with `viewport-fit=cover` |
| `minimumInteractiveComponentSize()` (48dp) | `--k3-sys-spacing-minimum-interactive-size` + a hit-area pseudo-element; visual size unchanged |
| window size classes | container / media queries: compact < 600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large ≥ 1600 |

## Interaction and gestures

| Compose | K3ui |
| --- | --- |
| `MutableInteractionSource` + `PressInteraction` | `pointerdown` / `pointerup` / `pointercancel` + keyboard Space / Enter; ripple `k3-ripple` |
| `HoverInteraction` | `pointerenter` / `pointerleave` with `pointerType !== 'touch'`, CSS `@media (hover: hover)` |
| `FocusInteraction` (keyboard mode) | `:focus-visible` + `focusRingStyles` (`core/focus-ring.ts`) |
| `indication` / state layer | host `::before` with `--k3-sys-state-*-opacity` (`core/state-layer.ts`) |
| `anchoredDraggable(positionalThreshold, velocityThreshold)` | `core/drag.ts` (`resolveSheetAnchorSnap`, `shouldDismissDrag`); sheet: 56dp positional, 125dp/s velocity; drawer: 0.5 of its width |
| `draggable` / `pointerInput { detectDragGestures }` | Pointer Events + `setPointerCapture` + `touch-action`; `core/gestures/*` |
| `VelocityTracker` | own estimate over the last ~100 ms of pointer samples |
| `NestedScrollConnection` (app bar, sheet) | scroll events + `scrollend`; settle after release (see `motion/app-bar-scroll.ts`) |
| `HapticFeedback` | `core/haptic.ts` (Android browsers only, never required) |

## Semantics → ARIA

| Compose semantics | ARIA / HTML |
| --- | --- |
| `Role.Button` | native `<button>` (or `role="button"` + Space / Enter) |
| `Role.Checkbox` + `toggleableState` | `role="checkbox"` + `aria-checked="true / false / mixed"` |
| `Role.Switch` | `role="switch"` + `aria-checked` |
| `Role.RadioButton` + `selectableGroup()` | `role="radio"` inside `role="radiogroup"`, roving tabindex, arrows |
| `Role.Tab` + `selected` + `selectableGroup()` | `role="tab"` + `aria-selected` + `aria-controls`, in `role="tablist"`; panels `role="tabpanel"` |
| `Role.DropdownList` | APG combobox (`role="combobox"` + `aria-expanded` + `role="listbox"`) |
| `Role.Image` + `contentDescription` | `role="img"` + `aria-label`; decorative → `aria-hidden="true"` |
| `contentDescription` on an action | accessible name (`aria-label` / visible label) |
| `stateDescription` | `aria-valuetext` or visually hidden text |
| `paneTitle` | `aria-label` / `aria-labelledby` on the dialog or region |
| `liveRegion = Polite / Assertive` | `aria-live="polite / assertive"` |
| `progressBarRangeInfo` | `role="progressbar"` / `slider` + `aria-valuemin / max / now` |
| `setProgress` action | APG slider keys (arrows, Page Up / Down, Home / End) |
| `expand()` / `collapse()` | `aria-expanded` on the trigger + the toggle behaviour |
| `dismiss()` | Escape, close button, light dismiss |
| `heading()` | `role="heading"` + `aria-level` / `h1`–`h6` |
| `error(...)` | `aria-invalid="true"` + `aria-describedby` to the message |
| `disabled()` | `disabled`, or `aria-disabled` when it must stay focusable (`core/disabled-interactive.ts`) |
| `traversalIndex` / `isTraversalGroup` | DOM order; never `tabindex > 0` |
| `customActions` | visible buttons or a menu — ARIA has no equivalent |

## Platform-split pieces (`expect` in commonMain, Android `actual`)

| Compose | K3ui |
| --- | --- |
| `Popup` / `DropdownMenu` (AndroidMenu) | Popover API (`popover="manual"`) + `core/anchored-position.ts`, `menu-fit.ts`; geometry from `internal/MenuPosition.kt` |
| `Dialog` / `BasicAlertDialog` | top layer dialog + `core/focus-trap.ts`, `core/overlay-stack.ts` |
| `ModalBottomSheet` window | top layer sheet + scrim; drag via `core/drag.ts` |
| `BackHandler` | Escape / `CloseWatcher` where supported / light dismiss |
| `Strings` (Android resources) | `src/i18n/locales/*.json` |
| dynamic color (`DynamicTonalPalette`) | MCU seed schemes (`theme/apply.ts`) |
| accessibility-service state (touch exploration) | no web signal — build patterns that work for everyone |
| precision pointer sizing (flag, off by default) | keep default density; `@media (pointer: fine)` only if the spec asks |
