<!-- GENERATED — do not edit; npm run skills:gen -->

# Feedback

Snackbars, toasts, progress, tooltips, banners, status.

Index: [components.md](../components.md)

## Alert (`k3-alert`)

Callout-style · accent bar · variants · shapes · dismissible.

- Tags: `k3-alert`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-alert'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/alert

### Usage

```html
<!-- Default · secondary -->
<k3-alert label="Secondary">
  Supplemental information stays in the body.
</k3-alert>

<!-- Semantic tones -->
<k3-alert variant="success" label="Success">Saved successfully.</k3-alert>
<k3-alert variant="warning" label="Warning">Check your connection.</k3-alert>
<k3-alert variant="error" label="Error">Something went wrong.</k3-alert>
<k3-alert variant="info" label="Info">New features are available.</k3-alert>

<!-- Shape · dismissible · action -->
<k3-alert variant="primary" shape="square" dismissible label="Update">
  A new version is ready.
  <k3-button slot="action" variant="text" size="sm">Undo</k3-button>
</k3-alert>

<!-- Custom icon -->
<k3-alert variant="tertiary" label="Tip">
  <span slot="icon" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="bolt" aria-hidden="true"></span>
  Keyboard shortcuts speed up your workflow.
</k3-alert>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'secondary'\|'primary'\|'tertiary'\|'error'\|'surface'\|'success'\|'warning'\|'info'\|'note' | secondary | Theme roles + semantic tones |
| shape | 'rounded'\|'square' | rounded | Corner |
| label | string | '' | Heading when no label slot |
| icon | string | variant default | Material Symbol ligature (empty hides) |
| dismissible | boolean | false | Trailing close control |
| hide-icon | boolean | false | Hide leading icon entirely |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| dismiss | () => void | Hide host + emit k3-dismiss |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-dismiss | — | Dismiss control activated |

### Slots

| Name | Description |
| --- | --- |
| (default) | Body content |
| icon | Leading icon override |
| label | Heading override |
| action | Trailing action (button, link, …) |

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

role=alert (assertive) for error/warning; role=status (polite) otherwise. Icons are decorative.

**Focus**

Static callout — focus lands on action / dismiss when present, not the container.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate dismiss when dismissible |
| Tab | Action slot + dismiss control |

## Badge (`k3-badge`)

Dot · count · 999+ — four corners (logical or physical).

- Tags: `k3-badge`
- Import: `import '@kam3leon/k3ui/components/k3-badge'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/badge

### Usage

```html
<k3-badge value="3"><span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="notifications" aria-hidden="true"></span></k3-badge>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | string \| number | '' | Count / label (large) |
| max | number | 999 | Above → "{max}+" (M3 4-char cap) |
| dot | boolean | false | 6 dp notification dot |
| position | 'top-end'\|…\|'bottom-left' | top-end | Corner — logical (*-start/end) or physical (*-left/right) |
| show-zero | boolean | false | Show large badge when value is 0 |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Anchor (icon / button) |
| badge | Optional custom badge content |

### CSS parts

| Name | Description |
| --- | --- |
| badge | Badge surface |

### Accessibility

Large badges expose role=status + aria-label with the count. Dots are aria-hidden; convey meaning on the anchor.

**Focus**

Decorative overlay — focus stays on the anchor control.

**Keyboard**

_N/A — Decorative overlay — anchor owns keyboard_

## Banner (`k3-banner`)

Full-bleed strip above sticky app bars — promo · alert · optional marquee.

- Tags: `k3-banner`, `k3-button`, `k3-top-app-bar`, `k3-marquee`
- Import: `import '@kam3leon/k3ui/components/k3-banner'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/banner

### Usage

