<!-- GENERATED — do not edit; npm run skills:gen -->

# Containment

Cards, dialogs, sheets, lists, menus, tables, media containers.

Index: [components.md](../components.md)

## Avatars (`k3-avatar`)

Image · initials · status badge · stacked / grid groups — sm · md · lg. LTR/RTL aware.

- Tags: `k3-avatar`
- Import: `import '@kam3leon/k3ui/components/k3-avatar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/avatar

### Usage

```html
<k3-avatar label="Ada Lovelace"></k3-avatar>
<k3-avatar src="/avatar.jpg" label="Photo"></k3-avatar>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | 'sm'\|'md'\|'lg' | md | Face size 32 · 40 · 56 |
| variant | 'filled'\|'outlined'\|'elevated' | filled | Surface |
| shape | 'circle'\|'rounded'\|'square' | circle | Corner |
| tone | 'auto'\|semantic | auto | Container color (auto from name) |
| name | string | '' | Accessible label + initials source |
| src | string | '' | Image URL |
| initials | string | '' | Override initials |
| status | online\|offline\|idle\|away\|dnd\|busy | '' | Presence badge |
| badge-icon | string | '' | Symbol inside status badge |
| interactive | boolean | false | Button face (menu trigger) |
| max | number | 0 | Group: visible avatars before +N |
| layout | 'stack'\|'grid' | stack | Group layout |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Optional overlay content |
| fallback | Custom fallback instead of initials |
| icon | Fallback icon when no name |
| badge | Custom badge (replaces status) |

### CSS parts

| Name | Description |
| --- | --- |
| face | Circle / square surface |
| image | Loaded photo |
| fallback | Initials or icon |
| badge | Status / custom badge |
| container | Group row / grid |
| count | Overflow +N chip |

### Accessibility

Use name or alt for accessible label. Status is decorative; announce presence in surrounding copy if critical.

**Focus**

Interactive faces are buttons — Tab lands on the face; Enter/Space activate.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab / Enter / Space | When interactive (button face) |

## Bubble (`k3-bubble`)

Chat row — start/end placement · body colors · image, header, footer slots.

- Tags: `k3-bubble`, `k3-avatar`
- Import: `import '@kam3leon/k3ui/components/k3-bubble'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/bubble

### Usage

```html
<k3-bubble placement="start" color="neutral">
  <k3-avatar slot="image" initials="AL"></k3-avatar>
  <span slot="header">Alex · <time datetime="12:45">12:45</time></span>
  Hello from K3ui
</k3-bubble>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| placement | 'start'\|'end' | start | Incoming vs outgoing |
| color | BubbleColor | default | Body tone |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| image | Avatar or thumbnail |
| header | Name · timestamp |
| (default) | Message body |
| footer | Status · meta |

### CSS parts

| Name | Description |
| --- | --- |
| root | Row wrapper |
| body | Bubble surface |

### Related tags

- `k3-avatar` — User avatar — image, initials, or person icon, with optional status / badge.

### Accessibility

role=group chat row. Provide meaningful header/time text in slots.

**Focus**

Presentational — focus stays on nested interactive content if any.

**Keyboard**

_N/A — Presentational row — no host keyboard handling_

## Cards (`k3-card`)

Filled · outlined · elevated — media, connected sets, pricing, horizontal, DnD.

- Tags: `k3-card`, `k3-card-set`, `k3-button`, `k3-chip`, `k3-avatar`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-card'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/card

### Usage

```html
<k3-card variant="filled">
  <k3-avatar slot="avatar" name="Daniel Maas" size="sm"></k3-avatar>
  <span slot="headline">Clay pot fair on Saturday?</span>
  <span slot="subhead">Daniel Maas · Yesterday</span>
  <k3-icon-button slot="header-actions" variant="standard" size="sm" label="More">
    <span class="ms" data-k3-icon="more_vert"></span>
  </k3-icon-button>
</k3-card>

<!-- Connected bento (outer Extra large · inner Extra small · 2dp gap) -->
<k3-card-set variant="connected" layout="grid" columns="3" label="Features">
  <k3-card variant="filled">
    <span slot="headline">Material 3 Expressive</span>
    <span>Unified visual language across surfaces.</span>
  </k3-card>
  <k3-card variant="filled">
    <span slot="headline">Custom shell</span>
  </k3-card>
  <k3-card variant="filled">
    <span slot="headline">Performance</span>
  </k3-card>
  <k3-card variant="filled" col-span="full">
    <span slot="headline">Localization</span>
  </k3-card>
</k3-card-set>

<k3-card-set layout="grid" sortable dismissible label="Cards">
  <k3-card variant="outlined" interactive media-layout="inset">
    <img loading="lazy" decoding="async" slot="media" alt="" width="640" height="360" src="…" />
    <span slot="headline">Nimbus Financial</span>
  </k3-card>
</k3-card-set>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'filled'\|'outlined'\|'elevated' | filled | Surface style |
| orientation | 'vertical'\|'horizontal' | vertical | Media at start when horizontal |
| media-layout | 'bleed'\|'inset' | bleed | Media framing |
| media-position | 'start'\|'after-header' | start | Media placement |
| actions-align | 'start'\|'end' | end | Action row alignment |
| interactive | boolean | false | Hover border morph + k3-click |
| disabled | boolean | false | Non-interactive |
| dragged | boolean | false | Sortable elevate state |
| drag-handle | boolean | false | Leading grip for sortable sets |
| dismissible | boolean | false | Swipe dismiss |
| price | string | '' | Current price text |
| price-was | string | '' | Strikethrough was-price |
| price-percent | string | '' | Percent chip text |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-click | — | When interactive |
| k3-dismiss | { source } | Swipe / menu dismiss |

### Slots

| Name | Description |
| --- | --- |
| media | Image / video header |
| avatar | Leading avatar |
| headline | Title |
| subhead | Secondary line |
| (default) | Supporting text |
| actions | Action buttons |
| header-actions | Overflow actions |
| price | Overrides price prop |
| price-was | Overrides price-was |
| price-percent | Overrides price-percent |

### CSS parts

_None._

### Related tags

- `k3-card-set` — M3 card set — groups 'k3-card' with optional connected joins, sortable
- `k3-button` — Material 3 Expressive button.
- `k3-chip` — Material 3 Expressive Chip — assist · filter · input · suggestion · status.
- `k3-avatar` — User avatar — image, initials, or person icon, with optional status / badge.
- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

Give interactive cards an accessible name via headline. Prefer real buttons in actions.

**Focus**

When interactive, Tab focuses the card; Enter/Space emit k3-click.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | When interactive |
| Enter / Space | Emit k3-click when interactive |

## Carousel (`k3-carousel`)

M3 Expressive — multi-browse · hero · uncontained · full-screen · loop + indicators.

- Tags: `k3-carousel`, `k3-carousel-item`
- Import: `import '@kam3leon/k3ui/components/k3-carousel'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/carousel

