---
name: k3ui-compose-port
description: >-
  Build or audit a K3ui web component from the Jetpack Compose Material 3
  sources (androidx compose/material3 .kt files): extract exact tokens,
  state models, geometry and semantics, then rebuild them as a Lit element
  split into tokens / state / rendering, with strict TypeScript (explicit
  unions, JSDoc, zero any), no Kotlin vocabulary in the public web API, and
  explicit touch / mouse / keyboard adaptations. Use when creating a new
  k3-* component, aligning one with Compose or the M3 spec, or reviewing a
  component change.
---

# K3ui ← Compose Material 3 port

Compose is the most precise public implementation of Material 3: generated
tokens, layout math, state holders, motion specs, semantics. This skill turns
those `.kt` files into **web** components — same values and behaviour, web
vocabulary and web input models. Never transliterate Kotlin.

Load with it: `material-design-3-ui` (design review), `k3ui` (library
conventions), the repo rule `complete-tests-required`.

References in this folder:

- [`reference/kotlin-to-web.md`](reference/kotlin-to-web.md) — mapping tables (units, tokens, runtime, layout, gestures, semantics → ARIA, platform-split APIs)
- [`reference/platform-gaps.md`](reference/platform-gaps.md) — touch / mouse / keyboard adaptations, checklist
- [`reference/templates.md`](reference/templates.md) — file skeletons (tokens, state, element, tests)

## 1. Order of truth

| Question | Source | Notes |
| --- | --- | --- |
| What / when / how it adapts | m3.material.io (overview, specs, guidelines, accessibility) | Wins on behaviour and on any value Compose marks outdated |
| How much (sizes, colors, shapes, type, opacity, springs) | Compose `tokens/*.kt` | Generated, `// VERSION:` header, "DO NOT MODIFY BY HAND" |
| How (layout math, state, animation, semantics) | Compose component `.kt` + its `*Defaults` | Read the code, port the logic |
| Keyboard + ARIA patterns | WAI-ARIA APG | material3 does not cover most of them (§5) |
| Delivery | K3ui tokens `--k3-sys-*`, `src/core/*` helpers, `*.specs.ts` tables | Reuse before adding |

When sources disagree: spec > outdated Compose token > Compose default, and
write the decision in the file's provenance header (§4).

## 2. Get the sources (pinned)

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/androidx/androidx.git ../androidx
git -C ../androidx sparse-checkout set compose/material3/material3/src
git -C ../androidx rev-parse --short=12 HEAD   # write it in the provenance header
```

`androidx-main` moves daily and Expressive APIs are
`@ExperimentalMaterial3ExpressiveApi`: always record the commit.

What `compose/material3/material3/src` holds (checked on androidx-main
`c475589af9bd`, 2026-12-11):

- `commonMain/.../material3/tokens/` — 132 generated token objects
  (`FilledButtonTokens`, `SliderTokens`, `StateLayerTokens`,
  `ExpressiveMotionTokens`…). Colors are **roles** (`ColorSchemeKeyTokens.Primary`),
  shapes and type are **keys** (`ShapeKeyTokens.CornerFull`,
  `TypographyKeyTokens.LabelLarge`), sizes are dp, opacities and springs are
  floats. 11 files keep values marked `TODO(b/…): This value is outdated, but
  updating it is a breaking visual change` — check those against the spec.
- `commonMain/.../material3/*.kt` — components and their `*Defaults`
  (shapes, paddings, colors classes, elevation, scroll behaviors), state
  holders (`SheetState` + `SheetValue`, `DrawerState`, `SliderState`,
  `TooltipState`, `TimePickerState`, `WideNavigationRailState`…),
  `MotionScheme.kt` (standard / expressive springs).
- `commonMain/.../material3/internal/` — `MenuPosition.kt`,
  `DraggableAnchors.kt`, `BasicTooltip.kt`, `KeyboardUtil.kt`,
  `AccessibilityUtil.kt`, `Strings.kt` (expect).
- `ComposeMaterial3Flags.kt` — opt-in fixes and behaviours (some spec fixes
  default to `false`, e.g. checkbox / snackbar styling, precision-pointer
  sizing): read them, the default Compose output can lag the spec.
- `androidMain/` — the `actual` side of `expect` declarations: dialogs,
  dropdown menu popup, exposed dropdown, modal sheet window, search bar,
  time picker, tooltip, wide rail, dynamic color, strings, back handling,
  accessibility-service state. Other targets are stubs in androidx
  (`commonStubsMain`); desktop implementations live in JetBrains Compose
  Multiplatform. **commonMain alone misses these parts.**

## 3. Three layers per component

| Layer | File (K3ui naming) | Contains | Never |
| --- | --- | --- | --- |
| Tokens | `x.tokens.ts` (generated) + `x.specs.ts` (spec tables) | `as const` data: CSS values, numbers in px, unions of variants | logic, DOM |
| State | `x.state.ts` (+ `x.geometry.ts` if big) | union types, `reduce(state, event) → state`, pure geometry (positions, thresholds, snapping) in px | DOM, Lit, timers |
| Rendering | `x.ts` + `x.styles.ts` | Lit element: attributes ↔ properties, ARIA, events, pointer / keyboard adapters calling the state layer; styles from `--k3-sys-*` and `--k3-x-*` | business rules, magic numbers |

Compose → layer: `XxxTokens` / `XxxDefaults` constants → tokens · state
holders, `anchoredDraggable` anchors, position providers, scroll behaviors →
state · `@Composable fun Xxx(...)`, `Modifier.semantics`, `pointerInput`,
`clickable` → rendering.

Generate the tokens layer instead of copying numbers by hand:

```bash
npm run tokens:compose -- --androidx ../androidx FilledButtonTokens ButtonSmallTokens --ts \
  > src/components/actions/button.tokens.ts
```

The output resolves references to K3ui custom properties and annotates each
value that is outdated in Compose, missing from `src/tokens/*.scss`, or
unresolved. Fix or decide every annotation before committing.

## 4. TypeScript rules (hard)

1. **Strict interfaces** for options, event details and geometry inputs;
   `readonly` for data that callers must not mutate.
2. **Explicit string-literal unions** for every enumerated attribute or state
   (`type SheetValue = 'hidden' | 'partially-expanded' | 'expanded'`), with an
   exhaustive `switch` ending in a `never` check.
3. **Zero `any`** — `unknown` + narrowing. ESLint enforces it on `src/**`.
4. **JSDoc** on every exported function, public method and attribute-backed
   property; element classes carry `@fires`, `@slot`, `@csspart`, `@cssprop`
   (custom-elements manifest + IDE data are generated from them).
5. **Web vocabulary only in the public API** (exports of `src/index.ts` and
   their members, element properties / attributes / methods / events,
   custom properties, parts). Banned: `Modifier`, `remember*`, `Dp` / `Sp`
   units, `Composable`, `MutableState`, `LaunchedEffect`, `InteractionSource`,
   `PaddingValues`, `WindowInsets`, `*Spec` animation types, `onXxxChange`
   callbacks. Use px / rem, attributes, CSS custom properties, parts and
   `k3-*` CustomEvents. `tests/unit/no-kotlin-public-api.test.ts` fails on
   any new name; its `KNOWN` list holds shipped names to deprecate and may
   only shrink.
6. **Provenance header** on every file ported from Compose — its
   `@source androidx` line switches on stricter checks (JSDoc on exported
   functions / public methods, no `any`):

```ts
/**
 * Slider state — keyboard steps, snapping, value ↔ fraction.
 *
 * @source androidx compose/material3 @ c475589af9bd — Slider.kt (SliderState,
 *   slideOnKeyEvents), tokens/SliderTokens.kt (VERSION 41.1.19)
 * @see https://m3.material.io/components/sliders/specs
 * Deviations: <token> — m3.material.io value kept over the outdated Compose one (why).
 */
