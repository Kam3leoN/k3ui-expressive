<!-- GENERATED — do not edit; npm run skills:gen -->

# Actions

Buttons, FAB family, chips used as actions, ripple.

Index: [components.md](../components.md)

## Buttons (`k3-button`)

Filled · tonal · elevated · outlined · text. Press morphs radius only.

- Tags: `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-button'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons

### Usage

```html
<k3-button variant="filled"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="favorite" aria-hidden="true"></span>Filled</k3-button>
<k3-button variant="tonal" shape="square">Square</k3-button>
<k3-button variant="outlined"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="add" aria-hidden="true"></span>Outlined</k3-button>
<k3-button variant="filled" loading><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="upload" aria-hidden="true"></span>Saving</k3-button>
<k3-button variant="tonal" loading progress="0.62"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="upload" aria-hidden="true"></span>Uploading</k3-button>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'filled'\|'tonal'\|'elevated'\|'outlined'\|'text' | filled | Visual style |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | sm | Height scale (default sm=40) |
| shape | 'round'\|'square' | round | Corner family |
| block | boolean | false | Full-width adaptive — surface stretches; icon + label stay centered |
| disabled | boolean | false | Disables press |
| disabled-interactive | boolean | false | With disabled: stay focusable (aria-disabled) for tooltips |
| loading | boolean | false | Busy — circular progress in icon slot (indeterminate unless progress set) |
| progress | number | — | Determinate 0–1 in icon slot (implies busy; percent >1 accepted) |
| toggle | boolean | false | Click flips selected + k3-change · aria-pressed |
| selected | boolean | false | Selected look (aria-pressed only when toggle / group) |
| radio | boolean | false | Attr data-radio — group single-select → role=radio |
| type | 'button'\|'submit'\|'reset' | button | Form-associated — submit/reset via ElementInternals |
| name | string | '' | Submitter name (with value) when type=submit |
| value | string | '' | Submitter / toggle value |
| href | string | '' | Link mode — renders an anchor |
| target | string | '' | Link target (_blank…) |
| rel | string | '' | Link rel (default noopener noreferrer when _blank) |
| download | string | '' | Download file name (with href) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-click | { source, selected } | Activated (click / keyboard) |
| k3-change | { selected, value } | Toggle selection changed |

### Slots

| Name | Description |
| --- | --- |
| (default) | Label text |
| icon | Leading icon |
| trailing-icon | Trailing icon |

### CSS parts

| Name | Description |
| --- | --- |
| container | Inner button / link surface |
| icon | Leading icon wrapper |
| progress | Circular progress in the icon slot while busy |
| label | Label wrapper |
| trailing-icon | Trailing icon wrapper |

### Accessibility

role=button (native). selected → aria-pressed; data-radio → role=radio + aria-checked. Forward aria-label / aria-expanded / aria-haspopup / aria-controls.

**Focus**

Focus ring on :focus-within (elevated z-index). Keyboard activates via the native button in shadow.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate (native button) |
| Tab | Move focus |

### Notes

- Size API: `xs` · `sm` · `md` · `lg` · `xl` only — never invent `xxs` / `xxl`.

## Buttons Grid (`k3-button-grid`)

3×3 Expressive pad — FAB reveal or always-open · filled · tonal · outlined.

- Tags: `k3-button-grid`
- Import: `import '@kam3leon/k3ui/components/k3-button-grid'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-grid

### Usage

```html
<k3-button-grid variant="filled" trigger-fab></k3-button-grid>
<k3-button-grid count="4" variant="tonal" trigger-fab="false"></k3-button-grid>
<k3-button-grid count="10" order="shuffle" trigger-fab="false"></k3-button-grid>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'filled'\|'tonal'\|'outlined' | filled | Cell / FAB style |
| trigger-fab | boolean | true | FAB reveal vs always-open pad |
| labels | string[] (CSV) | 1…9 | Nine cell labels |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| expand | () => void | Open FAB grid |
| collapse | () => void | Close FAB grid |
| select | (index) => void | Emit + collapse FAB |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-select | { index, label } | Cell chosen (0-based) |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Nine peer actions. FAB mode announces expand/collapse; pad mode stays visible.

