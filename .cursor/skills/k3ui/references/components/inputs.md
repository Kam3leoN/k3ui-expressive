<!-- GENERATED — do not edit; npm run skills:gen -->

# Inputs

Form controls, selection, text fields, sliders (non-picker).

Index: [components.md](../components.md)

## Autocomplete (`k3-autocomplete`)

Editable combobox — filterable listbox · lazy k3-query · outlined field.

- Tags: `k3-autocomplete`
- Import: `import '@kam3leon/k3ui/components/k3-autocomplete'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/autocomplete

### Usage

```html
<k3-autocomplete
  label="Country"
  options='[{"value":"fr","label":"France"},{"value":"de","label":"Germany"}]'
></k3-autocomplete>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Field label |
| name | string | '' | Form name |
| value | string | '' | Committed value |
| placeholder | string | '' | Empty-state text |
| options | AutocompleteOption[] | [] | Choices (property) |
| optionsAttr | string | '' | JSON options attribute |
| variant | 'filled'\|'outlined'\|'standard' | outlined | Field chrome |
| filter | 'contains'\|'starts-with' | contains | Match mode |
| case-sensitive | boolean | false | Case-sensitive match |
| open-on-focus | boolean | false | Open panel on focus |
| close-on-select | boolean | true | Close after pick |
| hide-no-data | boolean | false | Hide empty-state row |
| hide-loading | boolean | false | Hide loading row |
| open | boolean | false | Panel open |
| loading | boolean | false | Shows loading row |
| disabled | boolean | false | Disables field + panel |
| required | boolean | false | Required |
| error | string | '' | Error text |
| supporting-text | string | '' | Helper under field |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value } | Typing |
| k3-query | { term } | Lazy-load hook |
| k3-change | { value, label } | Selection committed |
| k3-toggle | { open } | Panel visibility |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Combobox pattern — field + listbox. k3-query supports lazy option loading.

**Focus**

Focus stays on the text field; arrow keys move the active option in the listbox.

**Keyboard**

| Key | Action |
| --- | --- |
| ArrowDown / ArrowUp | Move active option |
| Enter | Commit highlighted option |
| Escape | Close panel |

## Checkbox (`k3-checkbox`)

Binary selection.

- Tags: `k3-checkbox`
- Import: `import '@kam3leon/k3ui/components/k3-checkbox'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/checkbox

### Usage

```html
<k3-checkbox checked>Updates</k3-checkbox>
<k3-checkbox indeterminate>Partial</k3-checkbox>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| checked | boolean | false | Checked |
| indeterminate | boolean | false | Mixed |
| disabled | boolean | false | Disables |
| name | string | '' | Form name |
| value | string | on | Form value |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | checked | Toggled |

### Slots

_None._

### CSS parts

_None._

### Accessibility

role=checkbox with aria-checked true/false/mixed. Default slot is the visible label.

**Focus**

Focus ring on the 48×48 state target around the box.

**Keyboard**

| Key | Action |
| --- | --- |
| Space / Enter | Toggle (native button role) |
| Tab | Move focus |

## Chips (`k3-chip`)

Assist · filter · input · suggestion — elevated, chip-set, avatar, status tones.

- Tags: `k3-chip`, `k3-chip-set`
- Import: `import '@kam3leon/k3ui/components/k3-chip'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/chip

### Usage

```html
<k3-chip-set selection="multi" label="Topics">
  <k3-chip variant="filter" value="design" selected>Design</k3-chip>
  <k3-chip variant="filter" value="code">Code</k3-chip>
</k3-chip-set>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'assist'\|'filter'\|'input'\|'suggestion'\|'' | '' | input → clear; filter → check when selected |
| selected | boolean | false | Selected / filter |
| elevated | boolean | false | Elevation 1 (not input) |
| removable | boolean | false | Trailing close (also on when variant=input) |
| disabled | boolean | false | Disables |
| disabled-interactive | boolean | false | Disabled but focusable |
| dragged | boolean | false | M3 dragged affordance |
| drag-handle | boolean | false | Leading ⋮⋮ grip (auto on chip-set sortable) |
| value | string | '' | Id for chip-set |
| status | 'available'\|…\|'warning'\|'' | '' | Static pill — table + forced tones |
| has-icon | boolean | false | Leading icon 18 / filter check |
| has-avatar | boolean | false | Leading avatar 24 (input) |
| has-trailing | boolean | false | Trailing icon slotted |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | selected, value | Toggled (filter) / activated |
| k3-remove | value | Remove / Backspace / Delete |
| k3-trailing-click | value | Filter trailing menu button |