```html
<!-- Fixed — sits above sticky app bars, pushes layout via --k3-banner-offset -->
<k3-banner variant="primary" dismissible>
  Summer sale — 20% off this week.
  <k3-button slot="action" variant="text" size="sm">Shop</k3-button>
</k3-banner>
<k3-top-app-bar sticky size="small">Inbox</k3-top-app-bar>

<!-- Optional ticker (k3ux) inside the band -->
<k3-banner variant="inverse" hide-icon>
  <k3-marquee speed="60" pause-on-hover>
    <span>Breaking · </span><span>New release · </span><span>Read more</span>
  </k3-marquee>
</k3-banner>

<!-- In-flow demo (no viewport pin) -->
<k3-banner position="static" variant="warning">Maintenance window tonight.</k3-banner>

<!-- Exception flash — bypass theme -->
<k3-banner color="#cc0000" color-on="#ffffff" dismissible>
  Flash sale — ends tonight.
</k3-banner>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'primary'\|'secondary'\|'tertiary'\|'error'\|'warning'\|'info'\|'success'\|'inverse' | primary | Full-bleed tone |
| position | 'fixed'\|'static' | fixed | Viewport pin + layout push · static for in-flow demos |
| dismissible | boolean | false | Trailing close control |
| color | string | — | Forced fill (hex/CSS) — bypasses theme |
| color-on | string | auto | Forced ink · auto WCAG on #rrggbb |
| icon | string | variant default | Material Symbol ligature (empty hides) |
| hide-icon | boolean | false | Hide leading icon entirely |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| dismiss | () => void | Animated leave + emit k3-dismiss |
| leave | (opts?: { remove? }) => Promise<void> | Slide out · optional DOM remove |
| playEnter | () => Promise<void> | Slide in from top + grow spacer |
| show | () => void | Reveal again (replays enter when fixed) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-dismiss | — | Leave finished / dismiss activated |
| k3-enter | — | Enter animation finished |

### Slots

| Name | Description |
| --- | --- |
| (default) | Message — text or optional k3-marquee (k3ux) |
| icon | Leading icon override |
| action | Trailing action (button, link, …) |

### CSS parts

| Name | Description |
| --- | --- |
| surface | Full-bleed strip · 64dp (same as small app bar) |
| icon | Leading Material Symbol |
| body | Message slot |
| actions | Action + dismiss row |
| dismiss | Close control (40dp) |

### Related tags

- `k3-button` — Material 3 Expressive button.
- `k3-top-app-bar` — Material 3 Expressive Top app bar — small · center-aligned · medium/large
- `k3-marquee` — Marquee — continuous or classic scrolling of any content (text, logos, chips…),

### Accessibility

role=alert (assertive) for error/warning; role=status (polite) otherwise. Icons are decorative. Prefer dismissible for non-critical promos.

**Focus**

Focus lands on action / dismiss when present — the strip itself is a status/alert region.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Activate dismiss when dismissible |
| Tab | Action slot + dismiss control |

## Dialog (`k3-dialog`)

Basic (centered) · fullscreen on compact only (<600) — adapts to basic ≥600 (M3). Elevates above the nav rail.

- Tags: `k3-dialog`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-dialog'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/dialog

### Usage

```html
<k3-dialog id="dlg" headline="Confirm">
  <p>Delete this item?</p>
  <k3-button slot="actions" variant="text">Cancel</k3-button>
  <k3-button slot="actions" variant="filled">Delete</k3-button>
</k3-dialog>
```

```js
document.getElementById("dlg")?.show?.();
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'basic'\|'fullscreen' | basic | Chrome / adaptive layout |
| size | 'standard'\|'large'\|'hub' | standard | Basic width · hub ≈92vw×88vh (fullscreen &lt;905 when adaptive) |
| open | boolean | false | Visibility |
| adaptive | boolean | true | Fullscreen/hub → centered past breakpoint |
| close-action | boolean | true | Footer Close on basic / adapted |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | (origin?) => Promise<boolean> | Open · optional morph-from element |
| hide | (source?) => Promise<boolean> | Close |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-open-start | LifecycleDetail | Before open (cancelable) |
| k3-open-end | LifecycleDetail | After open |
| k3-close-start | LifecycleDetail | Before close (cancelable) |
| k3-close-end | LifecycleDetail | After close |

### Slots

| Name | Description |
| --- | --- |
| icon | Optional leading icon |
| headline | Title |
| header-actions | Header actions (fullscreen) |
| (default) | Body |
| actions | Footer buttons |