### Usage

```html
<k3-carousel
  layout="multi-browse"
  label="Landscapes"
  controls
  indicators="bottom"
  mode="loop"
>
  <k3-carousel-item label="Mountains">
    <img loading="lazy" decoding="async" src="/landscapes/mountains.jpg" alt="" />
    <span slot="label">Mountains</span>
  </k3-carousel-item>
  <k3-carousel-item label="Lake">
    <img loading="lazy" decoding="async" src="/landscapes/lake.jpg" alt="" />
    <span slot="label">Lake</span>
  </k3-carousel-item>
  <k3-carousel-item label="Forest">
    <img loading="lazy" decoding="async" src="/landscapes/forest.jpg" alt="" />
    <span slot="label">Forest</span>
  </k3-carousel-item>
</k3-carousel>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| layout | 'multi-browse'\|'uncontained'\|'hero'\|'full-screen' | multi-browse | M3 layout |
| align | 'start'\|'center' | start | Hero only |
| item-width | number | 186 | Preferred large width (px) |
| label | string | '' | Region accessible name |
| controls | boolean | false | Prev / next icon buttons |
| indicators | 'none'\|'top'\|'bottom'\|'left'\|'right' | none | Page dots position |
| mode | 'continuous'\|'loop' | continuous | End stop vs wrap |
| mouse-drag | boolean | true | Click-drag scroll |
| index | number | 0 | Focal item (set to navigate) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| prev / next | () => void | Step by one |
| goTo | (index) => void | Jump to item |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change-start | { source } | Before settle (cancelable) |
| k3-change-end | { source, index } | After settle |
| k3-change | { index } | Focal item settled |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-carousel-item children |

### CSS parts

| Name | Description |
| --- | --- |
| viewport | Padded clipping box |
| scroller | Native scroll container |
| controls | Prev / next wrapper |
| indicators | Page dots wrapper |
| dot | One page dot |

### Related tags

- `k3-carousel-item` — 'k3-carousel-item' — one masked slide of a 'k3-carousel'.

### Accessibility

Provide label on the carousel. Items should include alt text or accessible names.

**Focus**

Region is keyboard-operable — arrows step; controls are focusable buttons.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Step when focused |
| Home / End | First / last item |

## Charts (`k3-chart`)

Area · line · bar (grouped / stacked, vertical / horizontal) · donut / pie · sparkline.

- Tags: `k3-chart`
- Import: `import '@kam3leon/k3ui/components/k3-chart'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/chart

### Usage

```html
<k3-chart
  type="area"
  stacked
  variant="outlined"
  index="month"
  aria-label="Monthly revenue and expenses"
  data='[{"month":"Jan","revenue":28,"expenses":17},{"month":"Feb","revenue":32,"expenses":19}]'
  config='{"revenue":{"label":"Revenue","color":"primary","shape":"Circle"},"expenses":{"label":"Expenses","color":"tertiary","shape":"Clover4Leaf"}}'
>
  <span slot="title">Revenue vs. expenses</span>
</k3-chart>

<k3-chart type="bar" stacked layout="horizontal" index="day"
  data='[{"day":"Mon","desktop":365,"mobile":248}]'
  config='{"desktop":{"label":"Desktop","color":"primary"},"mobile":{"label":"Mobile","color":"tertiary"}}'>
</k3-chart>

<k3-chart type="donut" center-label="Visits"
  data='[{"name":"Search","value":3180},{"name":"Direct","value":2140}]'>
</k3-chart>

<k3-chart type="sparkline" sparkline-variant="area" interactive
  data="[12,18,15,24,30]" aria-label="Weekly trend">
</k3-chart>
```

```js
const chart = document.querySelector('k3-chart');
chart.valueFormatter = (n) => n.toLocaleString();
chart.addEventListener('k3-chart-select', (e) => console.log(e.detail));
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| type | 'area'\|'line'\|'bar'\|'donut'\|'pie'\|'sparkline' | area | Plot kind |
| layout | 'vertical'\|'horizontal' | vertical | Bar orientation |
| stacked | boolean | false | Stack series; off + multi series = grouped bars |
| data | JSON array | [] | Rows, donut slices, or sparkline numbers |
| config | JSON object | {} | Series label / color role / shape / dashed |
| index | string | label | Category field on each row |
| series | JSON string[] | [] | Explicit series order |
| hidden-series | JSON string[] | [] | Series toggled off |
| variant | 'plain'\|'outlined'\|'filled' | plain | Chrome |
| curve | 'monotone'\|'linear'\|'step' | monotone | Line / area interpolation |
| height | number | 0 | Plot height px (0 = type default) |
| gradient | boolean | true | Area fill fade |
| show-dots | boolean | false | Resting point markers |
| marker | 'dot'\|'shape' | dot | Point marker style |
| show-grid | boolean | true | Grid lines |
| show-x-axis | boolean | true | Category labels |
| show-y-axis | boolean | true | Value labels |
| show-tooltip | boolean | true | Pointer / keyboard readout |
| show-values | boolean | false | Numeric labels on bars |
| show-legend | boolean | true | Series legend |
| legend-interactive | boolean | true | Legend hides / isolates series |
| legend-marker | 'shape'\|'dot'\|'line' | shape | Legend swatch |
| legend-align | 'start'\|'center'\|'end' | start | Legend alignment |
| radius | number | 8 | Bar cap radius px |
| bar-gap | number | 4 | Gap between grouped bars px |
| size | number | 220 | Donut / pie diameter px |
| thickness | number | 28 | Donut ring thickness px |
| pad-angle | number | 0 | Extra slice gap degrees |
| corner-radius | number | 6 | Slice corner radius px |
| center-label | string | '' | Donut center caption |
| center-value | string | '' | Donut center value override |
| static-center | boolean | false | Keep total in the hole |
| sparkline-variant | 'area'\|'line'\|'bar' | area | Sparkline style |
| interactive | boolean | false | Sparkline scrubbing |
| color | string | primary | Sparkline role or CSS color |
| motion | 'expressive'\|'standard'\|'fluid'\|'none' | expressive | Transitions |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-chart-active | { index, label, values } | While scrubbing |
| k3-chart-select | { index, label, values } | Click or Enter |
| k3-hidden-series | { hidden } | Legend toggle |

### Slots

| Name | Description |
| --- | --- |
| title | Heading above the plot |
| description | Supporting text |

### CSS parts

| Name | Description |
| --- | --- |
| frame | Outer chrome |
| plot | Focusable plot |
| legend | Series toggles |
| tooltip | Floating readout |

### Accessibility

Give the plot an aria-label. The screen-reader table lists every category and series. Legend buttons use aria-pressed.

**Focus**

Tab focuses the plot. Arrow keys, Home and End scrub points; Enter selects; Escape clears.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Scrub categories or slices |
| Home / End | First / last point |
| Enter / Space | Select active point |
| Escape | Clear scrub |

## Code block (`k3-codeblock`)

Dark code panel — tabs · copy/download · Show code expand · custom highlighter (JetBrains Mono).

- Tags: `k3-codeblock`
- Import: `import '@kam3leon/k3ui/components/k3-codeblock'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/codeblock

