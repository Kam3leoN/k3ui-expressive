# k3ui playground — bridge (Material 3 UI skill → this monorepo)

Use this file **with** `SKILL.md` when working in the k3-expressive / k3ui playground.

Upstream skill: https://github.com/Kam3leoN/material-design-3-ui-skill

## Layout grid (hard)

Playground content must sit on the same tracks as `.k3-layout-grid-overlay`:

| Token / class | Role |
| --- | --- |
| `--k3-layout-columns` | 4 / 8 / 12 |
| `--k3-layout-gutter` | 8dp (`space100`) — column gap only |
| `--k3-layout-full-gap` | 20dp edge inset |
| `.k3-layout-grid` | `repeat(var(--k3-layout-columns), minmax(0,1fr))` + gutter |
| `.k3-demo-cols-1…4` | equal packs (full / half / third / quarter) |
| `.k3-col-span-*` / `.k3-col-full` | explicit spans |

### Overlay vs modal rail

Default shell rail is `layout="modal"`. `.main` gets `padding-inline-start ≈ rail width`.  
`.k3-layout-grid-overlay` must use **`padding-inline: inherit`** — never hard-code only `--k3-layout-full-gap`, or column 1 sits in the rail gutter while content starts at column 2.

### MUST NOT

- Private `1fr 1fr` / `auto-fill` / invented gaps (`1.5rem`, `3rem`, `max(10px,…)`) for page column layouts that should match the overlay
- `columns=N` card-set grids that replace layout tracks (prefer span `cols/N`)
- Extra page padding that the overlay does not inherit
- Doc blurbs with invented `max-width: 40rem` (full-width 1-col in the container)

### Demo frames

Prefer:

```html
<div class="demo-frame demo-frame--cases k3-layout-grid k3-demo-cols-2">
```

`demo-enhance.ts` adds `k3-layout-grid` + `k3-demo-cols-N` when missing (N≤4). Stack frames → full-width cases.

## Also load (k3ui-specific)

- `.cursor/rules/layout-grid-container.mdc`
- `.cursor/rules/demo-layout-columns.mdc`
- `.cursor/rules/demo-cases-m3.mdc`
- `.cursor/skills/k3ui/SKILL.md` for component APIs

## Semantic tokens

Prefer `--k3-sys-color-*`, `--k3-sys-spacing-space*`, elevation / shape / type tokens — same discipline as the Material Design 3 UI skill color/spacing references.

## Dialog sizes — hub is allowed

`k3-dialog` supports `size="standard" | "large" | "hub"`:

| Size | Width | Notes |
| --- | --- | --- |
| `standard` | 280–560dp | M3 basic spec |
| `large` | ~840dp | Multi-field tasks |
| `hub` | ~92vw × 88vh | Personalize / settings with preview — **outside** basic 560dp by design |

With `adaptive` (default), `size="hub"` becomes **fullscreen below 905dp** (phone + tablet). Prefer hub for dense settings with a live preview pane; do not “correct” it back to 560dp. Optional morph: `dialog.show(originEl)` FLIP-expands from a control (e.g. settings gear).

## Home about CTAs — keep Expressive hover motion

On `#page-home` / `.home-about`, the GitHub profile + Support pills **must** keep:

| Moment | Behavior |
| --- | --- |
| Shape | Cookie / flower clip rotates ~+80°; avatar / favorite glyph counter-rotates |
| Arrow | `.home-about__go .ms` (`north_east`) plays `home-about-arrow-shoot` |
| Radius | Pill → ~square morph on the button and go chip |

Do **not** remove these as “decorative” when applying M3 restraint. They are allow-listed in `references/motion.md` (§ Allowed: marketing / home CTA hover morphs). Fix broken CSS with descendant combinators (`.home-about__profile:hover .home-about__profile-av`), never compound `:hover.child`.