### CSS parts

| Name | Description |
| --- | --- |
| backdrop | Scrim |
| container | Panel |
| header | Header row |
| close | Header close control |
| icon | Icon slot host |
| headline | Title |
| header-actions | Header actions host |
| header-divider | Header edge |
| content | Scrollable body |
| footer-divider | Footer edge |
| footer | Actions row |

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

role=dialog, aria-modal. Headline wired as labelledby. Escape and outside dismiss go through cancelable close-start.

**Focus**

Focus trap while open; returns focus to the opener on close. Scrim click dismisses basic dialogs.

**Keyboard**

| Key | Action |
| --- | --- |
| Escape | Dismiss (close-start cancelable) |
| Tab | Focus trap inside panel |

## Kbd (`k3-kbd`)

Keycaps for shortcuts — single keys or Ctrl+K chords.

- Tags: `k3-kbd`
- Import: `import '@kam3leon/k3ui/components/k3-kbd'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/kbd

### Usage

```html
<k3-kbd keys="Ctrl+K"></k3-kbd>
<k3-kbd>Esc</k3-kbd>
<k3-kbd keys="⌘+⇧+P" size="sm"></k3-kbd>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| keys | string | '' | Chord (`Ctrl+K`) or single key — else default slot |
| size | 'sm'\|'md'\|'lg' | md | Type / padding only — tile stays 20×20 |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Single key label when `keys` is empty |

### CSS parts

| Name | Description |
| --- | --- |
| chord | Wrapper for the key row |
| key | Each `<kbd>` keycap (DocSearch / pnpm style) |
| sep | Hidden `+` between chord keys (a11y / copy) |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Lazy loading (`k3-lazy`)

Load a region when needed — skeleton or loading indicator until ready.

- Tags: `k3-lazy`, `k3-card`
- Import: `import '@kam3leon/k3ui/components/k3-lazy'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/lazy

### Usage

```html
<!-- Skeleton (default) — registers what it contains when it scrolls into view -->
<k3-lazy>
  <k3-card>…</k3-card>
</k3-lazy>

<!-- Loading indicator, only for loads longer than 150 ms -->
<k3-lazy fallback="indicator" trigger="idle">…</k3-lazy>

<!-- Your own placeholder -->
<k3-lazy trigger="interaction">
  <p slot="fallback">Hover to load the comments</p>
  <section>…</section>
</k3-lazy>
```

```js
const region = document.querySelector("k3-lazy");
region.loader = () => fetch("/api/report").then((r) => r.json()).then(render);
region.addEventListener("k3-load-end", (e) => console.log(e.detail.ok, e.detail.tags));

// Same logic without UI (utility)
await K3UI.registry.registerWhen(document.querySelector("#comments"), "visible");
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| trigger | 'visible'\|'idle'\|'interaction'\|'eager'\|'manual' | visible | When loading starts |
| root-margin | string | 200px | Viewport margin for visible |
| fallback | 'skeleton'\|'indicator'\|'none' | skeleton | Placeholder until ready |
| animation | 'wave'\|'pulse'\|'none' | wave | Skeleton animation |
| delay | number | 150 | Indicator anti-flicker delay (ms) |
| min-duration | number | 300 | Min indicator display once shown (ms) |
| state | 'idle'\|'loading'\|'ready'\|'error' | idle | Reflected |
| loader | () => Promise | null | Async work after registration (JS) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| load | () => Promise<void> | Start now (any trigger) |
| retry | () => Promise<void> | Try again after an error |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-load-start | { source: 'auto' \| 'api' } | Loading begins |
| k3-load-end | { ok, tags } | Ready or failed — tags registered |
| k3-error | { error } | Loader or registration failed |

### Slots

| Name | Description |
| --- | --- |
| (default) | Content revealed once ready |
| fallback | Custom placeholder |
| error | Custom error message |

### CSS parts

| Name | Description |
| --- | --- |
| skeleton | Default skeleton wrapper |
| content | Content wrapper (indicator / custom fallback modes) |
| fallback | Placeholder layer |
| error | Error panel |

