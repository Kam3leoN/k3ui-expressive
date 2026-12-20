<!-- GENERATED — do not edit; npm run skills:gen -->

# Navigation

App bars, rails, drawers, tabs, breadcrumbs, steppers.

Index: [components.md](../components.md)

## App bars (`k3-top-app-bar`)

Small · medium · large flexible — live Left / Centered alignment.

- Tags: `k3-top-app-bar`, `k3-icon-button`
- Import: `import '@kam3leon/k3ui/components/k3-top-app-bar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/app-bar

### Usage

```html
<k3-top-app-bar variant="small" subtitle="Supporting line" scroll-behavior="pinned">
  <k3-icon-button slot="leading" variant="standard" label="Menu"
    ><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="menu" aria-hidden="true"></span
  ></k3-icon-button>
  <span slot="headline">Inbox</span>
</k3-top-app-bar>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | 'small'\|'medium'\|'large' | small | Bar height |
| align | 'start'\|'center' | start | Title align (small) |
| sticky | boolean | false | position sticky |
| blurred | boolean | false | Translucent fill + backdrop blur (HTML attr: blur) |
| elevated | boolean | false | Scroll fill |
| subtitle | string | '' | Supporting text (all variants; slot="subtitle" OK) |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| leading | Leading actions |
| headline | Title |
| trailing | Trailing actions |

### CSS parts

| Name | Description |
| --- | --- |
| container | The header / bar surface. |
| leading | Navigation slot. |
| trailing | Actions slot. |
| titles | Collapsed / single-row headline. |
| headline | Title. |
| subtitle | Subtitle. |
| expanded | Two-rows expanded row. |
| search | Optional search row under the bar. |

### Related tags

- `k3-icon-button` — Material 3 Expressive icon button.

### Accessibility

Give icon buttons labels. Prefer a concise headline; optional subtitle on every size.

**Focus**

Focus lands on slotted leading/trailing controls — the bar itself is not a tab stop.

**Keyboard**

_N/A — Actions are slotted controls — host has no keyboard API_

## Breadcrumb (`k3-breadcrumb`)

Trail — clean · metro · plain · tonal · filled · links on every level.

- Tags: `k3-breadcrumb`
- Import: `import '@kam3leon/k3ui/components/k3-breadcrumb'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/breadcrumb

### Usage

```html
<k3-breadcrumb
  variant="clean"
  items='[{"text":"First","href":"/"},{"text":"Second","href":"/second"},{"text":"Third","href":"/third","current":true}]'
></k3-breadcrumb>
<!-- Metro line -->
<k3-breadcrumb
  variant="metro"
  items='[{"text":"First","href":"/"},{"text":"Second","href":"/2"},{"text":"Third","href":"/3"},{"text":"Fourth","href":"/4","current":true}]'