### Usage

```html
<k3-codeblock collapsible collapsed-height="160">
  <pre data-label="HTML"><code class="language-html">&lt;k3-button variant="filled"&gt;Save&lt;/k3-button&gt;</code></pre>
  <pre data-label="TypeScript"><code class="language-typescript">import { K3UI } from "k3ui";</code></pre>
  <pre data-label="CSS"><code class="language-css">.a { color: red; }</code></pre>
</k3-codeblock>

<!-- Single sample -->
<k3-codeblock label="PHP" language="php">
<pre><code>&lt;?php echo "Bonjour $name"; ?&gt;</code></pre>
</k3-codeblock>

<!-- theme="material" = M3 adaptive · default = dark panel -->
<k3-codeblock language="js" theme="material" code="const x = 1;"></k3-codeblock>
```

```js
import { syntax } from 'k3ui';
syntax.highlight('SELECT 1', 'mysql'); // escaped HTML with token spans
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Single-sample tab title (falls back to language) |
| language | string | '' | Language id or alias — html, php, sql, c++, c#, react… |
| index | number | 0 | Active sample when several slotted <pre> blocks |
| theme | 'dark'\|'material'\|'okaidia' | dark | Token colours — dark panel (default), M3 adaptive, or okaidia alias |
| show-copy | boolean | true | Copy icon button in the chrome |
| show-download | boolean | true | Download icon button in the chrome |
| collapsible | boolean | false | Faded preview + Show code |
| collapsed-height | number | 150 | Preview height when collapsed |
| expanded | boolean | false | Full sample visible when collapsible |
| show-toolbar | boolean | true | Tabs / language chrome |
| code | string | '' | Source when no slot (single sample) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-copy | { text } | Copy succeeded |
| k3-tab | { index } | Active sample tab changed |

### Slots

| Name | Description |
| --- | --- |
| (default) | One or more <pre data-label="…"><code class="language-…"> |

### CSS parts

| Name | Description |
| --- | --- |
| shell | Outer layout |
| header | Tabs chrome + actions |
| panel | Dark rounded code surface |
| tabs | Title k3-tabs |
| actions | Copy / Download cluster |
| copy · download | Icon buttons |
| content | Highlighted pre/code |

### Accessibility

Code remains selectable text. Announce expand state when collapsible toggles.

**Focus**

Tab moves through language tabs and copy / download / expand controls.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | Tabs + copy / download / expand controls |
| Enter / Space | Activate focused control |

## Command palette (`k3-command-palette`)

Searchable action list — Ctrl+K · emphasized rows · kbd shortcuts.

- Tags: `k3-command-palette`, `k3-dialog`, `k3-list-item`, `k3-kbd`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-command-palette'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/command-palette

### Usage

```html
<k3-command-palette id="palette" placeholder="Jump to…">
  <k3-list-item value="buttons" interactive emphasized>
    <span slot="headline">Buttons</span>
    <k3-kbd slot="trailing" keys="G B" size="sm"></k3-kbd>
  </k3-list-item>
</k3-command-palette>
<k3-button variant="filled" onclick="document.getElementById('palette').show()">
  Open · Ctrl+K
</k3-button>
```

```js
const palette = document.getElementById('palette');
palette.items = [
  { value: 'home', label: 'Home', icon: 'home', shortcut: 'Alt+H', group: 'Actions' },
  { value: 'list', label: 'Lists', icon: 'list', group: 'Containment' },
];
palette.addEventListener('k3-command-select', (e) => console.log(e.detail.value));
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false | Mirrors underlying k3-dialog open |
| placeholder | string | '' | Search field placeholder |
| empty-text | string | '' | Empty-state copy |
| items | CommandPaletteItem[] | null | JS-driven rows (rebuilds light DOM) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Open dialog + focus search |
| hide | (source?) => Promise<boolean> | Close dialog |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-command-select | { value, item? } | Row chosen |
| k3-command-close | { source } | Dialog closed |

### Slots

| Name | Description |
| --- | --- |
| (default) | `k3-list-item` rows (+ optional group labels) |

### CSS parts

| Name | Description |
| --- | --- |
| search | Search row (dialog headline) |
| input | Search input |
| results | Results mount in dialog body |
| empty | No-match message |

### Related tags

- `k3-dialog` — Material 3 Dialog — basic + fullscreen (adaptive).
- `k3-list-item` — M3 / M3 Expressive list item.
- `k3-kbd` — Keyboard key / chord display — pnpm.io / DocSearch keycaps (20×20 min).
- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Content pane (`k3-content-pane`)

Scrollable surface for primary content — shape, elevation, optional pad.

- Tags: `k3-content-pane`
- Import: `import '@kam3leon/k3ui/components/k3-content-pane'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/content-pane

### Usage

```html
<k3-content-pane shape="extra-large" scrollable elevated>
  Scrollable body content
</k3-content-pane>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| shape | ContentPaneShape | extra-large | Corner shape token |
| scrollable | boolean | true | Scrollable body (edge scrollbar) |
| elevated | boolean | false | Optional elevation level1 |

### Events

_No custom events_

### Slots

| Name | Description |
| --- | --- |
| (default) | Pane body (padding on inner) |

### CSS parts

_No exported parts_

### Accessibility

_N/A — Expose structure via surrounding landmarks and labels_

**Focus**

_N/A — Non-interactive surface — slotted controls own focus_

**Keyboard**

_N/A — Scrollport — no host keyboard API_

## Cover flow (`k3-coverflow`)

3D covers turning towards the centre — endless loop, reflection, lightbox, link or flip.