### Slots

| Name | Description |
| --- | --- |
| (default) | Label text |
| icon | Leading icon (18) |
| avatar | Leading avatar (24 · input) |
| trailing | Trailing icon (filter → menu button) |

### CSS parts

_None._

### Related tags

- `k3-chip-set` — M3 chip set — groups chips, selection + arrow-key focus + optional sortable.

### Accessibility

Container is a div (not button) so remove stays a valid nested control. Filter uses aria-pressed when selected.

**Focus**

Focus lands on the chip container; remove / trailing are nested controls.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate / toggle filter |
| Backspace / Delete | Remove when removable / input |
| Arrow keys (in chip-set) | Move between chips |

## Counter (`k3-counter`)

− / value / + pill — XS–XL · step · negatives · disabled · drag spinbutton.

- Tags: `k3-counter`
- Import: `import '@kam3leon/k3ui/components/k3-counter'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/counter

### Usage

```html
<k3-counter value="3" min="0" max="10" size="md"></k3-counter>
<k3-counter value="20" min="0" max="100" step="10"></k3-counter>
<k3-counter value="0" min="-20" max="20" allow-negative></k3-counter>
<k3-counter value="3" disabled></k3-counter>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | number | 0 | Current value |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | md | Circle diameter ladder |
| step | number | 1 | Increment amount (e.g. 10) |
| min | number | undefined | Optional lower bound |
| max | number | undefined | Optional upper bound |
| decimals | number | 0 | Display precision |
| allow-negative | boolean | false | Values < 0 (also if min < 0) |
| disabled | boolean | false | Non-interactive · faded |
| readonly | boolean | false | Display only · no ± |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| getValue | () => number | Current value |
| setValue | (next) => void | Clamp + emit |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { value } | Value changed |
| k3-increment | { value } | After increment |
| k3-decrement | { value } | After decrement |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Centre control is role=spinbutton with aria-valuenow/min/max. ± buttons are labeled via i18n.

**Focus**

Focus moves between −, spinbutton, and +. Drag on the centre spinbutton nudges the value.

**Keyboard**

| Key | Action |
| --- | --- |
| ArrowUp / ArrowRight | Increment |
| ArrowDown / ArrowLeft | Decrement |
| Home / End | Min / max when set |

## Field group (`k3-field-group`)

Fieldset + legend — wraps standard K3ui fields (floating labels).

- Tags: `k3-field-group`, `k3-text-field`
- Import: `import '@kam3leon/k3ui/components/k3-field-group'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/field-group

### Usage

```html
<k3-field-group label="Account">
  <k3-text-field label="Email" type="email"></k3-text-field>
  <k3-text-field label="Password" type="password"></k3-text-field>
</k3-field-group>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Legend (cuts top border) |
| supporting-text | string | '' | Helper under group |
| error | string | '' | Error — replaces supporting + error chrome |
| disabled | boolean | false | Disables fieldset + known children |

### Events

_No custom events — children emit their own_

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-text-field · k3-select · k3-checkbox · … |

### CSS parts

| Name | Description |
| --- | --- |
| fieldset | Fieldset shell |
| legend | Legend label |
| body | Stacked content |
| supporting | Helper / error |

### Related tags

- `k3-text-field` — M3 text field — filled · outlined · standard.

### Accessibility

Native fieldset + legend. Group error uses role=alert on the supporting row; field-level errors stay on children.

**Focus**

Focus moves to slotted controls. The group itself is not a tab stop.

**Keyboard**

_N/A — No host key handling — children own keyboard_

## Form field (`k3-form-field`)

External label + helper — wraps one control without a floating label.

- Tags: `k3-form-field`, `k3-text-field`
- Import: `import '@kam3leon/k3ui/components/k3-form-field'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/form-field

### Usage

```html
<k3-form-field label="Email" supporting-text="Work address">
  <k3-text-field variant="outlined"></k3-text-field>
