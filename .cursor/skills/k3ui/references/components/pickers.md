<!-- GENERATED — do not edit; npm run skills:gen -->

# Pickers

Date, time, color, and scroll pickers.

Index: [components.md](../components.md)

## Date picker (`k3-date-picker`)

Calendar · docked or modal · single or range · min/max.

- Tags: `k3-date-picker`, `k3-date-picker-toggle`, `k3-text-field`, `k3-icon-button`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-date-picker'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/date-picker

### Usage

```html
<!-- Docked -->
<k3-text-field id="date" variant="outlined" label="Date" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Open">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="calendar_today" aria-hidden="true"></span>
    <k3-date-picker-toggle for="dp"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-date-picker id="dp" for="date" variant="docked"></k3-date-picker>

<!-- Modal -->
<k3-button id="pick">Pick a date</k3-button>
<k3-date-picker id="dpm" variant="modal" label="Select date"></k3-date-picker>

<!-- Bounds + weekday blackout -->
<k3-date-picker id="dpb" for="date" variant="docked" min-date="2026-01-01" max-date="2026-12-31"></k3-date-picker>

<!-- Range — one compact field (always modal + scroll) -->
<k3-text-field id="range" variant="outlined" label="Date range" supporting-text="yyyy-MM-dd - yyyy-MM-dd" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Open">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="calendar_today" aria-hidden="true"></span>
    <k3-date-picker-toggle for="dpr2"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-date-picker id="dpr2" range for="range"></k3-date-picker>

<!-- Range — two fields, same shared modal -->
<k3-text-field id="start" variant="outlined" label="Start date" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Start">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="calendar_today" aria-hidden="true"></span>
    <k3-date-picker-toggle for="dprl"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-text-field id="end" variant="outlined" label="End date" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="End">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="calendar_today" aria-hidden="true"></span>
    <k3-date-picker-toggle for="dprl"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-date-picker id="dprl" range for-start="start" for-end="end"></k3-date-picker>
```

```js
const dpm = document.getElementById("dpm");
document.getElementById("pick")?.addEventListener("k3-click", () => dpm?.show());
const dpb = document.getElementById("dpb");
if (dpb) {
  dpb.blackoutDates = (d) => {
    const wd = new Date(d.year, d.month - 1, d.day).getDay();
    return wd === 0 || wd === 6; // weekends
  };
}
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | string | '' | yyyy-MM-dd |
| for | string | '' | Single date, or one-field range (Du/Au) |
| for-start | string | '' | Range start field id |
| for-end | string | '' | Range end field id |
| variant | 'docked'\|'modal'\|'auto' | docked | Single date only — range always modal |
| range | boolean | false | Modal range · scroll months · OK needs both ends |
| range-start | string | '' | Range start (yyyy-MM-dd) |
| range-end | string | '' | Range end (yyyy-MM-dd) |
| layout | 'paged'\|'scroll'\|'auto' | auto | auto → scroll when range |
| months | number | 1 | Paged panes / scroll viewport hint |
| min-date | string | '' | Selectable lower bound |
| max-date | string | '' | Selectable upper bound |
| start-view | 'month'\|'year'\|'multi-year' | month | Initial calendar view |
| start-at | string | '' | Initial visible month/year |
| clearable | boolean | false | Show Clear action |
| disabled | boolean | false | Blocks open |
| label | string | '' | Dialog title |
| open | boolean | false | Open state |
| blackoutDates | (d) => boolean | — | JS predicate — blocked days |
| specialDates | (d) => boolean | — | JS predicate — highlighted days |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | (anchor?) => Promise<boolean> | Open the picker |
| hide | (commit?) => Promise<boolean> | Close; commit writes value |
| toggle | (anchor?) => Promise<boolean> | Toggle open state |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value, date, rangeStart, rangeEnd } | Draft changes |
| k3-change | { value, date, rangeStart, rangeEnd } | Confirmed with OK |
| k3-open-start | LifecycleDetail | Open begin |
| k3-open-end | LifecycleDetail | Open end |
| k3-close-start | LifecycleDetail | Close begin |
| k3-close-end | LifecycleDetail | Close end |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| surface | Dialog / popover surface |

### Related tags

- `k3-date-picker-toggle` — Invisible hit-target nested inside a clickable host.
- `k3-text-field` — M3 text field — filled · outlined · standard.
- `k3-icon-button` — Material 3 Expressive icon button.
- `k3-button` — Material 3 Expressive button.

### Accessibility

Calendar grid with selectable days. Pair with k3-date-picker-toggle on a text field. Range uses modal scroll months.

**Focus**

Focus moves into the calendar surface on open; Escape returns to the toggle / field.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Move focus in calendar grid |
| Enter / Space | Select day |
| Escape | Dismiss (close-start cancelable) |

## Scroll picker (`k3-scroll-picker`)

Scroll-wheel character columns — initials · submit · preview.

- Tags: `k3-scroll-picker`
- Import: `import '@kam3leon/k3ui/components/k3-scroll-picker'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/scroll-picker