- Tags: `k3-coverflow`, `k3-coverflow-item`
- Import: `import '@kam3leon/k3ui/components/k3-coverflow'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/coverflow

### Usage

```html
<!-- Lightbox: the centred cover opens its href in a viewer (scrim, arrows, Esc) -->
<k3-coverflow label="Gallery" lightbox arrows bullets>
  <k3-coverflow-item href="big/dunes.webp"><img src="dunes.webp" alt="Desert dunes" /></k3-coverflow-item>
  <k3-coverflow-item href="big/aurora.webp"><img src="aurora.webp" alt="Northern lights" /></k3-coverflow-item>
  <k3-coverflow-item href="/albums/3"><img src="3.webp" alt="Album 3" /></k3-coverflow-item>
</k3-coverflow>

<!-- Plain links (no lightbox attribute) -->
<k3-coverflow label="Albums">
  <k3-coverflow-item href="/albums/1"><img src="1.webp" alt="Album 1" /></k3-coverflow-item>
</k3-coverflow>

<!-- Vertical: stacked top to bottom (↑ ↓, vertical drag and wheel) -->
<k3-coverflow label="Vertical gallery" orientation="vertical" arrows bullets
  style="--k3-coverflow-item-width: 18rem; --k3-coverflow-item-height: 11rem; --k3-coverflow-height: 32rem">
  <k3-coverflow-item href="big/aurora.webp"><img src="aurora.webp" alt="Northern lights" /></k3-coverflow-item>
  <k3-coverflow-item href="big/forest.webp"><img src="forest.webp" alt="Misty forest" /></k3-coverflow-item>
</k3-coverflow>

<!-- Slide: no 3D, a flat row where the centred cover grows (also orientation="vertical") -->
<k3-coverflow label="Products" effect="slide" active-scale="1.4" arrows bullets>
  <k3-coverflow-item href="/p/1"><img src="p1.webp" alt="Product 1" /></k3-coverflow-item>
  <k3-coverflow-item href="/p/2"><img src="p2.webp" alt="Product 2" /></k3-coverflow-item>
</k3-coverflow>

<!-- Flip, edge to edge -->
<k3-coverflow label="Cards" full-width bullets no-reflection>
  <k3-coverflow-item flip>
    <img src="front.webp" alt="Card" />
    <img slot="back" src="back.webp" alt="" />
  </k3-coverflow-item>
</k3-coverflow>
```

```js
const flow = document.querySelector('k3-coverflow');
flow.addEventListener('k3-change', (e) => console.log('centred', e.detail.index));
flow.goTo(3); // also: flow.next(), flow.prev(), flow.index = 3
flow.open(); // lightbox on the centred cover — flow.close()
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Region accessible name |
| index | number | 0 | Centred cover (set to navigate) |
| mode | 'loop'\|'bounded' | loop | Endless ring vs stop at the ends |
| orientation | 'horizontal'\|'vertical' | horizontal | Vertical: stacked top to bottom, ↑ ↓, no reflection |
| effect | 'coverflow'\|'slide' | coverflow | Slide: flat row, the centred cover grows |
| active-scale | number | 1.4 | Slide: scale of the centred cover |
| angle | number | 60 | Side rotation (deg) |
| gap | number | 0.72 | Centre → first side cover (× width) |
| spacing | number | 0.24 | Between side covers (× width) |
| depth | number | 0.62 | Side covers depth (× width) |
| visible | number | 4 | Side covers per side |
| no-reflection | boolean | false | Hide the mirror reflection |
| wheel | boolean | false | Vertical wheel also navigates |
| arrows | boolean | false | Previous / next buttons on the sides |
| bullets | boolean | false | Bullets — active one 3× wider, follows the motion |
| full-width | boolean | false | Side covers reach the container edges (top / bottom when vertical) |
| lightbox | boolean | false | Link covers open their image in a viewer |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| prev / next | () => void | Step by one |
| goTo | (index) => void | Centre a cover |
| open / close | (index?) => void | Lightbox |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { index } | A new cover is centred |
| k3-open / k3-close | { index } | Lightbox opened / closed |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-coverflow-item children |

### CSS parts

| Name | Description |
| --- | --- |
| viewport | Clipping, perspective, gestures |
| stage | 3D stage |
| arrow · arrow-prev · arrow-next | Side buttons |
| bullets · bullet | Bullet row · each bullet |
| lightbox · lightbox-image · lightbox-button | Viewer layer, image, buttons |

### Related tags

- `k3-coverflow-item` — 'k3-coverflow-item' — one cover of a 'k3-coverflow'.

### Accessibility

Set label on the host. Cover images need alt; flip backs need readable content.

**Focus**

Arrow keys step covers; Escape closes the lightbox.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow keys | Step covers |
| Escape | Close lightbox |

## Divider (`k3-divider`)

Hairline separator — plain, inset, vertical, or middle title (Shop Now).

- Tags: `k3-divider`
- Import: `import '@kam3leon/k3ui/components/k3-divider'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/divider

### Usage

```html
<k3-divider></k3-divider>
<k3-divider inset></k3-divider>
<k3-divider size="lg">Shop Now</k3-divider>
<k3-divider label="Browse" size="xl" align="center"></k3-divider>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| inset | boolean | false | Indent the hairline / labeled row |
| vertical | boolean | false | Vertical hairline (ignores labeled title) |
| label | string | '' | Middle title (or use default slot) |
| size | 'sm'\|'md'\|'lg'\|'xl' | md | Title typography — xl = display-small |
| align | 'start'\|'center'\|'end' | center | Title placement between lines |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Title when label is empty |

### CSS parts

| Name | Description |
| --- | --- |
| line | Hairline segment(s) |
| label | Middle title |

### Accessibility

Labeled dividers expose role=separator and an accessible name from label or slotted text. Plain hairlines are decorative.

**Focus**

Presentational — the host is not a tab stop.

**Keyboard**

_N/A — Presentational separator — not focusable_

## Expansion panel (`k3-accordion`)

Accordion panels — lifecycle expand/collapse.

- Tags: `k3-accordion`, `k3-expansion-panel`
- Import: `import '@kam3leon/k3ui/components/k3-accordion'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/expansion-panel

### Usage

```html
<k3-accordion>
  <k3-expansion-panel>
    <span slot="header">Section 1</span>
    <span slot="supporting">Details</span>
    <p slot="content">First panel body.</p>
  </k3-expansion-panel>
  <k3-expansion-panel>
    <span slot="header">Section 2</span>
    <p slot="content">Exclusive when multi is off.</p>
  </k3-expansion-panel>
</k3-accordion>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false | Expanded state |
| disabled | boolean | false | No toggle |
| toggle-position | 'start'\|'end' | start | Chevron side |
| hide-toggle | boolean | false | Hide chevron |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-expand-start | cancelable | Before open |
| k3-expand-end | — | After open motion |
| k3-collapse-start | cancelable | Before close |
| k3-collapse-end | — | After close motion |