</k3-form-field>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | External label above the control |
| supporting-text | string | '' | Helper under the control |
| error | string | '' | Error — replaces supporting + error chrome |
| disabled | boolean | false | Disables host + pointer events |

### Events

_No custom events — slotted control emits its own_

### Slots

| Name | Description |
| --- | --- |
| (default) | One control (k3-text-field · k3-checkbox · k3-switch · …) |

### CSS parts

| Name | Description |
| --- | --- |
| label | External label |
| control | Slot wrapper |
| supporting | Helper / error |

### Related tags

- `k3-text-field` — M3 text field — filled · outlined · standard.

### Accessibility

External label + helper/error. Error uses role=alert on the supporting row. The control in the slot keeps its own a11y.

**Focus**

Focus goes to the slotted control. The form-field host is not a tab stop.

**Keyboard**

_N/A — No host key handling — slotted control owns keyboard_

## PIN field (`k3-pin-field`)

Per-character cells — numeric · alpha · alphanumeric, mask, groups.

- Tags: `k3-pin-field`
- Import: `import '@kam3leon/k3ui/components/k3-pin-field'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/pin-field

### Usage

```html
<k3-pin-field length="4" label="Code"></k3-pin-field>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Static label above cells |
| name | string | '' | Form name |
| value | string | '' | Joined code |
| length | number | 6 | Cell count (2–12) |
| charset | 'numeric'\|'alpha'\|'alphanumeric' | numeric | Allowed characters |
| mask | boolean | false | Show bullets |
| group-size | number | 0 | Separator every N cells |
| separator | string | '–' | Between groups |
| variant | 'filled'\|'outlined'\|'standard' | outlined | Cell chrome |
| supporting-text | string | '' | Helper |
| error | string | '' | Error message (red borders) |
| success-text | string | '' | Success helper (with success()) |
| disabled | boolean | false | Disables |
| readonly | boolean | false | Read-only cells |
| required | boolean | false | Required |
| autocomplete | 'one-time-code'\|'off'\|'' | one-time-code | Native autocomplete |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| success | (message?: string) => void | Mark PIN correct — green borders |
| clearSuccess | () => void | Clear success chrome |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value } | Each change |
| k3-change | { value } | Commit |
| k3-complete | { value } | All cells filled |
| k3-success | { value, message } | After success() |

### Slots

_No slots — cells are generated_

### CSS parts

| Name | Description |
| --- | --- |
| label | Static label |
| row | Cell row |
| cell | Single character input |
| supporting | Helper / error / success |

### Accessibility

Each cell is a single-character input. Error uses assertive live region; success uses polite. Label is static above the row.

**Focus**

Focus enters the first empty cell; typing advances. Arrow keys move between cells.

**Keyboard**

| Key | Action |
| --- | --- |
| Digit / letter | Fill cell (charset-filtered) |
| Backspace | Clear cell / move left |
| ArrowLeft / ArrowRight | Move between cells |

## Radio (`k3-radio`)

Single choice — scale from a perfectly centered inner dot.

- Tags: `k3-radio`
- Import: `import '@kam3leon/k3ui/components/k3-radio'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/radio

### Usage

```html
<k3-radio name="plan" value="free" checked>Free</k3-radio>
<k3-radio name="plan" value="pro">Pro</k3-radio>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| checked | boolean | false | Selected |
| disabled | boolean | false | Disables |
| name | string | '' | Group name |
| value | string | '' | Option value |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | checked | Selected |

### Slots

_None._

### CSS parts

_None._

### Accessibility

role=radio. Same name forms a group; selecting one clears siblings.

**Focus**

Focus ring on the 48×48 state target around the radio.

**Keyboard**

| Key | Action |
| --- | --- |
| Space / Enter | Select (and clear siblings with same name) |
| Tab | Move focus |

## Search view (`k3-search-view`)

_Partial — CEM only (no curated COMPONENT_API / usage)._

Full-screen search with back navigation, embedded k3-search, and a results region.

- Tags: `k3-search-view`
- Import: `import '@kam3leon/k3ui/components/k3-search-view'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/search-view

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false |  |
| search-placeholder | string | '' |  |
| query | string | '' | Initial query forwarded to embedded k3-search. |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-open-start | — | · k3-open-end · k3-close-start · k3-close-end |
| k3-search-input | — | '{ query }' |

### Slots

_None._

### CSS parts

_None._

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Select (`k3-select`)

Exposed dropdown — k3-text-field trigger (outlined · filled · standard).

- Tags: `k3-select`, `k3-menu-item`
- Import: `import '@kam3leon/k3ui/components/k3-select'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/select