### Related tags

- `k3-card` — M3 / M3 Expressive Card — filled · outlined · elevated.

### Accessibility

aria-busy while idle/loading. Status text announces load lifecycle; custom error slot should stay readable.

**Focus**

Content is inert until ready. Error state exposes a focusable Retry control.

**Keyboard**

| Key | Action |
| --- | --- |
| Enter / Space | Retry control when state=error |
| Tab | Focus retry / slotted interactive content when ready |

## Loading indicator (`k3-loading-indicator`)

Shape morph + rotational transform.

- Tags: `k3-loading-indicator`
- Import: `import '@kam3leon/k3ui/components/k3-loading-indicator'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/loading

### Usage

```html
<k3-loading-indicator></k3-loading-indicator>
<k3-loading-indicator contained></k3-loading-indicator>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| contained | boolean | false | Primary-container disc + on-container fill |
| value | number | — | Determinate 0 → max (Circle → SoftBurst, −180°, role=progressbar); unset = indeterminate |
| max | number | 1 | Upper bound for value |

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Announce busy state on the region that is waiting (aria-busy / live region). The indicator itself is visual.

**Focus**

Decorative — not focusable. Parent controls own focus.

**Keyboard**

_N/A — Decorative indicator — no keyboard handling_

## Progress (`k3-progress`)

Determinate · flat · wavy (linear + circular).

- Tags: `k3-progress`
- Import: `import '@kam3leon/k3ui/components/k3-progress'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/progress

### Usage

```html
<!-- Linear default: Label ==== value% -->
<k3-progress value="0.65" label="Downloading" show-percent layout="default"
  supporting-text="About 2 minutes left"></k3-progress>

<!-- Shapes: flat · wavy (linear + circular) -->
<k3-progress shape="flat" value="0.65" show-percent></k3-progress>
<k3-progress shape="wavy" value="0.65" show-percent></k3-progress>
<k3-progress
  variant="circular"
  shape="wavy"
  value="0.7"
  wave-direction="reverse"
  incremental
  show-percent
  percent-position="inside"
></k3-progress>

<!-- Linear top / bottom -->
<k3-progress value="0.65" label="Uploading" show-percent layout="top"></k3-progress>
<k3-progress value="0.65" label="Syncing" show-percent layout="bottom"></k3-progress>

<!-- Circular: label top · value inside or below -->
<k3-progress variant="circular" value="0.65" label="Battery" show-percent
  percent-position="inside"></k3-progress>
<k3-progress variant="circular" value="0.65" label="Sync" show-percent
  percent-position="below" supporting-text="Almost done"></k3-progress>

<k3-progress indeterminate></k3-progress>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'linear'\|'circular' | linear | Bar or ring |
| value | number | 0 | 0–1 determinate |
| max | number | 1 | Denominator for value |
| indeterminate | boolean | false | Indeterminate |
| shape | 'flat'\|'wavy' | flat | Track paint (wavy = Material 3 Expressive squiggly) |
| wavy | boolean | false | Alias — sets shape=wavy |
| wave-length | number | 0 | Wavelength dp (0 = 40 linear · 15 circular) |
| wave-height | number | 0 | Amplitude dp (0 = 3 linear · 1.6 circular) |
| wave-speed | number | 33 | Travel speed dp/s (0 = still) |
| wave-direction | 'forward'\|'reverse' | forward | Wave travel direction |
| track-thickness | number | 0 | Track stroke dp (0 = same as thickness) |
| incremental | boolean | false | Grow amplitude with progress |
| interactive | boolean | false | Linear determinate seek |
| layout | 'default'\|'top'\|'bottom' | default | Linear chrome (label/value vs bar) |
| show-percent | boolean | false | Show trailing value % |
| percent-position | 'inside'\|'below'\|'trailing' | inside | Circular: inside ring (default) or below |
| label | string | '' | Leading caption (or slot=leading) |
| supporting-text | string | '' | Under chrome (or slot=supporting) |
| show-stop | boolean | true | Linear determinate end stop (default on; show-stop="false" to hide) |
| thickness | number | 4 | Stroke dp (track + active) |
| size | number | 0 | Circular diameter dp (0 = 40 / 48 wavy) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | { value } | While seeking (interactive) |
| k3-change | { value } | Seek commit (interactive) |