### Slots

| Name | Description |
| --- | --- |
| header | Title |
| supporting | Subtitle |
| content | Body (alias default) |
| actions | Trailing header actions |

### CSS parts

_None._

### Related tags

- `k3-expansion-panel` — Single expand/collapse surface — pair panels in 'k3-accordion' for exclusive mode.

### Accessibility

Header button names the region; content lives in role=region.

**Focus**

Header is a single button with aria-expanded and aria-controls on the region.

**Keyboard**

| Key | Action |
| --- | --- |
| Header | Button toggles open |

## Lists (`k3-list`)

M3 Expressive — standard · segmented · emphasized · selection · expand · swipe-reveal · DnD.

- Tags: `k3-list`, `k3-list-item`, `k3-divider`, `k3-checkbox`, `k3-radio`, `k3-switch`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-list'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/list

### Usage

```html
<!-- Segmented · single-select -->
<k3-list variant="segmented" selection="single" label="Folders">
  <k3-list-item value="inbox" leading="icon">
    <span slot="leading" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="inbox" aria-hidden="true"></span>
    <span slot="headline">Inbox</span>
    <span slot="trailing" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="chevron_right" aria-hidden="true"></span>
  </k3-list-item>
  <k3-list-item value="sent" leading="icon" selected>
    <span slot="leading" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="send" aria-hidden="true"></span>
    <span slot="headline">Sent</span>
  </k3-list-item>
</k3-list>

<!-- Swipe to reveal (auto-enables swipe-actions) -->
<k3-list variant="segmented" label="Mail">
  <k3-list-item leading="icon" interactive>
    <span slot="leading" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="mail" aria-hidden="true"></span>
    <span slot="headline">Design review</span>
    <k3-icon-button slot="trailing-actions" variant="tonal" size="sm" label="Archive">
      <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="archive" aria-hidden="true"></span>
    </k3-icon-button>
    <k3-icon-button slot="trailing-actions" variant="filled" size="sm" label="Delete">
      <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="delete" aria-hidden="true"></span>
    </k3-icon-button>
    <k3-icon-button slot="trailing" variant="standard" size="sm" label="More">
      <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="more_vert" aria-hidden="true"></span>
    </k3-icon-button>
  </k3-list-item>
</k3-list>

<!-- Multi-select · hide indicator -->
<k3-list selection="multiple" hide-selection-indicator>
  <k3-list-item value="a"><span slot="headline">Alpha</span></k3-list-item>
  <k3-list-item value="b" selected><span slot="headline">Beta</span></k3-list-item>
</k3-list>

<!-- Material 3 Expressive expand — standard (continuous) or segmented + exclusive -->
<k3-list variant="standard">
  <k3-list-item expandable>
    <span slot="headline">Section</span>
    <div slot="expand">Details in the same row surface</div>
  </k3-list-item>
</k3-list>

<k3-list variant="segmented" accordion>
  <k3-list-item expandable expanded>
    <span slot="headline">Open</span>
    <div slot="expand">Exclusive: one row open</div>
  </k3-list-item>
  <k3-list-item expandable>
    <span slot="headline">Closed</span>
    <div slot="expand">…</div>
  </k3-list-item>
</k3-list>

<!-- Folder — nested list in slot items -->
<k3-list variant="segmented">
  <k3-list-item open>
    <span slot="headline">Folder</span>
    <k3-list slot="items">
      <k3-list-item interactive><span slot="headline">Child</span></k3-list-item>
    </k3-list>
  </k3-list-item>
</k3-list>

<!-- Dividers (standard only) -->
<k3-list variant="standard">
  <k3-list-item><span slot="headline">Item 1</span></k3-list-item>
  <k3-divider inset></k3-divider>
  <k3-list-item><span slot="headline">Item 2</span></k3-list-item>
</k3-list>

<!-- Action rows -->
<k3-list variant="segmented">
  <k3-list-item href="https://m3.material.io" target="_blank" rel="noopener">
    <span slot="headline">Material 3</span>
  </k3-list-item>
  <k3-list-item href="/docs" disabled><span slot="headline">Disabled</span></k3-list-item>
</k3-list>

<!-- Multi-select · density -->
<k3-list variant="segmented" multi density="-3" label="Tags">
  <k3-list-item value="a"><span slot="headline">Alpha</span></k3-list-item>
  <k3-list-item value="b" disabled selected><span slot="headline">Beta</span></k3-list-item>
</k3-list>
```