### Usage

```html
<k3-select label="Fruit">
  <k3-menu-item value="apple">Apple</k3-menu-item>
  <k3-menu-item value="pear">Pear</k3-menu-item>
</k3-select>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Passed to k3-text-field trigger |
| name | string | '' | Form name |
| value | string | '' | Selected option value |
| variant | 'outlined'\|'filled'\|'standard' | outlined | Trigger = text-field chrome |
| placeholder | string | '' | Empty-state text |
| supporting-text | string | '' | Helper under trigger |
| disabled | boolean | false | Disables control |
| required | boolean | false | Required |
| error | string | '' | Supporting error text |
| open | boolean | false | Menu open (reflect) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| syncSelection | () => void | Re-sync checks from value |
| show | () => Promise<boolean> | Open menu |
| hide | (source?) => Promise<boolean> | Close menu |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { value } | Selection changed |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-menu-item options |

### CSS parts

| Name | Description |
| --- | --- |
| container | k3-text-field trigger |
| menu | Dropdown panel |
| trailing-icon | Chevron |

### Related tags

- `k3-menu-item` — M3 menu item — leading icon, shortcut, supporting text, selected,

### Accessibility

Trigger is a readonly text field with a chevron. Options are k3-menu-item. Outside click and Escape dismiss.

**Focus**

Focus lands on the text-field trigger. Opening moves focus into the menu panel; Escape returns to the trigger.

**Keyboard**

| Key | Action |
| --- | --- |
| ArrowDown / Enter / Space | Open menu |
| Escape | Close when open |

## Slider (`k3-slider`)

M3 Expressive · standard · centered · range · toolbar · XS–XL · stops · inset icon.

- Tags: `k3-slider`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-slider'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/slider

### Usage

```html
<!-- Standard · XS -->
<k3-slider value="40" min="0" max="100" label="Volume"></k3-slider>

<!-- Stops (discrete) · value indicator -->
<k3-slider value="50" step="10" stops value-indicator label="Alarm"></k3-slider>

<!-- Centered (−50…50) -->
<k3-slider variant="centered" min="-50" max="50" value="-25" label="Brightness"></k3-slider>

<!-- Range -->
<k3-slider variant="range" value-start="20" value-end="70" label="Price"></k3-slider>

<!-- MD + inset icon · optional icon-min at value=min (any pair: volume, mic, wifi, …) -->
<k3-slider size="md" value="60" inset-icon label="Media" color="secondary">
  <span slot="icon" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="volume_up" aria-hidden="true"></span>
  <span slot="icon-min" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="volume_off" aria-hidden="true"></span>
</k3-slider>
<!-- Same pattern for mic → mic_off, wifi → wifi_off, videocam → videocam_off, … -->

<!-- Stops + tick labels · linked field -->
<input id="vol" type="number" />
<k3-slider for="vol" value="50" step="25" stops stop-labels="0,25,50,75,100" label="Level"></k3-slider>

<!-- Label (4dp above track) · ± addons -->
<k3-slider value="40" label="Volume">
  <k3-icon-button slot="start" variant="standard" size="sm" label="Decrease">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="remove" aria-hidden="true"></span>
  </k3-icon-button>
  <k3-icon-button slot="end" variant="standard" size="sm" label="Increase">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="add" aria-hidden="true"></span>
  </k3-icon-button>
</k3-slider>