**Focus**

Focus moves across the nine cells; FAB mode expands from the centre trigger first.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Move between cells |
| Enter / Space | Select cell |
| Escape | Collapse FAB mode |

## Buttons Group (`k3-button-group`)

Standard & connected — M3 Expressive (gaps, shapes, toggle colors). Connected + icon buttons also cover arrow steppers.

- Tags: `k3-button-group`, `k3-button`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-button-group'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-group

### Usage

```html
<k3-button-group selection="single" size="sm" label="Time">
  <k3-button variant="tonal" value="am" selected>Morning</k3-button>
  <k3-button variant="tonal" value="pm">Evening</k3-button>
</k3-button-group>

<!-- Connected chevron pair (step a list in app code) -->
<k3-button-group
  variant="connected"
  selection="none"
  size="md"
  sync
  shape="round"
  label="Step"
>
  <k3-icon-button variant="filled" width="narrow" label="Previous" data-arrow-step="-1">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="chevron_left" aria-hidden="true"></span>
  </k3-icon-button>
  <k3-icon-button variant="filled" width="narrow" label="Next" data-arrow-step="1">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="chevron_right" aria-hidden="true"></span>
  </k3-icon-button>
</k3-button-group>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'standard'\|'connected' | standard | Standard gaps + press morph · or connected 2dp joins |
| selection | 'none'\|'single'\|'multi' | single | Toggle mode |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | sm | Standard gap 18/12/8/8/8 · connected corners 4/8/8/16/20 |
| shape | 'round'\|'square' | round | Connected: round=CornerFull+inner · square=outer token / seams 4dp |
| orientation | 'horizontal'\|'vertical' | horizontal | Axis |
| labels | 'always'\|'selected' | always | Hide labels until selected |
| required | boolean | false | Cannot clear last selection |
| equal-width | boolean | false | Equal flex widths (opt-in) |
| sync | boolean | false | Push size/shape onto children |
| disabled | boolean | false | Disables all children |
| label | string | '' | Accessible name (aria-label) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| selectedValues | () => string[] | Selected values in order |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { selected, values } | Selection changed |
| k3-select-start | — | Lifecycle before toggle |
| k3-select-end | — | Lifecycle after toggle |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-button · k3-icon-button (styles preserved) |

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.
- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

Group has aria-label from label. Children keep their own roles; selection=single is exclusive.

**Focus**

Focus moves across slotted buttons; selection mode controls toggle behavior.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Move between children |
| Enter / Space | Toggle selection on focused child |

## Buttons Icon (`k3-icon-button`)

Icon buttons help people take minor actions with a single tap — ideal when space is tight and the action is clear from the icon alone.

- Tags: `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-icon-button'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-icon

### Usage

```html
<k3-icon-button label="Favorite" variant="filled">
  <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="favorite" aria-hidden="true"></span>
</k3-icon-button>
<k3-icon-button toggle label="Mute" variant="tonal">
  <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="volume_up" aria-hidden="true"></span>
  <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="volume_off" slot="selected-icon" aria-hidden="true"></span>
</k3-icon-button>
```

```js
const fav = document.querySelector("k3-icon-button[toggle]");
fav?.addEventListener("k3-change", (e) => {
  console.log("selected", e.detail.selected);
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'filled'\|'tonal'\|'outlined'\|'standard' | filled | Color style (Material 3 Expressive default = filled) |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | sm | H 32/40/56/96/136 — XS & S target ≥48dp |
| shape | 'round'\|'square' | round | Resting corners · select morphs |
| width | 'narrow'\|'default'\|'wide' | default | Painted width (default = H · see specs) |
| toggle | boolean | false | Click flips selected + k3-change · aria-pressed |
| selected | boolean | false | Toggle / group selected |
| disabled | boolean | false | Disables press |
| disabled-interactive | boolean | false | With disabled: stay focusable (aria-disabled) for tooltips |
| label | string | '' | Accessible name (required — action, not glyph) |
| name | string | '' | Submitter name when type=submit |
| value | string | '' | Value for groups / forms |
| type | 'button'\|'submit'\|'reset' | button | Form-associated — submit/reset via ElementInternals |
| radio | boolean | false | data-radio — exclusive in groups |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| select | () => void | Select without k3-change |
| deselect | () => void | Deselect without k3-change |
| toggleSelected | () => void | Flip without k3-change |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-click | { selected } | Activated |
| k3-change | { selected, value } | Toggle selection changed |

### Slots

| Name | Description |
| --- | --- |
| (default) | Icon (Material Symbol / svg) · aria-hidden |
| selected-icon | Optional icon while selected (toggle) |

### CSS parts

_None._

### Accessibility

Native button with aria-label from label. Toggle uses aria-pressed. Provide label that names the action, not the glyph.

**Focus**

Focus ring on the control; ≥48dp target on XS/SM.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate / toggle |
| Tab | Move focus |

## Buttons Menu (`k3-button-menu`)

Trigger button + action menu.

- Tags: `k3-button-menu`, `k3-menu-item`
- Import: `import '@kam3leon/k3ui/components/k3-button-menu'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-menu