```js
const tags = document.querySelector('k3-list[label="Tags"]');
tags.addEventListener('k3-select-start', (e) => {
  if (!confirm('Change selection?')) e.preventDefault();
});
tags.addEventListener('k3-change', () => console.log(tags.value));
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'standard'\|'segmented' | segmented | Continuous vs M3 Expressive gaps — inherited density="-1…-3" shortens rows 4 dp per step |
| selection | 'none'\|'single'\|'multiple'\|'switch' | none | Child selection mode |
| multi | boolean | false | Promotes none / single to multiple |
| hide-selection-indicator | boolean | false | Keep selected surface without chrome (indicator otherwise replaces trailing content) |
| value | string\|string[]\|null | — | Read-only — selected (enabled) value(s) |
| accordion | boolean | false | Exclusive expand |
| embedded | boolean | false | Nested under expandable header |
| elevated | boolean | false | Elevated surface |
| emphasized | boolean | false | Title-medium emphasized typography (syncs to items) |
| sortable | boolean | false | Drag reorder |
| dismissible | boolean | false | Swipe dismiss + a11y menu |
| label | string | '' | Accessible name |
| disabled | boolean | false | On k3-list-item |
| selected | boolean | false | On k3-list-item |
| interactive | boolean | false | On k3-list-item |
| expandable | boolean | false | On k3-list-item |
| expanded | boolean | false | On k3-list-item |
| open | boolean | false | On k3-list-item — alias of expanded |
| swipe-actions | boolean | false | On k3-list-item — swipe-to-reveal (auto when action slots have content) |
| reveal-threshold | number | 0.28 | On k3-list-item — snap-open fraction of width |
| dismiss-threshold | number | 0.35 | On k3-list-item — dismiss fraction when dismissible |
| leading | ''\|'icon'\|'avatar'\|'image'\|'video' | '' | On k3-list-item — detected from the slot when empty |
| lines | 'one'\|'two'\|'three'\|'auto' | auto | On k3-list-item |
| href | string | '' | On k3-list-item — action row (link) |
| target | string | '' | On k3-list-item — link target (with href) |
| rel | string | '' | On k3-list-item — link relationship (with href) |
| download | string | — | On k3-list-item — download file name (with href) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-select-start | { item, value, selected } | Cancelable — before a selection change |
| k3-select | { item, value, selected, values } | Row activated in a selection list |
| k3-change | { value, values } | Selection changed |
| k3-select-end | { item, value, selected, values } | After a selection change |
| k3-expand | { expanded, item } | Row expanded / collapsed (user) |
| k3-expand-start · k3-collapse-start | { source, item } | Before expand / collapse (cancelable when source = user) |
| k3-expand-end · k3-collapse-end | { source, item } | After the expand motion |
| k3-reveal | { open, side? } | On k3-list-item — swipe-reveal open / close |
| k3-dismiss | { value, source } | Item dismissed |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-list-item children · k3-divider / hr (standard) |
| leading · start · icon · leading-icon | On k3-list-item — icon, avatar, image, video |
| overline · headline · supporting · supporting-text | On k3-list-item — text lines |
| trailing · end · trailing-icon · trailing-supporting-text · meta | On k3-list-item — trailing content |
| leading-actions | On k3-list-item — swipe-reveal pane (start) |
| trailing-actions | On k3-list-item — swipe-reveal pane (end) |
| expand · content · items | On k3-list-item — revealed body (nested k3-list = folder) |
| toggle-icon | On k3-list-item — custom expand icon |

### CSS parts

_None._

### Related tags

- `k3-list-item` — M3 / M3 Expressive list item.
- `k3-divider` — Divider — horizontal (default) or vertical hairline.
- `k3-checkbox` — M3 Checkbox — 18dp box · Material Symbols check / remove · Material 3 Expressive check-in.
- `k3-radio` — Radio — outer 20dp / inner 12dp · stroke 2px (= checkbox).
- `k3-switch` — M3 Switch — track 52×32, handle 16 (off) / 24 (on).
- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

Provide label on the list. Selection indicators must stay visible unless hide-selection-indicator.

**Focus**

Arrow keys move among interactive items; Enter/Space activate or toggle.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow / Home / End | Move among interactive items |
| Enter / Space | Activate / toggle selection |

## Menus (`k3-menu`)

Vertical Expressive · baseline · standard / vibrant · gaps · density 0…−3. Enter/exit: opacity (spatial-fast) from the trigger; submenus match after placement.

- Tags: `k3-menu`, `k3-menu-item`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-menu'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/menu

### Usage

```html
<k3-menu>
  <k3-button slot="trigger" variant="tonal">Open</k3-button>
  <k3-menu-item>Edit</k3-menu-item>
  <k3-menu-item>Share</k3-menu-item>