<!-- Vertical top→bottom -->
<k3-slider orientation="vertical" top-to-bottom value="30" label="Volume"></k3-slider>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'standard'\|'centered'\|'range' | standard | Range = horizontal only (M3) |
| size | 'xs'\|'sm'\|'md'\|'lg'\|'xl' | xs | Track / handle scale |
| orientation | 'horizontal'\|'vertical' | horizontal | Vertical default: min at bottom |
| top-to-bottom | boolean | false | Vertical only — min at top |
| color | 'primary'\|'secondary'\|'tertiary'\|'error' | primary | Active / handle role |
| value | number | 0 | Standard / centered value |
| value-start | number | 0 | Range start handle |
| value-end | number | 100 | Range end handle |
| min | number | 0 | Lower bound |
| max | number | 100 | Upper bound |
| step | number | 1 | Snap increment |
| name | string | '' | Form name |
| stops | boolean | false | Discrete stop indicators |
| stop-labels | string | '' | Comma labels aligned to stops |
| value-indicator | boolean | false | Bubble while dragging |
| inset-icon | boolean | false | Icon in track (standard · md+) |
| label | string | '' | Visible + a11y label |
| for | string | '' | Linked input id |
| for-start | string | '' | Linked start field id (range) |
| for-end | string | '' | Linked end field id (range) |
| disabled | boolean | false | Track 12% · active/handle 38% on-surface |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value [, valueStart, valueEnd] } | Live updates |
| k3-change | { value [, valueStart, valueEnd] } | Commit on pointer up |

### Slots

| Name | Description |
| --- | --- |
| label-icon | Leading icon in the label row (optional) |
| icon | Inset icon in the track (standard · md+) |
| icon-min | Alternate inset glyph at min (any icon — volume_off, mic_off, wifi_off, …) |
| start | Addon toward min (−); vertical → bottom (or top if top-to-bottom) |
| end | Addon toward max (+) |

### CSS parts

| Name | Description |
| --- | --- |
| root | Host layout |
| rail | start · stack · end |
| stack | label + area (4dp gap) |
| label / label-icon | Label row (−90° when vertical) |
| start / end | Addon wrappers |
| area | Interactive track hit target |
| track | Track container |
| active / inactive | Track segments |
| handle | Bar handle(s) + k3-focus-ring |
| stop / end-stop / stop-label | Stops + optional tick labels |
| inset-icon | Optional track icon |
| value-indicator | Drag bubble |

### Related tags

- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

role=slider with aria-valuenow/min/max. Range exposes two handles. Label links via for / for-start / for-end.

**Focus**

Focus lands on the active handle with k3-focus-ring. Range keeps one handle active at a time.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Nudge value by step |
| Home / End | Min / max |
| PageUp / PageDown | Larger step when supported |

## Switch (`k3-switch`)

On / off toggle.

- Tags: `k3-switch`
- Import: `import '@kam3leon/k3ui/components/k3-switch'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/switch

### Usage

```html
<k3-switch>Bluetooth</k3-switch>
<k3-switch selected>Wi‑Fi</k3-switch>
<k3-switch icons>Do not disturb</k3-switch>
<k3-switch icons selected>Notifications</k3-switch>
<k3-switch variant="status">Alarm</k3-switch>
<k3-switch variant="status" selected>Ready</k3-switch>
<k3-switch variant="status" icons selected>Online</k3-switch>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| selected | boolean | false | On |
| disabled | boolean | false | Disables |
| icons | boolean | false | Handle glyphs — close (off) / check (on) |
| variant | '' \| 'status' | '' | status → red off / green on |
| name | string | '' | Form name |
| value | string | on | Form value |
| accessibleLabel | string | '' | Accessible name (attr aria-label) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | selected | Toggled |

### Slots

_None._

### CSS parts

_None._

### Accessibility

role=switch with aria-checked. Use aria-label when there is no slotted text.

**Focus**

Focus ring centered on the thumb (48×48 state layer).

**Keyboard**

| Key | Action |
| --- | --- |
| Space / Enter | Toggle selected |
| Tab | Move focus |

## Text area (`k3-textarea`)

Multiline — outlined · filled · standard, same chrome as text fields.

- Tags: `k3-textarea`
- Import: `import '@kam3leon/k3ui/components/k3-textarea'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/textarea

### Usage

```html
<k3-textarea variant="outlined" label="Bio" rows="3"></k3-textarea>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Floating / static label |
| name | string | '' | Form name |
| value | string | '' | Text |
| placeholder | string | '' | Placeholder (hidden until floated) |
| variant | 'filled'\|'outlined'\|'standard' | filled | Chrome |
| multiline | boolean | true | Locked on (extends text-field) |
| rows | number | 4 | Visible rows |
| supporting-text | string | '' | Helper under field |
| error | string | '' | Error — replaces supporting + error colors |
| prefix-text | string | '' | Affix before value |
| suffix-text | string | '' | Affix after value |
| max-length | number | null | Limit + character counter |
| clearable | boolean | false | Trailing clear when value non-empty |
| disabled | boolean | false | Disables |
| readonly | boolean | false | Read-only |
| required | boolean | false | Required |
| no-form | boolean | false | Skip ElementInternals form value |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value } | Each keystroke |
| k3-change | { value } | Commit |
| k3-clear | — | Clearable trailing pressed |