### Usage

```html
<k3-button-menu label="Options" variant="tonal" size="sm">
  <k3-menu-item>Edit</k3-menu-item>
  <k3-menu-item>Duplicate</k3-menu-item>
  <k3-menu-item>Delete</k3-menu-item>
</k3-button-menu>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | Menu | Trigger label |
| variant | 'filled'\|'tonal'\|'outlined'\|'text'\|'elevated' | filled | Trigger style |
| size | 'xs'\|'sm'\|'md'\|'lg' | sm | Height |
| align | 'start'\|'end' | start | Menu align |
| open | boolean | false | Menu open |
| disabled | boolean | false | Disables trigger |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Open menu |
| hide | (source?) => Promise<boolean> | Close menu |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-menu-item children |

### CSS parts

_None._

### Related tags

- `k3-menu-item` — M3 menu item — leading icon, shortcut, supporting text, selected,

### Accessibility

Trigger button opens a menu of k3-menu-item actions.

**Focus**

Focus on the trigger; opening moves focus into the menu.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Open menu |
| Escape | Close menu |
| Arrow keys | Navigate menu items |

## Buttons Pad (`k3-button-pad`)

Four-way pad — diagonal or cardinal · filled · tonal · outlined.

- Tags: `k3-button-pad`
- Import: `import '@kam3leon/k3ui/components/k3-button-pad'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-pad

### Usage

```html
<k3-button-pad mode="diagonal" variant="filled"></k3-button-pad>
<k3-button-pad mode="cardinal" variant="tonal"></k3-button-pad>
```

```js
document.querySelector("k3-button-pad")?.addEventListener("k3-navigate", (e) => {
  console.log("direction", e.detail.direction);
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| mode | 'diagonal'\|'cardinal' | diagonal | Corner vs rotated cardinal |
| variant | 'filled'\|'tonal'\|'outlined' | filled | Cell style |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| navigate | (direction) => void | Emit direction |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-navigate | { direction } | Cell pressed |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Four-way pad emitting k3-navigate with direction.

**Focus**

Focus moves across the four direction cells.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Navigate directions |
| Enter / Space | Activate focused cell |

## Buttons Pill (`k3-button-pill`)

Destination pill — vertical (icon + label below) · horizontal (icon + label inline).

- Tags: `k3-button-pill`
- Import: `import '@kam3leon/k3ui/components/k3-button-pill'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-pill

### Usage

```html
<k3-button-pill icon="home" label="Home" selected></k3-button-pill>
<k3-button-pill icon="explore" label="Explore"></k3-button-pill>
<k3-button-pill layout="horizontal" icon="bookmark" label="Saved"></k3-button-pill>
<k3-button-pill layout="horizontal" stretch icon="home" label="Home" selected></k3-button-pill>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| layout | 'vertical'\|'horizontal' | vertical | Icon pill + label below · or icon+label row pill |
| selected | boolean | false | Active indicator (secondary-container) |
| menu-open | boolean | false | Keep hover pill while a flyout is open |
| stretch | boolean | false | Full-width host (rail expanded rows) |
| icon | string | '' | Material Symbols ligature (or slot=icon) |
| label | string | '' | Visible label |
| href | string | '' | Optional link — renders <a> |
| disabled | boolean | false | Disables |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-activate | href, label, selected | Activated (click) |
| k3-press-start / k3-press-end | — | Lifecycle around press |

### Slots

| Name | Description |
| --- | --- |
| (default) | Extra label content |
| icon | Custom icon when icon attribute empty |

### CSS parts

_None._

### Accessibility

Button or link (href). Label describes the destination.

**Focus**

Focus on the destination control; selected uses secondary-container.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate |
| Tab | Move focus |

## Buttons Segmented (`k3-button-segmented`)

Material 3 Expressive segmented control — single or multi-select · check mark · rounded or square.

- Tags: `k3-button-segmented`
- Import: `import '@kam3leon/k3ui/components/k3-button-segmented'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-segmented