### Slots

| Name | Description |
| --- | --- |
| leading | Label ± icon |
| trailing | Value % (default from show-percent) |
| supporting | Optional text under everything |

### CSS parts

_None._

### Accessibility

role=progressbar with aria-valuenow/min/max when determinate. Prefer a visible label. Announce completion for long tasks.

**Focus**

Non-interactive by default. With interactive, focus the host and seek with arrows.

**Keyboard**

| Key | Action |
| --- | --- |
| Arrow / Home / End | Seek when interactive (linear determinate) |
| Tab | Focus seekable host |

## Skeleton (`k3-skeleton`)

Loading placeholder — wave shimmer (default) · soft pulse · shapes.

- Tags: `k3-skeleton`
- Import: `import '@kam3leon/k3ui/components/k3-skeleton'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/skeleton

### Usage

```html
<k3-skeleton animation="wave" style="width:12rem;height:1rem"></k3-skeleton>
<k3-skeleton shape="circular" style="width:2.5rem;height:2.5rem"></k3-skeleton>
<k3-skeleton animation="pulse">
  <strong>Jane Doe</strong>
</k3-skeleton>
<!-- later: el.loaded = true → reveals content -->
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| animation | 'wave'\|'pulse'\|'none' | wave | Bone shimmer |
| shape | 'auto'\|'circular'\|'rounded'\|'square' | auto | Corner of bone |
| loaded | boolean | false | Reveal slotted content |
| block | boolean | false | Stretch to parent width |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Content to mimic / reveal when loaded |

### CSS parts

| Name | Description |
| --- | --- |
| bone | Placeholder surface |
| content | Slotted content wrapper |

### Accessibility

role=status with aria-busy and polite live updates (loading / loaded labels).

**Focus**

Placeholder is not focusable while loading; slotted content becomes interactive when loaded.

**Keyboard**

_N/A — Non-interactive placeholder — no host keys_

## Snackbar (`k3-snackbar`)

Expressive or standard · icon, avatar, brand mark · loading · bottom or top edge · consecutive queue · swipe to dismiss.

- Tags: `k3-snackbar`
- Import: `import '@kam3leon/k3ui/components/k3-snackbar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/snackbar

### Usage

```html
<!-- Host once, then show via API -->
<k3-snackbar id="snack" icon="check_circle" duration="2000" dismissible>Saved</k3-snackbar>
```

```js
await window.K3UI.snackbar.show({ message: "Saved", icon: "check_circle", duration: 2000 });

// M3: one visible at a time — extras wait in the FIFO queue
await window.K3UI.snackbar.show({ message: "Next…", queue: "queue" });