</k3-menu>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open | boolean | false | Visibility |
| variant | 'vertical'\|'baseline' | vertical | Chrome / gaps |
| position | 'bottom-*'\|'top-*'\|'end-*'\|'start-*' | bottom-start | Panel vs trigger (side = nav-rail) |
| color | 'standard'\|'vibrant' | standard | Surface tint |
| density | 0 \| -1 \| -2 \| -3 | 0 | M3 list density (item height 48→32) |
| dismiss-ignore | string (CSS selectors) | '' | Owners that toggle the menu (e.g. #nav-rail) |
| open-on | 'click'\|'hover' | click | Trigger interaction |
| close-on-select | boolean | true | Hide after item select |
| connected | boolean | false | Join items into one surface |
| checkable | boolean | false | On k3-menu-item — leading check when selected |
| header | boolean | false | On k3-menu-item — section title (no hover / state layer) |
| divider | boolean \| 'gap' | false | On k3-menu-item — hairline or gap surface split |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Open |
| hide | (source?) => Promise<boolean> | Close |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-menu-item (item · divider · header) / k3-menu-group |
| trigger | Optional opener |
| item › supporting-text | Second line under label (M3 OK — no nested buttons/switches) |
| item › icon | Leading icon |
| item › trailing | End meta (badge, etc.) |
| item › submenu | Nested flyout items |

### CSS parts

_None._

### Related tags

- `k3-menu-item` — M3 menu item — leading icon, shortcut, supporting text, selected,
- `k3-button` — Material 3 Expressive button.

### Accessibility

Trigger needs an accessible name. Supporting text is plain — never nest buttons or switches.

**Focus**

Opening focuses the panel without highlighting an item; arrows move; Escape closes.

**Keyboard**

| Key | Action |
| --- | --- |
| ↓ ↑ Enter Space | Open from trigger / navigate items |
| Home / End | First / last item |
| → / Enter | Open submenu |
| ← / Escape | Close level |

## Quote (`k3-quote`)

Material You citation — concave author chip · corner placement · inset or tab.

- Tags: `k3-quote`
- Import: `import '@kam3leon/k3ui/components/k3-quote'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/quote

### Usage

```html
<k3-quote author="Naruto Uzumaki">
  Hard work is worthless for those that don't believe in themselves.
</k3-quote>

<k3-quote author="Alex" chip="tab">
  Outside tab — card-colored overhang (inset inverted).
</k3-quote>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| author | string | '' | Name (or slot author) |
| job-title | string | '' | Subtitle (or slot role); legacy attr role |
| corner | 'bottom-end'\|'bottom-start'\|'top-end'\|'top-start' | bottom-end | Author chip corner |
| chip | 'inset'\|'tab' | inset | Carved fillets vs protruding tab |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Citation body |
| author | Overrides author prop |
| role | Overrides job-title / role prop |

### CSS parts

| Name | Description |
| --- | --- |
| root | Outer wrapper (role=figure) |
| card | Surface card |
| body | blockquote |
| author-anchor | Chip positioning host |
| author | Author chip |
| name | Author name |
| role | Job title |
| fillet-a | SVG fillet A (inset) |
| fillet-b | SVG fillet B (inset) |

### Accessibility

Host uses role=figure; citation body is a blockquote. Author and role text stay in the chip — keep them readable.

**Focus**

Presentational — focus stays on nested interactive content if any; the host itself is not a control.

**Keyboard**

_N/A — Presentational — no host keyboard handlers_

## Sheets (`k3-sheet`)

Bottom multi-height · side docked / modal — 48 dp handle, M3 anchors (56 dp / 125 dp/s).

- Tags: `k3-sheet`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-sheet'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/sheet

### Usage

```html
<k3-button id="open">Open sheet</k3-button>
<k3-sheet id="sheet" placement="bottom" modal>
  <span slot="headline">Sheet</span>
  Opens partially expanded — drag up to expand.
  <k3-button slot="actions" variant="filled">Done</k3-button>
</k3-sheet>

<k3-sheet id="sheet-skip" placement="bottom" modal skip-partially-expanded>
  <span slot="headline">Skip partial</span>
  Opens fully expanded.
</k3-sheet>

<k3-sheet id="sheet-side" placement="side" side="end" modal detached>
  <span slot="headline">Detached side</span>
  16dp inset · all corners.
  <k3-button slot="actions" variant="tonal">Done</k3-button>
</k3-sheet>
```

```js
document.getElementById('open').addEventListener('click', () => {
  document.getElementById('sheet').show();
});
document.getElementById('sheet').addEventListener('k3-value-change', (e) => {
  if (e.target !== e.currentTarget) return;
  console.log(e.detail.value);
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| placement | 'bottom'\|'side' | bottom | Sheet type |
| side | 'start'\|'end' | end | Side sheet edge |
| width | 'standard'\|'full' | standard | Bottom: M3 max 640dp centered · full = edge-to-edge |
| modal | boolean | true | Scrim + trap |
| detached | boolean | false | Modal only — 16dp inset · all corners |
| close-action | boolean | true | Trailing close icon (LTR/RTL end) |
| value | 'hidden'\|'partially-expanded'\|'expanded' | hidden | Bottom height anchors · side: hidden\|expanded |
| open | boolean | false | Mirrors value ≠ hidden |
| peek-height | number | 0 | Partial height px (0 = min(content, 50vh)) |
| skip-partially-expanded | boolean | false | show() → expanded |
| skip-hidden-state | boolean | false | No hidden anchor (collapse → partial) |
| rail-attached | boolean | false | Nav-rail extension — no body portal, under rail |
| draggable | boolean | true | Bottom: snap anchors · side: dismiss |
| dismiss-threshold | number | 56 | Next-anchor / dismiss position (dp) |
| dismiss-velocity | number | 0.125 | Fling px/ms (125dp/s) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Open (partial or expanded) |
| hide | (source?) => Promise<boolean> | Close (or partial if skip-hidden) |
| setValue | (value, source?) => Promise<boolean> | Cancelable height / visibility |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-value-change | { value, source } | Cancelable before settle |
| k3-open-start / k3-open-end | LifecycleDetail | Open |
| k3-close-start / k3-close-end | LifecycleDetail | Close |
| k3-drag-start / k3-drag / k3-drag-end | DragDetail | Pointer drag |

### Slots

| Name | Description |
| --- | --- |
| headline | Title |
| (default) | Body |
| actions | Buttons |

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

Provide a headline. Keep the drag handle for height changes and dismiss; offer an explicit close action.

**Focus**

Modal sheets trap focus; restore focus to the opener on close. Focus under a partial sheet expands it.

**Keyboard**

| Key | Action |
| --- | --- |
| Escape | Dismiss when modal |
| Tab | Focus trap inside sheet |

## Split pane (`k3-split-pane`)

Dual-view layout with a movable drag handle (Material 3 Expressive).

- Tags: `k3-split-pane`
- Import: `import '@kam3leon/k3ui/components/k3-split-pane'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/split-pane

### Usage

```html
<k3-split-pane value="40" detents="0 25 50 75 100" wrap-detents>
  <div slot="start">Start pane</div>
  <div slot="end">End pane</div>
</k3-split-pane>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | number | 50 | Start pane size (%) |
| min | number | 0 | Minimum value |
| max | number | 100 | Maximum value |
| step | number | 1 | Keyboard step (no detents) |
| overshoot-limit | number | 4 | Rubber-band overshoot |
| detents | number[] / string | [] | Snap percentages |
| wrap-detents | boolean | false | Cycle detents on Enter/dblclick |
| orientation | 'horizontal'\|'vertical'\|'auto' | horizontal | Layout |
| label | string | 'Resize panes' | aria-label on separator |
| disabled | boolean | false | Lock handle |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| collapse() | void | Snap to min |
| expand() | void | Snap to max |
| snapToValue(value) | void | Snap to value / nearest detent |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| beforeinput | cancelable InputEvent | Before value changes |
| input | InputEvent | Value changing |
| change | Event | Value committed |
| k3-input | { value } | Value changing |
| k3-change | { value } | Value committed |

### Slots

| Name | Description |
| --- | --- |
| start | Start / top pane |
| end | End / bottom pane |

### CSS parts

_None._

### Accessibility

role=separator with aria-orientation, aria-valuemin/max/now/text, aria-controls on the start pane.

**Focus**

Focus lands on the separator (role=separator) — arrows, Home, End, Enter/Space cycle detents.

**Keyboard**

| Key | Action |
| --- | --- |
| ← / → | Nudge (horizontal) or detent step |
| ↑ / ↓ | Nudge (vertical) or detent step |
| Home / End | Min / max |
| Enter / Space | Next detent |

## Tables (`k3-table`)

Data table — sort, select, sticky columns, paging, virtualization. Plus material.io presentation.

- Tags: `k3-table`, `k3-checkbox`
- Import: `import '@kam3leon/k3ui/components/k3-table'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/table

### Usage

```html
<k3-table
  columns="Name, Role, Status"
  align="start,start,end"
  rows='[["Ada","Lead","Available"],["Grace","Engineer","Available"]]'
  sortable
  select="multiple"
  sticky-header
  sticky-cols="1"
  page-size="10"
></k3-table>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'outlined'\|'filled'\|'plain' | outlined | Frame style |
| density | 'default'\|'compact' | default | Row height 52 / 40 |
| columns | string | '' | CSV headers (generated mode) |
| rows | string (JSON) | '' | JSON string[][] |
| align | string | '' | CSV start\|end\|center |
| caption | string | '' | Optional caption |
| sortable | boolean | false | Client sort on generated headers |
| sort-column | number | -1 | Active data column index |
| sort-direction | 'asc'\|'desc'\|'none' | none | Sort direction |
| select | 'none'\|'single'\|'multiple' | none | Row selection (+ checkbox col) |
| sticky-header | boolean | false | Freeze thead while scrolling |
| sticky-cols | number | 0 | Freeze first N columns |
| page | number | 1 | 1-based page (with page-size) |
| page-size | number | 0 | Rows per page · 0 = all |
| virtual | boolean | false | Windowed rows for large sets |
| hide-pagination | boolean | false | Hide built-in pager (use slot footer) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-sort-change | { column, direction } |  |
| k3-change | { selected, indices } — selection |  |
| k3-page-change | { page, pageSize } |  |

### Slots

| Name | Description |
| --- | --- |
| (default) | Native <table> when columns empty |
| footer | Custom pager / tools |

### CSS parts

_None._

### Related tags

- `k3-checkbox` — M3 Checkbox — 18dp box · Material Symbols check / remove · Material 3 Expressive check-in.

### Accessibility

Use th scope / caption. Status chips need text, not color alone.

**Focus**

Focus follows native links and controls inside cells.

**Keyboard**

_N/A — Native table / generated cells — no host keyboard API_

## Timetable (`k3-timetable`)

Weekly schedule — day-count 5 or 7, week-start, locale clock, category filters.

- Tags: `k3-timetable`
- Import: `import '@kam3leon/k3ui/components/k3-timetable'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/timetable

### Usage

```html
<k3-timetable
  day-count="5"
  week-start="monday"
  start-hour="5"
  end-hour="13"
  time-format="auto"
  filter="tabs"
  categories='[
    {"id":"bodybuilding","label":"Bodybuilding","color":"#ffe082"},
    {"id":"yoga","label":"Yoga","color":"#c8e6c9"},
    {"id":"fitness","label":"Fitness","color":"#f8bbd0"}
  ]'
  events='[
    {"title":"Yoga","day":"monday","start":"5:00","end":"6:00","category":"yoga","instructor":"Dr. Becca Adkins"},
    {"title":"Fitness","day":"monday","start":"6:00","end":"7:00","category":"fitness","instructor":"Dr. Sandra Rusell"}
  ]'
></k3-timetable>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| day-count | 0 \| 5 \| 7 | 0 | 5 = Mon–Fri · 7 = full week (+ Sat/Sun); 0 = use days CSV |
| days | string (CSV) | Sun–Thu / Mon–Fri | Weekday keys when day-count is 0; empty uses week-start defaults |
| week-start | 'sunday'\|'monday' | sunday | First column · reorders days (incl. weekend for day-count 7) |
| start-hour | number | 5 | Configured window start (0–23); expands if events start earlier |
| end-hour | number | 13 | Configured window end (0–24); expands if events end later |
| hour-step | 1 \| 0.5 \| 0.25 | 1 | Hour axis step |
| time-format | 'auto'\|'12'\|'24' | auto | auto: en → 12h am/pm · fr → 24h |
| filter | 'tabs'\|'none' | tabs | Category filter chrome |
| filter-value | string | all | Active filter (all or category id) |
| events | string (JSON) | '' | TimetableEvent[] — title, day, start, end, category… |
| categories | string (JSON) | '' | TimetableCategory[] — id, label, color, labelKey |
| label | string | '' | Accessible region name |
| density | 'default'\|'compact' | default | Row height preset |
| variant | 'outlined'\|'filled' | outlined | Frame style |
| row-height | number | 0 | Hour row height in px (0 = density) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-filter-change | { value } | Filter tab selected |
| k3-event-activate | { event } | Event with href activated |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| root | Outer stack |
| filters | Filter tab row |
| scroller | Scrollport |
| grid | Day / hour grid |
| event | Event block |

### Accessibility

Provide a label for the region. Filter tabs use aria-pressed. Event links are keyboard-activatable; color is not the only cue — titles stay visible.

**Focus**

Filter tabs are in tab order; event links receive focus. Hour labels are presentational.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | Move across filter tabs and event links |
| Enter / Space | Activate filter tab or event link |

## Tree (`k3-tree`)

Hierarchical data — nest items, expand, select (single · multi · cascade).

- Tags: `k3-tree`, `k3-tree-item`
- Import: `import '@kam3leon/k3ui/components/k3-tree'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/tree

### Usage

```html
<k3-tree label="Explorer" multi cascade>
  <k3-tree-item label="src" open>
    <k3-tree-item label="components" icon="folder-react-components" lazy></k3-tree-item>
    <k3-tree-item label="index.ts"></k3-tree-item>
  </k3-tree-item>
  <k3-tree-item label="package.json"></k3-tree-item>
</k3-tree>
```

```js
// Lazy children: called on first expand of an item with `lazy`
document.querySelector("k3-tree").loader = async (item) => [
  { label: "Button.tsx" },
  { label: "hooks", lazy: true, icon: "folder-hook" },
];
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| multi | boolean | false | Multiple selection with `k3-checkbox` on every item |
| cascade | boolean | false | With multi — cascade to children / ancestors (lazy children inherit) |
| label | string | '' | aria-label on tree |
| density | 'default'\|'0'\|'-1'\|'-2'\|'-3'\|'compact' | default | Explorer rows (26) · M3 scale 48→32 |
| icons | 'material'\|'none' | material | Material Icon Theme file / folder icons (on demand) |
| hide-connectors | boolean | false | Hide the SVG elbow connectors |
| loader | (item) => Promise<K3TreeNode[]> | null | Fetch lazy children on first expand |
| data | K3TreeNode[] | null | Plain-data tree (replaces light-DOM items) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| expand(items?, descendants?) | void | Expand items (all if omitted) |
| collapse(items?, descendants?) | void | Collapse items |
| select(item, activate?) | void | Select item (+ cascade) |
| deselect(item) | void | Deselect item (+ cascade) |
| expandAll() | void | Expand every node |
| item · loadChildren() | Promise<boolean> | Load lazy children now |
| configureTreeIcons(options) | void | Icon CDN base · global resolve(ctx) override |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| change | — | Selection changed (Material 3 Expressive) |
| k3-change | { values, item, selected } | Selection changed |
| k3-load | { item, waitUntil(promise) } | Lazy children requested (no loader) |
| k3-load-end | { item, children } | Lazy children appended |
| k3-load-error | { item, error } | Load failed — item stays lazy |

### Slots

| Name | Description |
| --- | --- |
| (default) | `k3-tree-item` roots |
| item · label | Item label |
| item · icon | Leading icon (replaces the theme icon) |
| item · selected-icon | Icon when selected (leaf) |
| item · toggle-icon | Expand chevron |
| item · open-toggle-icon | Collapse icon override |
| item · (default) | Nested `k3-tree-item` |

### CSS parts

_None._

### Related tags

- `k3-tree-item` — Expandable item in a 'k3-tree' — file-explorer look:

### Accessibility

role=tree on host; role=treeitem on items with aria-level; multi sets aria-multiselectable and aria-checked.

**Focus**

Host focuses with aria-activedescendant; arrows / Home / End / typeahead move the active item.

**Keyboard**

| Key | Action |
| --- | --- |
| ↑ / ↓ | Previous / next visible row |
| ← / → | Collapse or parent / expand or child |
| Home / End | First / last visible |
| * | Expand all siblings |
| Typeahead | Jump to next matching label |