### Usage

```html
<k3-button-segmented
  segments='[{"label":"Day"},{"label":"Week"},{"label":"Month"}]'
></k3-button-segmented>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| segments | ButtonSegmentedSegment[] | [] | JSON segments |
| shape | 'rounded'\|'square' | rounded | Outer / segment radius |
| multi-select | boolean | false | Multiple active segments |
| show-check | boolean | false | Check on selected |
| selected-indices | number[] | [0] | Controlled selection |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| getSelectedIndices | () => number[] | Current indices |
| setSelectedIndices | (indices) => void | Programmatic (no emit) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { indices, values } | User changed selection |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Segmented control built from JSON segments; aria-label on the group.

**Focus**

Focus moves across segments; selection respects multi-select.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Move between segments |
| Enter / Space | Toggle segment |

## Buttons Smart (`k3-button-smart`)

Quick Settings tile — pill ↔ squircle morph · marquee label · light haptic.

- Tags: `k3-button-smart`
- Import: `import '@kam3leon/k3ui/components/k3-button-smart'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-smart

### Usage

```html
<div class="btn-smart-grid">
  <k3-button-smart label="Do Not Disturb">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="do_not_disturb_on" aria-hidden="true"></span>
  </k3-button-smart>
  <k3-button-smart label="Flashlight">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="flashlight_on" aria-hidden="true"></span>
  </k3-button-smart>
  <k3-button-smart label="Airplane mode" active>
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="airplanemode_active" aria-hidden="true"></span>
  </k3-button-smart>
</div>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Primary label / aria-label |
| active | boolean | false | ON squircle state |
| active-subtitle | string | 'On' | Subtitle when active |
| inactive-subtitle | string | '' | Subtitle when inactive |
| haptic-duration | number | 15 | Vibrate ms (0 = light) |
| disabled | boolean | false | Disables toggle |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| toggle | () => void | Flip active |
| setActive | (active) => void | Set + emit |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-toggle | { active } | After state change |

### Slots

| Name | Description |
| --- | --- |
| icon | Leading Material Symbol |

### CSS parts

_None._

### Accessibility

Toggle button with aria-pressed from active. Label is the primary name.

**Focus**

Focus on the tile; toggle flips active morph.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Toggle active |
| Tab | Move focus |

## Buttons Split (`k3-split-button`)

Material 3 Expressive — leading + trailing menu (≥2 items) · gap 2dp · five sizes (32–136) · filled|tonal|outlined|elevated.

- Tags: `k3-split-button`, `k3-menu-item`
- Import: `import '@kam3leon/k3ui/components/k3-split-button'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/buttons-split

### Usage