### Usage

```html
<k3-scroll-picker length="3" value="K3U" show-preview show-submit-button></k3-scroll-picker>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| length | number | 3 | Column count |
| value | string | AAA | Initial string |
| size | xs\|sm\|md\|lg\|xl | xl | Column size (TimeScroll = xl) |
| allowed-chars | string | A–Z | Per-column charset |
| show-preview | boolean | false | Live preview label |
| show-submit-button | boolean | false | Confirm button |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| getValue | () => string | Current string |
| setValue | (next) => void | Set + emit k3-change |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { value } | Value updated |
| k3-submit | { value } | Submit pressed |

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

## Time picker (`k3-time-picker`)

Dial · keyboard · scroll wheels — 12/24h · docked or modal · min/max.

- Tags: `k3-time-picker`, `k3-time-picker-toggle`, `k3-text-field`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-time-picker'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/time-picker

### Usage

```html
<k3-text-field id="time" variant="outlined" label="Time" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Open time picker">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="schedule" aria-hidden="true"></span>
    <k3-time-picker-toggle for="tp"></k3-time-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-time-picker id="tp" for="time" variant="docked" mode="dial" format="auto"></k3-time-picker>
<!-- Modal + keyboard input -->
<k3-time-picker id="tp-kb" for="time" variant="modal" mode="input" format="12"></k3-time-picker>
<!-- Modal + scroll wheels (Compose TimeScroll) -->
<k3-time-picker id="tp-scroll" for="time" variant="modal" mode="scroll" format="12" value="09:45"></k3-time-picker>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | string | '' | HH:mm or HH:mm:ss |
| for | string | '' | Id of field to sync on OK |
| variant | 'docked'\|'modal'\|'auto' | docked | Docked anchors to `for` field |
| mode | 'dial'\|'input'\|'scroll'\|'auto' | dial | Default selection mode (scroll = TimeScroll wheels) |
| format | '12'\|'24'\|'auto' | 12 | Hour cycle |
| orientation | 'vertical'\|'horizontal'\|'auto' | vertical | Dial layout only |
| min-time | string | '' | Earliest selectable time |
| max-time | string | '' | Latest selectable time |
| show-seconds | boolean | false | Show seconds segment |
| minute-step | number | 1 | Snap minutes on dial / keyboard |
| second-step | number | 1 | Snap seconds when shown |
| disabled | boolean | false | Blocks open and interaction |
| hide-mode-toggle | boolean | false | Hide dial/keyboard toggle |
| hide-format-toggle | boolean | false | Hide 12h/24h icon toggle |
| open | boolean | false | Open state (reflect) |
| blackoutTimes | (t) => boolean | — | JS predicate — blocked times |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show(anchor?) | Promise<boolean> | Open the picker |
| hide(commit?) | Promise<boolean> | Close; commit=true writes value |
| toggle(anchor?) | Promise<boolean> | Toggle open state |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value, hour, minute, second } | Draft changes (live) |
| k3-change | { value, hour, minute, second } | Confirmed with OK |
| k3-open-start / k3-open-end | LifecycleDetail | Open |
| k3-close-start / k3-close-end | LifecycleDetail | Close |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| surface | Dialog / popover surface |

### Related tags

- `k3-time-picker-toggle` — Invisible hit-target nested inside a clickable host (icon-button, button).
- `k3-text-field` — M3 text field — filled · outlined · standard.
- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

Dial or keyboard fields with OK / Cancel. Pair with k3-time-picker-toggle on a text field.

**Focus**

Focus enters the dial, scroll wheels or input surface on open; Escape returns to the toggle / field.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys (input mode) | Adjust focused segment |
| Tab | Hour → minute → second |
| Escape | Dismiss |