### Slots

| Name | Description |
| --- | --- |
| leading-icon | 24 dp start icon |
| trailing-icon | 24 dp end icon (after clear) |

### CSS parts

| Name | Description |
| --- | --- |
| container | Field chrome |
| outline | Outlined fieldset cutout |
| label | Floating label |
| input | Native textarea |
| supporting | Helper / error row |
| counter | n/max |

### Accessibility

Native textarea with aria-invalid when error is set. Label via aria-label; supporting text linked with aria-describedby.

**Focus**

Focus thickens the outline to primary and floats the label — same behavior as text fields.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | Focus textarea |
| Enter | Insert newline (native) |

## Text fields (`k3-text-field`)

Outlined · filled · standard — floating or static label, clear, icons.

- Tags: `k3-text-field`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-text-field'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/text-field

### Usage

```html
<k3-text-field
  variant="outlined"
  label="Email"
  placeholder="name@domain.com"
  type="email"
></k3-text-field>

<!-- Number stepper — trailing reset · − · + -->
<k3-text-field variant="outlined" type="number" label="Focus" suffix-text="min" value="1">
  <k3-icon-button slot="trailing-icon" variant="standard" size="xs" width="narrow" label="Reset">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="restart_alt" aria-hidden="true"></span>
  </k3-icon-button>
  <k3-icon-button slot="trailing-icon" variant="standard" size="xs" width="narrow" label="Decrease">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="remove" aria-hidden="true"></span>
  </k3-icon-button>
  <k3-icon-button slot="trailing-icon" variant="standard" size="xs" width="narrow" label="Increase">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="add" aria-hidden="true"></span>
  </k3-icon-button>
</k3-text-field>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Floating / static label |
| name | string | '' | Form name |
| value | string | '' | Input value |
| placeholder | string | '' | Placeholder (hidden until floated) |
| variant | 'filled'\|'outlined'\|'standard' | filled | Chrome |
| type | 'text'\|…\|'password'\|… | text | Native input type |
| multiline | boolean | false | Textarea mode (prefer k3-textarea) |
| rows | number | 3 | Textarea rows when multiline |
| supporting-text | string | '' | Helper under field |
| error | string | '' | Error — replaces supporting + error colors |
| prefix-text | string | '' | Affix before value |
| suffix-text | string | '' | Affix after value |
| max-length | number | null | Limit + character counter |
| password-toggle | boolean | true | Eye toggle when type=password |
| clearable | boolean | false | Trailing clear when value non-empty |
| disabled | boolean | false | Disables |
| readonly | boolean | false | Read-only |
| required | boolean | false | Required |
| autocomplete | string | '' | Native autocomplete |
| pattern | string | '' | Native pattern |
| no-form | boolean | false | Skip ElementInternals + Enter submit (e.g. select trigger) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value } | Each keystroke |
| k3-change | { value } | Commit |
| k3-password-toggle | { revealed } | Password visibility toggled |
| k3-clear | — | Clearable trailing pressed |

### Slots

| Name | Description |
| --- | --- |
| leading-icon | 24 dp start icon |
| trailing-icon | 24 dp end icon (after clear) |

### CSS parts

| Name | Description |
| --- | --- |
| container | Field chrome |
| outline | Outlined fieldset cutout |
| label | Floating label |
| input | Native control |
| body | Affixes + control row |
| prefix | Prefix affix |
| suffix | Suffix affix |
| leading-icon | Leading slot host |
| trailing-icon | Trailing / clear host |
| supporting | Helper / error row |
| counter | n/max |

### Related tags

- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

Native input/textarea with aria-invalid when error is set. Label is exposed via aria-label on the control. Supporting text linked with aria-describedby.

**Focus**

Focus thickens the outline to primary and floats the label. Clear / password toggles are keyboard reachable.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | Focus field |
| Escape (clearable) | Does not clear — use clear button |