```html
<k3-split-button size="sm" variant="filled">
  <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="edit" aria-hidden="true"></span>
  Label
  <k3-menu-item slot="menu">Schedule</k3-menu-item>
  <k3-menu-item slot="menu">Save draft</k3-menu-item>
</k3-split-button>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'filled'\|'tonal'\|'outlined'\|'elevated' | filled | Same as buttons |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | sm | 32 / 40 / 56 / 96 / 136 · gap 2 · outer H/2 |
| label | string | '' | A11y name when leading is icon-only |
| open | boolean | false | Trailing selected (circle morph) |
| disabled | boolean | false | Disables both segments |
| actionable | boolean | false | Leading = primary-action button (focusable, own press morph, k3-click) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| openMenu | () => Promise<boolean> | Open trailing menu |
| closeMenu | (source?) => Promise<boolean> | Close menu |
| toggleMenu | () => Promise<void> | Toggle trailing menu |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-select | value | Menu item (bubbles) |
| k3-click | { source } | Leading activated (actionable only) |

### Slots

| Name | Description |
| --- | --- |
| (default) | Leading label (clickable only with actionable; omit for icon-only) |
| icon | Leading icon |
| menu | k3-menu-item × ≥2 (first/last edges) |

### CSS parts

_None._

### Related tags

- `k3-menu-item` — M3 menu item — leading icon, shortcut, supporting text, selected,

### Accessibility

Split control — primary button + menu button with shared label.

**Focus**

Focus moves between primary action and chevron menu trigger.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space (primary) | Primary action |
| Enter / Space (chevron) | Open menu |
| Escape | Close menu |

## FAB (`k3-fab`)

Default · Medium · Large — icon-only.

- Tags: `k3-fab`
- Import: `import '@kam3leon/k3ui/components/k3-fab'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/fab

### Usage

```html
<k3-fab size="default" variant="primary"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="add" aria-hidden="true"></span></k3-fab>
<k3-fab size="large" variant="secondary"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="edit" aria-hidden="true"></span></k3-fab>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | 'default'\|'medium'\|'large'\|'small' | default | 56 / 80 / 96 / 40 (small deprecated) |
| variant | 'primary'\|'surface'\|'secondary'\|'tertiary' | primary | Color role |
| round | boolean | false | Circle morph (menu open) |
| disabled | boolean | false | Disables press |
| extended | boolean | false | Deprecated — use k3-extended-fab |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Animate in (scale + fade) |
| hide | () => Promise<boolean> | Animate out then hidden |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-click | — | Activated |

### Slots

| Name | Description |
| --- | --- |
| icon | FAB icon |
| (default) | Optional label (extended) |

### CSS parts

_None._

### Accessibility

Native button. Provide aria-label naming the action (not the glyph). disabled dims and blocks press.

**Focus**

Focus ring on the native button; forward aria-label / aria-expanded / aria-haspopup / aria-controls from the host.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate (native button) |
| Tab | Move focus |

### Notes

- Icon-only FAB sizes: `default` · `medium` · `large` (not the xs–xl ladder). `size="small"` is deprecated.

## FAB Dial (`k3-fab-dial`)

Speed dial — flower fan · corner dock · up to four actions.

- Tags: `k3-fab-dial`, `k3-fab-dial-item`
- Import: `import '@kam3leon/k3ui/components/k3-fab-dial'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/fab-dial

### Usage

```html
<k3-fab-dial position="bottom-right" layout="flower" fab-icon="add">
  <k3-fab-dial-item item-id="camera" label="Camera" icon="camera"></k3-fab-dial-item>
  <k3-fab-dial-item item-id="image" label="Gallery" icon="image"></k3-fab-dial-item>
  <k3-fab-dial-item item-id="list" label="List" icon="list"></k3-fab-dial-item>
</k3-fab-dial>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false | Expanded dial |
| position | 'bottom-right'\|…\|'top-left' | bottom-right | Corner |
| layout | 'flower'\|'vertical' | flower | Flower fan (prefer); vertical → use FAB Rail |
| fixed | boolean | false | Viewport dock |
| show-labels | boolean | false | Action labels |
| scrim | boolean | true | Dismiss scrim |
| fab-icon | string | add | Trigger ligature |
| disabled | boolean | false | Disables trigger |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-item-click | { item } | Action activated |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-fab-dial-item children |

### CSS parts

_None._

### Related tags

- `k3-fab-dial-item` — Declarative action for 'k3-fab-dial' (light-DOM data source).

### Accessibility

Trigger FAB toggles open. Action items expose labels. Exclusive open — one dial at a time.

**Focus**

Focus stays on the trigger FAB; Escape closes. Scrim click dismisses.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Toggle dial on trigger |
| Escape | Close dial |
| Tab | Move focus |

## FAB Extended (`k3-extended-fab`)

Small · Medium · Large — icon + label.

- Tags: `k3-extended-fab`
- Import: `import '@kam3leon/k3ui/components/k3-extended-fab'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/fab-extended

### Usage