```

## 5. Workflow

1. **Spec** — read the four m3.material.io tabs; list variants, states,
   sizes per window class, motion, a11y requirements.
2. **Compose** — read the component file, its `*Defaults`, its tokens, the
   `internal/` helpers it calls; note `ComposeMaterial3Flags` and any
   `expect` piece (its Android `actual` shows the platform behaviour).
3. **Tokens** — generate (§3), resolve annotations, add missing K3ui tokens
   in `src/tokens/*.scss` + `tokens/meta.ts` when they are system tokens.
4. **State first** — write `x.state.ts` and its unit tests: a transition
   table for the reducer, geometry tests with the numbers from Compose
   (thresholds, offsets, snapping). No DOM needed.
5. **Rendering** — element, styles, ARIA from the semantics table, keyboard
   from APG, focus ring, state layers, ripple (reuse `src/core/*`).
6. **Platform pass** — walk [`reference/platform-gaps.md`](reference/platform-gaps.md).
7. **Tests** — unit (state, tokens, a11y attributes), e2e (keyboard, mouse,
   touch emulation, RTL, reduced motion, window classes), per
   `complete-tests-required`.
8. **Docs + CHANGELOG** — doc page (`k3ui-doc-m3-page`), entry under
   `[Unreleased]` naming the Compose commit when values changed.

## 6. Keyboard: what Compose gives, what you add

material3 handles keys only in Slider (arrows, Page Up / Down, Home / End),
DatePicker, DateRangePicker, TimePicker, SearchBar, ExposedDropdownMenu,
NavigationDrawer, FloatingActionButtonMenu, WideNavigationRail, BasicTooltip
and ScrollField — port those. Tabs, radio groups, chips, segmented buttons,
menus, lists and trees have **no** key handling in material3 (focus traversal
comes from Foundation): implement the APG pattern — roving tabindex
(`core/focus-nav.ts`), arrows mirrored in RTL, Home / End, typeahead
(`core/typeahead.ts`), Escape, Enter / Space.

## 7. Definition of done

- [ ] Provenance header with commit, files, token VERSION, deviations
- [ ] Tokens generated; every outdated / missing / unresolved note decided
- [ ] State layer pure + unit-tested (transitions, geometry with Compose numbers)
- [ ] Unions for every enumerated attribute; no `any`; JSDoc complete
- [ ] No Kotlin vocabulary in the public API (test green, `KNOWN` untouched)
- [ ] ARIA per the semantics table; APG keyboard pattern; visible focus
- [ ] Hover gated to fine pointers; press from pointer and keyboard; touch target 48px
- [ ] Drag / swipe has thresholds from Compose and a keyboard alternative
- [ ] RTL, reduced motion, standard vs expressive motion, forced colors checked
- [ ] Window classes checked (compact < 600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large ≥ 1600)
- [ ] Unit + e2e tests; doc page; CHANGELOG

## 8. Anti-patterns

- Copying numbers by hand from a `.kt` file (use the generator).
- Hex colors from `ColorLightTokens` / `PaletteTokens` — K3ui derives schemes
  with MCU (`theme/apply.ts`); use roles.
- Porting a Compose value marked outdated without checking the spec.
- `@property() heightDp`, `rememberX()`, `onValueChange` callback props,
  `Modifier`-like option bags.
- Treating Compose semantics as ARIA one-to-one, or skipping keyboard because
  Compose has none for that component.
- Hover styles applied on touch (sticky hover after tap).
- A CSS transition where Compose animates a spring that must keep velocity
  when interrupted — use the K3ui spring helpers (`motion/springs.ts`).