// Loading → done
await window.K3UI.snackbar.show({
  message: "Uploading…",
  loading: true,
  onCreate: (el) => upload().then(() => {
    el.textContent = "Uploaded";
    el.loading = false;
  }),
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| mode | 'expressive'\|'standard' | expressive | Icon button that stretches from the center · M3 bar (forced by data-k3-motion=standard) |
| variant | 'inverse'\|'emphasized'\|'tonal'\|'error' | inverse | Container color role — inverse = M3 spec |
| edge | 'bottom'\|'top' | bottom | Edge it enters from and leaves through |
| duration | 'short'\|'long'\|'indefinite'\|number | short | 4s · 10s · stay open · or ms (`0` = indefinite) |
| action | string | '' | Optional text action (or use slot) |
| dismissible | boolean | false | Trailing close after action |
| close-label | string | '' | a11y label for dismiss |
| icon | string | '' | Leading Material Symbol — built-in names as SVG; expressive falls back to check_circle |
| icon-path | string | '' | Custom leading SVG path (viewBox 0 -960 960 960) |
| avatar | string | '' | Round image instead of the icon |
| brand-icon | string | '' | Brand mark in the circle at opening only (expressive) |
| supporting-text | string | '' | Second, quieter line |
| hide-icon | boolean | false | Standard mode without leading icon |
| loading | boolean | false | Loading indicator in place of the icon — timer waits |
| position | 'center'\|'start'\|'end'\|'auto' | center | Horizontal placement — center default (MDC); start/end opt-in |
| stacked | boolean | false | Force action row — also auto if action > 128 dp (standard motion) |
| queue-behavior | 'queue'\|'replace'\|'bypass' | queue | One-at-a-time queue (M3) — consecutive messages wait their turn |
| chrome-inset | boolean | true | Nudge above FAB / bottom bar |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | () => Promise<boolean> | Open via queue (settles after the close) |
| showNow | () => Promise<boolean> | Open immediately (no queue) |
| hide | (source?) => Promise<boolean> | Close |
| snackbarQueue.setStack | (count: number) => void | No-op for count > 1 (M3: one visible snackbar only) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-open-start / k3-open-end | LifecycleDetail | Open (end = fully stretched) |
| k3-close-start / k3-close-end | LifecycleDetail | Close (source drag = swipe) |
| k3-action | { source } | Action clicked (then dismisses) |

### Slots

| Name | Description |
| --- | --- |
| (default) | Label (1 line in expressive, up to 2 in standard) |
| icon | Custom leading content (SVG, k3-avatar…) |
| action | Optional action control |
| trailing | Optional trailing content (before built-in close) |

### CSS parts

| Name | Description |
| --- | --- |
| container | Bar surface |
| brand | Brand mark (opening) |
| icon | Leading icon box |
| avatar | Leading round image |
| loader | Loading indicator box |
| text | Label + supporting text |
| label | Label |
| supporting | Second line |
| trailing-group | Action + trailing + dismiss |
| action | Action wrapper |
| action-button | Built-in action button |
| trailing | Trailing slot wrapper |
| dismiss | Close icon button |

### Accessibility

Polite live region for short messages. Provide close-label when dismissible. Keep action text short.

**Focus**

When open, action and dismiss receive focus; do not steal focus from critical workflows without need.

**Keyboard**

| Key | Action |
| --- | --- |
| Escape | Dismiss when focus is inside |
| Tab | Action and dismiss controls |

## Status (`k3-status`)

Tonal chip · boolean or semantic · leading / trailing icon.

- Tags: `k3-status`
- Import: `import '@kam3leon/k3ui/components/k3-status'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/status

### Usage

```html
<k3-status status="false" value="32.3%"></k3-status>
<k3-status status="true" value="67.7%"></k3-status>
<k3-status status="warning" value="12 pending"></k3-status>
<k3-status status="success" value="Off" disabled></k3-status>
<k3-status status="success" value="Premium" position="trailing"
  color="#111827" text-color="#111827" bg-color="#fde68a" icon-color="#fde68a"></k3-status>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| status | boolean \| success\|error\|warning\|info\|neutral | neutral | true → success · false → error · or explicit variant |
| value | string \| number | '' | Label in the pill (default slot fallback) |
| show-icon | boolean | true | Overhanging icon circle |
| position | 'leading'\|'trailing' | leading | Icon edge (logical; mirrors in RTL) |
| rtl | boolean | false | Force dir=rtl on the host |
| icon | string | '' | Material Symbol override (default per variant) |
| disabled | boolean | false | Muted · non-interactive |
| color | string | '' | Tone (circle); text/bg derive if unset |
| text-color | string | '' | Label color override |
| bg-color | string | '' | Pill background override |
| icon-color | string | '' | Glyph color in the circle |
| accessible-label | string | '' | aria-label override |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Label content (overrides value) |
| icon | Custom icon inside the circle (replaces default glyph) |

### CSS parts

| Name | Description |
| --- | --- |
| chip | Pill surface |
| icon | Overhanging circle |
| label | Text span |

### Accessibility

Host role=status with an aria-label from the tone and value (override with accessible-label). Disabled sets aria-disabled. The icon circle is aria-hidden. Default glyphs: check · close · warning · info · remove.

**Focus**

Non-interactive — not in the tab order. Disabled is pointer-events none.

**Keyboard**

_N/A — Non-interactive status — no key handling_

## Toast (`k3-toast`)

Stacked toasts · type icons · action · promise · max 3 · swipe to dismiss.

- Tags: `k3-toast`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-toast'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/toast

### Usage

```html
<!-- Optional host (auto-mounted by the API) -->
<k3-toast position="bottom-right" limit="3" timeout="5000"></k3-toast>
```

```js
const toast = window.K3UI.toast;

await toast.success("Changes saved", { description: "Synced across devices." });
await toast.error("Couldn't send", {
  action: { label: "Retry", onClick: () => retry() },
});

// Stack max 3 — older fade until a slot frees
await toast.info("One");
await toast.info("Two");
await toast.info("Three");
await toast.warning("Four — queued behind");

await toast.promise(upload(file), {
  loading: "Uploading…",
  success: (r) => `Uploaded ${r.name}`,
  error: "Upload failed",
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| position | 'bottom-right'\|'bottom-left'\|'bottom-center' | bottom-right | Corner the stack sits in |
| limit | number | 3 | Max visible toasts — older fade until a slot frees |
| timeout | number | 5000 | Default auto-dismiss ms (`0` = indefinite) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| K3UI.toast.show | (options) => Promise<string> | Any toast — returns id |
| K3UI.toast.info / success / warning / error | (title, options?) => Promise<string> | Typed shorthands |
| K3UI.toast.promise | (promise, states) => Promise<string> | Loading → success / error |
| K3UI.toast.dismiss | (id?) => void | Close one toast, or all |

### Events

_None._

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| viewport | Stack region |
| toast | One toast card |
| content | Inner flex row |
| title | Title text |
| description | Supporting text |
| action | Optional action button |
| close | Dismiss control |

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

Toasts live in a labelled region and are announced politely without stealing focus. Timers pause while the stack is hovered or focused. Don't put the only way to do something in a toast — it disappears on its own.

**Focus**

Hover or focus the stack to expand · Escape dismisses the front toast · F6 focuses the region when present.

**Keyboard**

| Key | Action |
| --- | --- |
| Escape | Dismiss the front toast when the region is focused |
| Tab | Action and dismiss controls |

## Tooltip (`k3-tooltip`)

Plain or rich (header + actions) — top · bottom · left · right · start · end + corners.

- Tags: `k3-tooltip`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-tooltip'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/tooltip

### Usage

```html
<k3-tooltip variant="plain" position="top" content="Helpful tip">
  <k3-button variant="tonal">Hover me</k3-button>
</k3-tooltip>

<k3-tooltip variant="rich" position="top" headline="Rich tip" content="Supporting text for denser help.">
  <k3-button variant="outlined">Rich</k3-button>
  <k3-button slot="actions" size="xs" variant="text">Learn more</k3-button>
</k3-tooltip>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| variant | 'plain'\|'rich' | plain | Plain inverse · rich surface + actions |
| content | string | '' | Plain label · rich supporting text |
| headline | string | '' | Rich subhead / title |
| position | 'top'\|'bottom'\|'left'\|'right'\|'start'\|'end'\|'top-start'\|'top-end'\|'bottom-start'\|'bottom-end' | top | Side of the anchor (logical start/end + corners) |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Anchor content |
| headline | Rich title (optional) |
| content | Plain / rich body (optional) |
| actions | Rich action buttons (k3-button) |

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

Never put essential information only in a tooltip. Anchor must have an accessible name.

**Focus**

Shows on hover and keyboard focus of the anchor. Escape dismisses rich tips.

**Keyboard**

| Key | Action |
| --- | --- |
| Escape | Dismiss rich tip when open |
| Tab / focus | Show on focus of anchor |

### Notes

- Open tip must use top-layer (`popover`) or `position: fixed` — never clipped by `overflow: hidden` ancestors (dialogs, cards, scrollports).