```html
<k3-extended-fab variant="primary" size="medium">
  <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="edit" aria-hidden="true"></span>Compose
</k3-extended-fab>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | 'small'\|'medium'\|'large' | medium | 40 / 56 / 96 dp height |
| variant | 'primary'\|'surface'\|'secondary'\|'tertiary' | primary | Color role |
| disabled | boolean | false | Disables press |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Animate in (scale + fade) |
| hide | () => Promise<boolean> | Animate out then hidden |
| setRailCollapsed | (collapsed, animate?) => void | Nav-rail pill ↔ square morph |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-click | — | Activated |

### Slots

| Name | Description |
| --- | --- |
| icon | Leading icon |
| (default) | Label |

### CSS parts

_None._

### Accessibility

Native button with visible label. disabled blocks activation. Prefer short labels that name the action.

**Focus**

Focus on the native button. Label text is in the default slot; icon is decorative (aria-hidden).

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate (native button) |
| Tab | Move focus |

### Notes

- Extended FAB sizes: `small` · `medium` · `large` (40 / 56 / 96) — separate from icon-only FAB.

## FAB Menu (`k3-fab-menu`)

Material 3 Expressive FAB menu — labeled pills from the trailing edge, Default · Medium · Large trigger, close FAB Default. Replaces speed dials.

- Tags: `k3-fab-menu`, `k3-fab-menu-item`, `k3-fab`, `k3-menu`, `k3-menu-item`
- Import: `import '@kam3leon/k3ui/components/k3-fab-menu'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/fab-menu

### Usage

```html
<k3-fab-menu size="default" variant="primary" presentation="list" placement="bottom-end">
  <k3-fab-menu-item icon="reply">Reply</k3-fab-menu-item>
  <k3-fab-menu-item icon="reply_all">Reply all</k3-fab-menu-item>
  <k3-fab-menu-item icon="forward">Forward</k3-fab-menu-item>
</k3-fab-menu>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false | Expanded menu |
| variant | 'primary'\|'secondary'\|'tertiary' | primary | M3 color set (surface = BC only) |
| presentation | 'list'\|'menu' | list | Expressive pills · web desktop menu |
| size | 'default'\|'small'\|'medium'\|'large' | default | Closed trigger size |
| placement | 'bottom-end'\|…\|'top-start' | bottom-end | Corner / edge |
| fixed | boolean | false | Viewport / contained dock |
| contained | boolean | false | Position absolute in parent |
| disabled | boolean | false | Disables trigger |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Open with stagger motion |
| hide | (source?) => Promise<boolean> | Close with stagger motion |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-open-start / k3-open-end | LifecycleDetail | Open lifecycle |
| k3-close-start / k3-close-end | LifecycleDetail | Close lifecycle |

### Slots

| Name | Description |
| --- | --- |
| icon | Trigger icon (closed) |
| (default) | k3-fab-menu-item children |

### CSS parts

_None._

### Related tags

- `k3-fab-menu-item` — Material 3 Expressive FAB menu item — one-size pill (icon + label).
- `k3-fab` — FAB — M3 Expressive sizes: default 56 / medium 80 / large 96.
- `k3-menu` — M3 Menu — vertical Expressive (default) + baseline.
- `k3-menu-item` — M3 menu item — leading icon, shortcut, supporting text, selected,

### Accessibility

Trigger exposes expanded/haspopup. Items are labeled pills (list) or menu rows (menu). Exclusive open — one menu at a time. Outside click / Escape dismiss.

**Focus**

Roving tabindex among menu items and the FAB while open (list). Menu presentation uses k3-menu focus. Escape closes and restores focus.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Open / activate item |
| Escape | Close menu |
| Arrow keys | Roving focus items ↔ FAB (list) |

## FAB Rail (`k3-fab-rail`)

Speed dial — linear rail along an axis · auto-fit · up to five actions.

- Tags: `k3-fab-rail`, `k3-fab-rail-item`
- Import: `import '@kam3leon/k3ui/components/k3-fab-rail'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/fab-rail

### Usage