></k3-breadcrumb>
```

```js
breadcrumb.addEventListener('k3-select', (e) => {
  e.preventDefault(); // SPA — keep the URL in sync yourself
  navigate(e.detail.item.href);
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | BreadcrumbItem[] | [] | Trail JSON (text · href · icon · current) |
| variant | 'plain'\|'tonal'\|'filled'\|'clean'\|'metro' | plain | Crumb chrome / Clean chevron / Metro line |
| separator | 'chevron'\|'slash'\|'dot'\|'arrow' | chevron | Divider (ignored by metro) |
| size | 'sm'\|'md'\|'lg' | md | Type scale |
| show-icons | boolean | true | Leading icons (trail variants) |
| collapse-after | number | null | Collapse middle crumbs |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-select | { item, index } | Crumb activated (cancelable — SPA) |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Provide aria-label on the nav landmark. Mark the current page; keep icons decorative when text is present.

**Focus**

Every crumb with href is a link — Tab reaches each; Enter activates.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab / Enter | Activate non-current crumb |

## Drawer layout (`k3-drawer-layout`)

_Partial — CEM only (no curated COMPONENT_API / usage)._

App shell with start/end drawers — side, push, over, or auto by window size.

- Tags: `k3-drawer-layout`
- Import: `import '@kam3leon/k3ui/components/k3-drawer-layout'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/drawer-layout

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| mode | DrawerLayoutMode | 'auto' | Default mode for both sides (`auto` follows breakpoints). |
| start-opened | boolean | false |  |
| end-opened | boolean | false |  |
| start-mode | DrawerLayoutMode \| '' | '' | Optional per-side override of `mode`. |
| end-mode | DrawerLayoutMode \| '' | '' |  |
| scrim | boolean | true | Scrim behind overlay drawers (default on for `over`). |

### Events

_None._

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

## Footer bar (`k3-footer-bar`)

Bottom bar — optional sticky bottom + FAB slot.

- Tags: `k3-footer-bar`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-footer-bar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/footer-bar

### Usage

```html
<k3-footer-bar>
  <k3-button variant="filled">Continue</k3-button>
</k3-footer-bar>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| elevated | boolean | false | Surface lift |
| sticky | boolean | false | Stick to bottom |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| actions | Buttons |
| fab | FAB slot |

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

Keep actions few and labeled. Pair FAB with a clear primary next step.

**Focus**

Focus lands on slotted actions and FAB — the bar is not a tab stop.

**Keyboard**

_N/A — Actions are slotted controls — host has no keyboard API_

## Index list (`k3-index-list`)

Grouped directory — sticky headers · A–Z rail · scroll spy.

- Tags: `k3-index-list`
- Import: `import '@kam3leon/k3ui/components/k3-index-list'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/index-list

### Usage

```html
<k3-index-list
  id="contacts"
  show-rail
  sticky-headers
  rail-scrub
  hide-empty-keys
  haptic
  style="--k3-index-list-max-height: min(72dvh, 40rem)"
></k3-index-list>
```

```js
const list = document.getElementById('contacts');
list.setItems([
  { label: '#Support K3UI' },
  { label: 'Alice Dupont' },
  { label: 'Amélie Bernard' },
  { label: 'Bob Martin' },
  { label: 'Élodie Martin' },
  { label: 'François Petit' },
  { label: 'Zoe Zen' },
  // …full A–Z directory
]);
list.addEventListener('k3-section-change', (e) => {
  console.log('active', e.detail.key);
});
list.scrollToKey('A');
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | IndexListItem[] | [] | Directory rows (or setItems) |
| show-rail | boolean | true | A–Z scrub rail |
| sticky-headers | boolean | true | Pin section titles |
| rail-scrub | boolean | true | Drag on rail |
| hide-empty-keys | boolean | true | Omit empty rail keys |
| haptic | boolean | true | Selection tick per rail index (if enabled) |
| sticky-offset | number | 0 | Sticky top offset (px) |
| locale | string | fr-FR | Uppercase / collator locale |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| setItems | (items) => void | Replace directory data |
| scrollToKey | (key, fromUser?) => void | Scroll to section |
| getActiveKey | () => string \| null | Current section key |
| refresh | () => void | Rescan slotted rows |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-section-change | { key } | Active section |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Keep letter labels clear. Sticky headers should not trap focus.

**Focus**

Section headers and rail buttons are focusable controls.

**Keyboard**

_N/A — List rows / rail buttons use native focus — no host keyboard API_

## Nav menu (`k3-nav-menu`)

Vertical destination list for in-page or drawer navigation.

- Tags: `k3-nav-menu`, `k3-nav-menu-item`
- Import: `import '@kam3leon/k3ui/components/k3-nav-menu'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/nav-menu

### Usage

```html
<k3-nav-menu label="Project">
  <k3-nav-menu-item value="overview" selected>Overview</k3-nav-menu-item>
  <k3-nav-menu-item value="settings">Settings</k3-nav-menu-item>
</k3-nav-menu>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | '' | Accessible name / optional heading |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-select | { value } | Destination chosen |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-nav-menu-item destinations |

### CSS parts

_No exported parts_

### Related tags

- `k3-nav-menu-item` — Destination row in a hierarchical `k3-nav-menu` sidebar.

### Accessibility

_N/A — Hierarchical navigation — label on host_

**Focus**

_N/A — Rows are focusable k3-nav-menu-item controls_

**Keyboard**

| Key | Action |
| --- | --- |
| ↑ / ↓ | Move between destinations |
| → / ← | Expand or collapse nested items |

## Navigation Bar (`k3-nav-bar`)

Compact (&lt;600dp). Icon pill expands center→sides · vertical|horizontal · XR orbiter.

- Tags: `k3-nav-bar`, `k3-nav-item`
- Import: `import '@kam3leon/k3ui/components/k3-nav-bar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/navigation-bar

### Usage

```html
<k3-nav-bar appearance="xr" layout="vertical">
  <k3-nav-item selected label="Home"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="home" aria-hidden="true"></span></k3-nav-item>
  <k3-nav-item label="Search"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="search" aria-hidden="true"></span></k3-nav-item>
</k3-nav-bar>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| active | number | 0 | Active index |
| layout | 'vertical'\|'horizontal' | vertical | Item layout |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { index } | Selection |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-nav-item children |

### CSS parts

_None._

### Related tags

- `k3-nav-item` — Nav destination pill — M3 Expressive.

### Accessibility

Limit destinations. Keep labels visible; icon-only needs aria-label on items.

**Focus**

Focus each destination item; selection updates active.

**Keyboard**

_N/A — Destinations are slotted k3-nav-item — host has no keyboard API_

## Navigation Drawer (`k3-navigation-drawer`)

Top-level destinations in a vertical edge list — dividers, sections, badges.

- Tags: `k3-navigation-drawer`, `k3-navigation-drawer-item`
- Import: `import '@kam3leon/k3ui/components/k3-navigation-drawer'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/navigation-drawer

### Usage

```html
<k3-navigation-drawer value="inbox" open headline="Mail" width="240">
  <k3-navigation-drawer-item value="inbox" icon="inbox" badge="3" label="Inbox"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item value="outbox" icon="send" label="Outbox"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item type="divider"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item type="section" label="Labels"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item value="work" icon="folder" label="Work"></k3-navigation-drawer-item>
</k3-navigation-drawer>
```

```js
const drawer = document.querySelector("k3-navigation-drawer");
drawer?.addEventListener("k3-change", (e) => {
  console.log("active", e.detail.value);
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'standard'\|'modal' | standard | Inline or scrim overlay |
| position | 'start'\|'end' | start | Anchor edge |
| open | boolean | false | Open state |
| dismissible | boolean | true | Scrim / Escape close modal |
| headline | string | '' | Title above destinations |
| value | string | '' | Active destination id |
| width | string\|number | 360 | CSS length or px number |
| dense | boolean | false | 36dp rows · 48dp hit |
| ripple | boolean | true | Press feedback on items |
| aria-label | string | headline \| Navigation | Accessible name |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show() / hide() / toggle() | Promise<boolean> | Open or close |
| setActive(id) / getActive() | this / string\|null | Selection |
| setBadge(id, badge) | this | Trailing badge |
| expandSection / collapseSection / toggleSection | this | Nested sections |
| isSectionExpanded(id) | boolean | Section open? |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { value } | Active destination |
| k3-select | { id, value, label, index } | Destination chosen |
| k3-expand / k3-collapse | { value, expanded } | Section toggled |
| k3-open-* / k3-close-* | lifecycle | Modal / open motion |

### Slots

| Name | Description |
| --- | --- |
| (default) | k3-navigation-drawer-item destinations |

### CSS parts

| Name | Description |
| --- | --- |
| scrim | Modal backdrop |
| sheet | Sliding / inline panel |
| headline | Title |
| nav | Scrollable destination list |

### Related tags

- `k3-navigation-drawer-item` — Destination / divider / section label for K3NavigationDrawer.

### Accessibility

role=navigation · aria-current on active href · disabled destinations skipped.

**Focus**

Modal traps focus in the sheet; Escape closes when dismissible.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | Move through destinations |
| Enter / Space | Activate destination or toggle section |
| Escape | Close modal when dismissible |

## Navigation Rail (`k3-nav-rail`)

Mid / expanded (≥600dp). Modal/standard/xr · leading/trailing · position start/center/bottom.

- Tags: `k3-nav-rail`, `k3-nav-item`, `k3-extended-fab`
- Import: `import '@kam3leon/k3ui/components/k3-nav-rail'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/navigation-rail

### Usage

```html
<k3-nav-rail layout="modal" position="start" collapsible>
  <k3-extended-fab slot="fab" size="medium" variant="primary">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="timer" aria-hidden="true"></span>
    Add timer
  </k3-extended-fab>
  <k3-nav-item selected label="Home"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="home" aria-hidden="true"></span></k3-nav-item>
  <k3-nav-item label="Browse"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="search" aria-hidden="true"></span></k3-nav-item>
  <k3-nav-item slot="trailing" label="Settings"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="settings" aria-hidden="true"></span></k3-nav-item>
</k3-nav-rail>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| active | number | 0 | Active index |
| size | 'compact'\|'large' | compact | Width — compact 96dp · large 280dp (clamped 220–360) |
| narrow | boolean | false | Collapsed only — 80dp narrow token instead of 96dp |
| expanded | boolean | false | Large layout (synced with size) |
| collapsible | boolean | false | open / close rail toggle |
| layout | 'modal'\|'standard'\|'xr' | modal | Chrome — modal (overlay width spring over content, no push, end radii, elev-1) · standard (flush host width) · xr (spatial floating pill). Alias: spatial → xr |
| fabPlacement | 'contained'\|'spatialized' | contained | XR only — FAB inside the pill or floating above as a separate orbiter (attribute: fab-placement) |
| position | 'start'\|'center'\|'bottom' | start | Leading destinations group alignment |
| appearance | 'modal'\|'standard'\|'xr' | modal | Deprecated alias of layout |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { index } | Selection |
| k3-expand | { expanded } | Collapsed ↔ expanded |

### Slots

| Name | Description |
| --- | --- |
| (default) | Leading k3-nav-item children |
| leading | Leading destinations (same as default) |
| trailing | Bottom destinations — horizontal divider |
| fab | k3-extended-fab (header morph · optional k3-fab twin hidden) |
| foot | Deprecated alias of trailing |

### CSS parts

_None._

### Related tags

- `k3-nav-item` — Nav destination pill — M3 Expressive.
- `k3-extended-fab` — Extended FAB — icon + label (always expanded).

### Accessibility

Label destinations. Prefer trailing for secondary actions; announce expand state.

**Focus**

Focus destinations and the collapse control; FAB is optional.

**Keyboard**

_N/A — Destinations are slotted k3-nav-item — host has no keyboard API_

## Prev Next (`k3-doc-nav`)

Previous / Up next cards — M3 documentation pager on the layout grid.

- Tags: `k3-doc-nav`
- Import: `import '@kam3leon/k3ui/components/k3-doc-nav'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/prev-next

### Usage

```html
<k3-doc-nav
  prev-href="#buttons"
  prev-label="Buttons"
  next-href="#fab"
  next-label="FAB"
></k3-doc-nav>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| previous-href | string | '' | Previous link |
| previous-title | string | '' | Previous page title |
| previous-label | string | '' | Eyebrow override (i18n) |
| next-href | string | '' | Next link |
| next-title | string | '' | Next page title |
| next-label | string | '' | Eyebrow override (i18n) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-navigate | { direction, href } | Card activated |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Use clear page titles. Eyebrows default to Previous / Up next via i18n.

**Focus**

Each card is a link — Tab between previous and next; Enter navigates.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab | Move between previous / next cards |
| Enter | Follow href |

## Scroll to top (`k3-scroll-to-top`)

Floating control — threshold · progress ring · smooth scroll.

- Tags: `k3-scroll-to-top`
- Import: `import '@kam3leon/k3ui/components/k3-scroll-to-top'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/scroll-to-top

### Usage

```html
<k3-scroll-to-top threshold="200" show-progress></k3-scroll-to-top>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'primary'\|'secondary'\|'tertiary'\|'surface' | primary | Same roles as k3-fab-menu trigger |
| threshold | number | 80 | Show after scrollY > threshold |
| size | number | 56 | FAB diameter |
| show-progress | boolean | true | SVG progress ring |
| scroll-container | string | — | CSS selector · empty = window |
| icon | string | keyboard_arrow_up | Inner glyph |
| scroll-duration | number | 450 | Smooth scroll ms |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| scrollToTopShell | () => void | Scroll the shell root to top |
| scrollToTop | () => void | Alias of scrollToTopShell |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-scroll-top | — | Scroll animation finished |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Provide an accessible name (default scroll-up control).

**Focus**

Control is a button when visible — Tab / Enter activates.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab / Enter | Activate control |

## Stepper (`k3-stepper`)

Wizard workflow — horizontal · vertical · linear · editable (Material 3 Expressive).

- Tags: `k3-stepper`, `k3-step`, `k3-step-panel`, `k3-stepper-next`, `k3-stepper-previous`, `k3-stepper-reset`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-stepper'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/stepper

### Usage

```html
<k3-stepper>
  <k3-step for="step1">Fill out your name</k3-step>
  <k3-step for="step2">Fill out your address</k3-step>
  <k3-step for="step3">Done</k3-step>
  <k3-step-panel id="step1">
    <p>Name</p>
    <div slot="actions" end>
      <k3-button variant="filled"><k3-stepper-next>Next</k3-stepper-next></k3-button>
    </div>
  </k3-step-panel>
  <k3-step-panel id="step2">
    <p>Address</p>
    <div slot="actions" end>
      <k3-button><k3-stepper-previous>Back</k3-stepper-previous></k3-button>
      <k3-button variant="filled"><k3-stepper-next>Next</k3-stepper-next></k3-button>
    </div>
  </k3-step-panel>
  <k3-step-panel id="step3">
    Done
    <div slot="actions" end>
      <k3-button><k3-stepper-previous>Back</k3-stepper-previous></k3-button>
      <k3-button variant="tonal"><k3-stepper-reset>Reset</k3-stepper-reset></k3-button>
    </div>
  </k3-step-panel>
</k3-stepper>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| orientation | 'horizontal'\|'vertical'\|'auto' | horizontal | Layout orientation |
| header-position | 'above'\|'below' | above | Header vs panels (horizontal) |
| label-position | 'end'\|'below' | end | Label vs icon (horizontal) |
| linear | boolean | false | Require order · validate forms |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| moveNext() | boolean | Next step |
| movePrevious() | boolean | Previous step |
| moveTo(index) | boolean | Jump to index |
| reset() | void | Clear steps · first enabled |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| beforeinput | cancelable | Before step selection changes |
| input | — | Step selected state changed |
| change | — | Selected step changed (Material 3 Expressive) |
| k3-change | { index, step } | Selected step changed |

### Slots

| Name | Description |
| --- | --- |
| step | `k3-step` headers (auto slot) |
| panel | `k3-step-panel` bodies (auto slot) |

### CSS parts

_None._

### Related tags

- `k3-step` — Step header in a 'k3-stepper' — API aligned with Material 3 Expressive 'Material 3'
- `k3-step-panel` — Content panel for a 'k3-step' — API aligned with M3 Expressive 'step-panel'
- `k3-stepper-next` — Move the nearest stepper to the next step.
- `k3-stepper-previous` — Move the nearest stepper to the previous step.
- `k3-stepper-reset` — Reset the nearest stepper.
- `k3-button` — Material 3 Expressive button.

### Accessibility

role=tablist on the header; each k3-step is tab with aria-selected; k3-step-panel is tabpanel.

**Focus**

One tab stop per step header — roving tabindex follows the selected step.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrows | Move between step tabs |
| Home / End | First / last step |

## Table of contents (`k3-toc`)

On this page — sticky rail · scroll-spy · nested levels · Pack-aligned layout.

- Tags: `k3-toc`
- Import: `import '@kam3leon/k3ui/components/k3-toc'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/toc

### Usage

```html
<div class="k3-toc-layout">
  <div class="k3-toc-layout__content">…</div>
  <k3-toc
    class="k3-toc-layout__toc"
    sticky
    scroll-root=".shell-scroll"
    items='[{"text":"Examples","href":"#examples"},{"text":"States","href":"#states","level":2}]'
  ></k3-toc>
</div>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | TocItem[] | [] | Section links JSON |
| sticky | boolean | true | Pin to scrollport top |
| scroll-root | string | '' | Scrollport selector |
| scroll-offset | number | 0 | Anchor scroll clearance (px); or CSS --k3-toc-scroll-offset |
| label | string | '' | Eyebrow (i18n toc.label) |
| aria-label | string | '' | Nav landmark name |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| scrollToTopToc | () => void | Scroll the TOC root to top |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-select | { item, index } | Entry activated |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| container | Surface panel |
| label | Eyebrow |
| progress | Mini circular reading progress |
| percent | Reading percent |
| rail | Curved connector between stops |
| list | Scrollable link list |
| item | Each anchor |
| back | Back to top |

### Accessibility

Nav landmark with aria-label. Mark the active section; keep the eyebrow decorative.

**Focus**

Each entry is a link — Tab reaches it; Enter jumps and emits k3-select.

**Keyboard**

| Key | Action |
| --- | --- |
| Tab / Enter | Activate a TOC link |

## Tabs (`k3-tabs`)

Primary (icon) · Secondary (full-cell).

- Tags: `k3-tabs`
- Import: `import '@kam3leon/k3ui/components/k3-tabs'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/tabs

### Usage

```html
<k3-tabs variant="secondary" labels="One,Two,Three"></k3-tabs>
<k3-tabs
  variant="pill"
  labels="Overview,Develop,Accessibility"
  icons="explore,code,accessibility"
></k3-tabs>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'primary'\|'secondary'\|'pill' | secondary | Indicator — primary stack · secondary underline · pill (md3.io 56dp doc nav) |
| index | number | 0 | Active tab |
| labels | string | Tab 1,Tab 2 | CSV labels |
| icons | string | '' | CSV icon names (primary + pill) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { index } | Tab changed |

### Slots

_None._

### CSS parts

_None._

### Accessibility

Use clear labels. Prefer icons with text on primary; avoid nested tab sets.

**Focus**

Roving tabindex on tabs — arrows move; Enter/Space activate.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow Left/Right | Move between tabs (roving) |
| Home / End | First / last tab |
| Enter / Space | Activate focused tab |

## Toolbar (`k3-toolbar`)

Material 3 Expressive — docked or floating · standard / vibrant · pair with FAB.

- Tags: `k3-toolbar`, `k3-icon-button`, `k3-fab`
- Import: `import '@kam3leon/k3ui/components/k3-toolbar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/toolbar

### Usage

```html
<k3-toolbar variant="floating" color="vibrant" label="Format">
  <k3-icon-button variant="standard" label="Bold">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="format_bold" aria-hidden="true"></span>
  </k3-icon-button>
  <k3-icon-button variant="standard" label="Italic">
    <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="format_italic" aria-hidden="true"></span>
  </k3-icon-button>
  <k3-fab slot="fab" size="default" aria-label="Add">
    <span slot="icon" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="add" aria-hidden="true"></span>
  </k3-fab>
</k3-toolbar>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'docked'\|'floating' | floating | Docked strip · floating bar |
| color | 'standard'\|'vibrant' | standard | Surface container vs primary container |
| orientation | 'horizontal'\|'vertical' | horizontal | Vertical = floating only |
| arrangement | 'spread'\|'center' | center | Docked: spread across the width · centred, 32dp apart |
| layout | 'cluster'\|'spread' | cluster | Legacy alias of arrangement (cluster = center) |
| placement | 'none'\|'bottom'\|'top'\|'start'\|'end' | none | Edge pin in a relative container — top/bottom horizontal centred · start/end vertical centred · docked: bottom only |
| fab-position | 'start'\|'end' | end | Which end of the toolbar the paired FAB sits at |
| flat | boolean | false | Floating — no level-1 shadow (elevated: false) |
| elevated | boolean | false | Docked — top elevation shadow |
| sticky | boolean | false | Docked — stick to scrollport bottom |
| expanded | boolean | true | Floating — leading/trailing visible · with FAB folds into the FAB (56↔80) when false |
| scroll-behavior | 'none'\|'exit'\|'collapse' | none | exit hides on scroll down · collapse retracts floating 3→1 · docked 64→48dp |
| scroll-threshold | number | 40 | Pixels of scrolling that trigger exit / collapse and the way back |
| scrollTarget | HTMLElement \| Window | window | Element that scrolls (property only) |
| overflow-label | string | More options | Overflow button accessible name |
| overflow-icon | string | more_vert | Overflow button Material Symbol |
| label | string | Toolbar | Accessible name — aria-label also works |
| collapsed | boolean | false | Read-only state — docked bar shrank on scroll |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => this | Back on screen |
| hide | () => this | Off screen, toolbar and FAB become inert |
| isVisible | () => boolean | Whether it is on screen |
| setColor | (color: 'standard'\|'vibrant') => this | Change colour |
| getColor | () => 'standard'\|'vibrant' | Current colour |
| add | (item: HTMLElement) => HTMLElement | Append an item before the overflow button |
| remove | (item: HTMLElement) => this | Remove an item |
| getItems | () => HTMLElement[] | Items, excluding the overflow button |
| bar | HTMLElement \| null | Property — the element with role=toolbar |
| overflowButton | HTMLElement \| null | Property — the overflow button, if any |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| show | — | Back on screen (exit scroll or show()) |
| hide | — | Left the screen (exit scroll or hide()) |
| collapse | — | Docked bar shrank on scroll down |
| expand | — | Docked bar restored on scroll up |

### Slots

| Name | Description |
| --- | --- |
| (default) | Actions — icon buttons, buttons, text fields |
| leading | Floating wings / docked spread — start group |
| trailing | Floating wings / docked spread — end group |
| fab | Paired FAB (8dp gap, outside the toolbar tab stop) |
| overflow | A k3-menu anchored to the overflow button |

### CSS parts

| Name | Description |
| --- | --- |
| toolbar | Outer shell (bar + FAB) |
| bar | The role=toolbar element |
| fab | FAB container |
| overflow | Overflow button |

### Related tags

- `k3-icon-button` — Material 3 Expressive icon button.
- `k3-fab` — FAB — M3 Expressive sizes: default 56 / medium 80 / large 96.

### Accessibility

Set label for role=toolbar. Do not show beside a navigation bar.

**Focus**

Focus slotted actions; toolbar has role=toolbar when labeled.

**Keyboard**

_N/A — Actions are slotted controls — host has no keyboard API_