```html
<k3-fab-rail position="bottom-right" direction="up" fab-icon="add">
  <k3-fab-rail-item item-id="camera" label="Camera" icon="camera"></k3-fab-rail-item>
  <k3-fab-rail-item item-id="image" label="Gallery" icon="image"></k3-fab-rail-item>
  <k3-fab-rail-item item-id="list" label="List" icon="list"></k3-fab-rail-item>
</k3-fab-rail>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false | Expanded rail |
| position | 'bottom-right'\|…\|'top-left' | bottom-right | Corner |
| direction | 'up'\|'down'\|'left'\|'right'\|'' | '' | Axis (corner default) |
| fixed | boolean | false | Viewport dock |
| auto-fit | boolean | true | Scale to viewport |
| scrim | boolean | true | Dismiss scrim |
| fab-icon | string | add | Trigger ligature |
| disabled | boolean | false | Disables trigger |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-item-click | { item } | Action activated |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-fab-rail-item children |

### CSS parts

_None._

### Related tags

- `k3-fab-rail-item` — Declarative action for 'k3-fab-rail' (light-DOM data source).

### Accessibility

Trigger FAB toggles open. Action items expose labels. Exclusive open — one rail at a time.

**Focus**

Focus stays on the trigger FAB; Escape closes. Scrim click dismisses.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Toggle rail on trigger |
| Escape | Close rail |
| Tab | Move focus |

## Ripple (`k3-ripple`)

Classic Material ink — circular press from the pointer + hover state layer.

- Tags: `k3-ripple`
- Import: `import '@kam3leon/k3ui/components/k3-ripple'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/ripple

### Usage

```html
<button type="button" style="position:relative; overflow:hidden">
  <k3-ripple></k3-ripple>
  Press me
</button>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| disabled | boolean | false | No ink / hover |
| unbounded | boolean | false | 40dp circle (icon buttons) |
| htmlFor | string \| null | null | Attach to element id (attr for; else parent) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| attach | (control) => void | Imperative bind |
| detach | () => void | Unbind control |

### Events

_No custom events — host control owns activation_

### Slots

_No slots — paint-only overlay_

### CSS parts

_None._

### Accessibility

aria-hidden on the host. Ink is visual only; do not rely on ripple for meaning. Global off via data-k3-ripple=off.

**Focus**

Decorative overlay — no focus target. Host control owns the focus ring.

**Keyboard**

_N/A — Decorative — no keyboard handling; host control owns keys_

## Shape Chip (`k3-shape-chip`)

Pill + leading Material shape — informative legends and color cues.

- Tags: `k3-shape-chip`
- Import: `import '@kam3leon/k3ui/components/k3-shape-chip'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/shape-chip

### Usage

```html
<k3-shape-chip shape="Cookie7Sided" style="--k3-shape-chip-color:#e91e63">
  Special
</k3-shape-chip>
<k3-shape-chip shape="Cookie7Sided" style="--k3-shape-chip-color:#7c4dff">
  <span class="ms notranslate" slot="icon" translate="no" lang="zxx" data-k3-icon="favorite" aria-hidden="true"></span>
  Favorite
</k3-shape-chip>
<k3-shape-chip placement="trailing" style="--k3-shape-chip-color:#26a69a">
  <span class="ms notranslate" slot="icon" translate="no" lang="zxx" data-k3-icon="bookmark" aria-hidden="true"></span>
  Bookmark
</k3-shape-chip>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| shape | MaterialShapeName | Cookie7Sided | Material shape path |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | sm | Pill height ladder |
| placement | 'leading'\|'trailing' | leading | Shape on pill edge |
| selected | boolean | false | Selected chrome (with toggle) |
| toggle | boolean | false | Opt-in interactive selection |
| disabled | boolean | false | Non-interactive when toggle |
| value | string | '' | Payload for k3-change |
| has-icon | boolean | false | Reflects slotted icon |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { selected, value } | When toggle flips |

### Slots

| Name | Description |
| --- | --- |
| icon | Optional glyph inside shape |
| (default) | Label |

### CSS parts

_None._

### Accessibility

Default is non-interactive legend. toggle → native button with aria-pressed. Shape/icon are aria-hidden.

**Focus**

Static legend is not focusable. With toggle, focus ring on the pill button.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Toggle when toggle attr set |
| Tab | Focus only when interactive |

