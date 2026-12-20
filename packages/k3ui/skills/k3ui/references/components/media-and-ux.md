<!-- GENERATED — do not edit; npm run skills:gen -->

# Media & UX

Animation, utilities, and UX extras (`@kam3leon/k3ui/ux`).

Index: [components.md](../components.md)

## Card holographic (`k3-holo-card`)

Trading-card foil — the card tilts toward the pointer while a rainbow foil and a glare follow the light.

- Tags: `k3-holo-card`
- Import: `import '@kam3leon/k3ui/components/k3-holo-card'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/card-holo

### Usage

```html
<k3-holo-card class="trading-card" effect="prism">
  <img src="card.png" width="630" height="880" alt="Aurora crystal card" />
</k3-holo-card>

<!-- Gentler tilt on a photo -->
<k3-holo-card effect="prism" max-rotate="8">
  <img src="photo.jpg" alt="Snowy peaks at dusk" />
</k3-holo-card>

<!-- Add-on foils (k3ui/holo-effects.css): holo · reverse · cosmos · rainbow · rainbow-alt ·
     secret · v · vmax · vstar · full-art · shiny · radiant · full-art-wave -->
<k3-holo-card class="trading-card" effect="cosmos">
  <img src="card.png" width="630" height="880" alt="Aurora crystal card" />
</k3-holo-card>
```

```js
// 13 more foils — GPL-3.0 add-on, outside the MIT bundle (ships its ./img folder)
import "k3ui/holo-effects.css";

// Follow the phone tilt (call from a tap — iOS asks first)
const card = document.querySelector('k3-holo-card');
button.addEventListener('click', async () => {
  if (!(await card.enableMotion())) console.info('No motion sensor here');
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| effect | 'prism'\|'none'\|string | prism | Built-in foil; 13 more with k3ui/holo-effects.css (GPL-3.0) |
| effect (add-on) | 'holo'\|'reverse'\|'cosmos'\|'rainbow'\|'rainbow-alt'\|'secret'\|'v'\|'vmax'\|'vstar'\|'full-art'\|'shiny'\|'radiant'\|'full-art-wave' | — | Foils of k3ui/holo-effects.css |
| max-rotate | number | 15 | Maximum tilt (deg), 0 = flat |
| reset-delay | number | 250 | Delay before settling back (ms) |
| motion-range | number | 20 | Device tilt reaching the card edge (deg) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| enableMotion | () => Promise<boolean> | Follow the device tilt (call from a tap) |
| disableMotion | () => void | Back to pointer / touch |
| motionActive | boolean (get) | Device tilt drives the card |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Card artwork (<img>, <picture>, <svg>…) |

### CSS parts

| Name | Description |
| --- | --- |
| card | Tilted card, clips the light layers |
| shine | Foil layer (::before / ::after free for effects) |
| glare | Light reflection |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Card lenticular (`k3-lenticular-card`)

Like a 3D postcard — tilting the card switches between its views, interleaved in thin stripes.

- Tags: `k3-lenticular-card`
- Import: `import '@kam3leon/k3ui/components/k3-lenticular-card'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/card-lenticular

### Usage

```html
<k3-lenticular-card>
  <img src="day.svg" width="630" height="880" alt="The crystal by day" />
  <img src="night.svg" width="630" height="880" alt="The crystal by night" />
</k3-lenticular-card>

<!-- Three views, switched top to bottom -->
<k3-lenticular-card axis="y" transition="0.3">
  <img src="forest.jpg" alt="Forest" />
  <img src="meadow.jpg" alt="Meadow" />
  <img src="lake.jpg" alt="Lake" />
</k3-lenticular-card>
```

```js
const card = document.querySelector('k3-lenticular-card');
card.addEventListener('k3-change', (e) => console.log('view', e.detail.index, e.detail.label));
card.show(1); // go to the second view
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| axis | 'x'\|'y' | x | Views change left → right or top → bottom |
| rest-frame | number | 0 | View shown at rest |
| transition | number | 0.5 | Switch width, 0 sharp … 1 gradual |
| max-rotate | number | 12 | Maximum tilt (deg), 0 = flat |
| reset-delay | number | 400 | Delay before the rest view (ms) |
| motion-range | number | 20 | Device tilt to the last view (deg) |
| keyboard | boolean | true | Arrow / Home / End keys ("false" to turn off) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| show | (index) => void | Go to a view and stay there |
| enableMotion | () => Promise<boolean> | Follow the device tilt (call from a tap) |
| disableMotion | () => void | Back to pointer / touch / keys |
| index | number (get) | Most visible view |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { index, label } | The most visible view changed |

### Slots

| Name | Description |
| --- | --- |
| (default) | Views, first to last — each child gets slot="frame-N" |

### CSS parts

| Name | Description |
| --- | --- |
| card | Tilted card |
| frame | Wrapper of each view |
| lens | Plastic ridges |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Card scratch (`k3-scratch-card`)

Scratch-off layer — silver, gold or an image, scratched away with the mouse, a finger or a pen.

- Tags: `k3-scratch-card`
- Import: `import '@kam3leon/k3ui/components/k3-scratch-card'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/card-scratch

### Usage

```html
<k3-scratch-card type="line" cover="silver">
  <img src="prize.png" width="630" height="880" alt="You won a rare card" />
</k3-scratch-card>

<!-- Other brushes / metals -->
<k3-scratch-card cover="gold" type="spray" radius="50" reveal-at="60">
  <img src="coast.jpg" alt="Sandy beach at sunrise" />
</k3-scratch-card>

<k3-scratch-card type="brush" reveal-duration="400" label="">
  <img src="lake.jpg" alt="Mountain lake" />
</k3-scratch-card>
```

```js
const card = document.querySelector('k3-scratch-card');
card.addEventListener('k3-scratch', (e) => console.log(Math.round(e.detail.percent) + ' %'));
card.addEventListener('k3-reveal', () => console.log('revealed'));
// card.type = 'spray' · card.cover = 'gold' · card.reset()
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| type | 'line'\|'circle'\|'spray'\|'brush' | line | Erase style |
| radius | number | 30 | Line width · circle radius · spray diameter (px) |
| spray-points · spray-dot-size | number | 30 · 4 | Spray dots per step · dot size (px) |
| brush | string | '' | Brush image URL (empty = built-in) |
| cover | 'silver'\|'gold'\|URL | silver | Scratch layer |
| label | string | Scratch here | Engraved text (localized; "" = none) |
| reveal-at | number | 50 | Share (%) revealing the rest on release |
| reveal-duration | number | 0 | Final fade (ms), 0 = at once |
| revealed | boolean | false | Everything revealed — set to reveal |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| reveal | () => void | Reveal everything |
| reset | () => void | Put an intact cover back |
| percent | number (get) | Scratched share, 0 … 100 |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-scratch | { percent } | While scratching, and on reset |
| k3-reveal | { percent: 100 } | Once, when everything is revealed |
| k3-error | { reason: 'cover'\|'brush' } | Image not loaded (silver / built-in brush used) |

### Slots

| Name | Description |
| --- | --- |
| (default) | Content to reveal |

### CSS parts

| Name | Description |
| --- | --- |
| content | Revealed content |
| cover | Scratch layer (canvas) |
| reveal | Keyboard “Reveal all” button |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Confetti (`k3-confetti`)

Canvas bursts — presets from the canvas-confetti gallery · vendored engine (no npm dep).

- Tags: `k3-confetti`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-confetti'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/confetti

### Usage

```html
<k3-confetti id="celebrate"></k3-confetti>
<k3-button variant="filled" onclick="document.getElementById('celebrate').presetFire('basic')">
  Celebrate
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('celebrate').rain()">
  Rain
</k3-button>
```

```js
import { ConfettiPresets, rain } from '@kam3leon/k3ui/ux';
// Imperative (no element required) — UX helpers stay off the CDN full bundle:
ConfettiPresets.fireBasic();
ConfettiPresets.fireFireworks();
rain({ count: 250, gravity: 1.15, duration: 9 });
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| preset | ConfettiPresetId \| '' | '' | Named demo preset (canvas-confetti gallery). |
| auto-fire | boolean | false | Fire `preset` (or default basic) when connected. |
| disable-for-reduced-motion |  |  | Honor `prefers-reduced-motion` (default true). |
| particle-count |  |  | Particle count for `fire()` without options. |
| spread |  |  |  |
| angle |  |  |  |
| use-host-canvas | boolean | false | Use an in-host canvas instead of the fullscreen body overlay. |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-confetti-start | — | — before a burst |
| k3-confetti-end | — | — when the burst animation settles |

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Countdown (`k3-countdown`)

Timer — duration or end date · segment cells · auto-start.

- Tags: `k3-countdown`, `k3-text-field`
- Import: `import '@kam3leon/k3ui/components/k3-countdown'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/countdown

### Usage

```html
<!-- Duration (ms) -->
<k3-countdown time="3600000" format="HH : mm : ss" segments with-labels></k3-countdown>

<!-- Absolute end (ISO) -->
<k3-countdown end-date="2030-01-01T00:00:00.000Z" format="DD : HH : mm : ss" segments with-labels></k3-countdown>

<!-- Pair with a datetime field -->
<k3-text-field id="end" type="datetime-local" label="End"></k3-text-field>
<k3-countdown id="cd" format="DD : HH : mm : ss" segments with-labels></k3-countdown>
```

```js
const end = document.getElementById("end");
const cd = document.getElementById("cd");
end?.addEventListener("k3-change", () => {
  if (end.value) cd.endDate = new Date(end.value).toISOString();
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| time | number | 0 | Duration ms (if no end-date) |
| end-date | string | null | ISO end timestamp |
| format | string | HH : mm : ss | Display format |
| segments | boolean | false | Separate cells |
| with-labels | boolean | false | Unit labels under segments |
| auto-start | boolean | true | Start on connect |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| start / pause / reset | () => void | Playback control |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | { remaining } | Tick (ms left) |
| k3-end | — | Reached zero |

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-text-field` — M3 text field — filled · outlined · standard.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Drag & drop (`k3-dnd`)

Shared primitives — attachSortable, attachDraggable + attachDroppable (K3UI.dnd).

- Tags: `k3-dnd`
- Import: `import '@kam3leon/k3ui/components/k3-dnd'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/dnd

### Usage

```html
<!-- Sortable surfaces use attachSortable / K3UI.dnd -->
```

```js
// import { attachSortable } from "k3ui";
```

### Attributes / Properties

_None._

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Announce reorder/drop success; keep a non-pointer path.

**Focus**

Provide keyboard reorder beside drag handles.

**Keyboard**

_N/A — Provide keyboard reorder alternatives beside drag handles_

## Firework (`k3-firework`)

Fullscreen canvas fireworks · pointer-events none.

- Tags: `k3-firework`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-firework'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/firework

### Usage

```html
<k3-firework id="fw" auto-start layer="front" sound size="3" quality="3"></k3-firework>
<k3-button variant="filled" onclick="document.getElementById('fw').launchBurst(2)">
  Salvo ×2
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('fw').celebrate()">
  Celebrate
</k3-button>
```

```js
const fw = document.getElementById('fw');
fw.enableSound(); // after a user gesture — exact MP3 samples (lazy-loaded)
/* dark-mode (default): classic k3ui dark + sky layer above surface */
fw.darkMode = true;
fw.launchBurst(3);
fw.playSequence([{ count: 2 }, { count: 3 }, { finale: true }]);
fw.addEventListener('k3-firework-sky', (e) => {
  console.log(e.detail.phase, e.detail.theme); // enter|exit · light|dark
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| auto-start | boolean | true | Start the render loop on connect |
| layer | 'front'\|'behind' | front | Overlay z-index front (450) or behind (−1) |
| quality | 1\|2\|3 | 2 | Particle density |
| shell | ShellTypeName | Random | Shell shape family |
| size | number | 3 | Shell size (~0–5) |
| auto-launch | boolean | false | Random automatic salvos |
| finale | boolean | false | Intense finale when auto-launch |
| sound | boolean | false | Enable Web Audio (needs user gesture) |
| sound-mode | 'synth'\|'samples' | samples | Exact v1 mp3 samples (default, lazy-loaded) or synth (size trade-off) |
| trails | boolean | true | Colored flight trails |
| scale-factor | number | 1 | Global zoom of the stage |
| disable-for-reduced-motion | boolean | true | Skip when prefers-reduced-motion |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| start / pause / reset | () => void | Run · pause · clear |
| launch | (opts?) => void | Single shell |
| launchBurst | (n, opts?) => void | N shells across the sky |
| celebrate | (opts?) => void | Preset 2 › 3 › 2 › finale |
| playSequence | (salvos, opts?) => void | Custom sequence |
| enableSound / disableSound | () => void | Audio after gesture |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-firework-start | — | Loop started / resumed |
| k3-firework-stop | — | Paused or reset |
| k3-firework-launch | { type, … } | Manual launch / burst / sequence |

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Gestures (`k3-gestures`)

Tap · long-press · swipe · pan · rotate · scale · repeat · sequence — detectGesture or k3-*-gesture.

- Tags: `k3-gestures`
- Import: `import '@kam3leon/k3ui/components/k3-gestures'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/gestures

### Usage

```html
<!-- See Gestures utility demos — attach via K3UI.gestures -->
```

```js
// import { attachGestures } from "k3ui";
```

### Attributes / Properties

_None._

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Always offer a button/keyboard path equivalent to the gesture.

**Focus**

Demo pads are focusable for keyboard discovery; real UIs need non-gesture fallbacks.

**Keyboard**

_N/A — Pointer/touch gestures — provide non-gesture fallbacks_

## Halftone (`k3-halftone`)

Screen-print halftone — separated inks on rotated screens, dots true to the tones.

- Tags: `k3-halftone`
- Import: `import '@kam3leon/k3ui/components/k3-halftone'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/halftone

### Usage

```html
<!-- Screen print of an image: separated inks, rotated screens -->
<k3-halftone preset="poster" size="9">
  <img src="photo.jpg" alt="Harbour at dusk" />
</k3-halftone>

<!-- Process CMYK, perfect register, elliptical dots -->
<k3-halftone preset="cmyk" shape="ellipse" misregistration="0" size="7">
  <img src="photo.jpg" alt="" />
</k3-halftone>

<!-- Your own spot inks -->
<k3-halftone inks='[{"color":"#0b3d91","angle":45,"channel":"luma"},{"color":"#ff6a00","angle":15,"channel":"mk"}]'>
  <img src="photo.jpg" alt="" />
</k3-halftone>

<!-- Any other content keeps the CSS dot overlay -->
<k3-halftone size="10" intensity="0.6" animated>
  <div style="aspect-ratio:16/10;background:linear-gradient(135deg,#f59e0b,#db2777,#6366f1)"></div>
</k3-halftone>
```

```js
const print = document.querySelector("k3-halftone");
print.addEventListener("k3-render", (e) => console.log(e.detail.dots, "dots"));
await print.download("poster.png"); // composited PNG
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| mode | 'auto'\|'print'\|'overlay' | auto | print for images, overlay otherwise |
| preset | 'poster'\|'cmyk'\|'riso'\|'mono' | cmyk | Ink set (print) |
| inks | JSON | '' | Custom inks [{color, angle, channel, offset}] |
| shape | 'circle'\|'ellipse'\|'square'\|'line' | circle | Dot shape (print) |
| size | number | 4 | Screen pitch (CSS px) |
| contrast · black · dot-gain | number | 1.3 · 0.9 · 0 | Tones · black generation · ink spread |
| angle · misregistration | number | 0 · 0 | Screen rotation · plate offset |
| paper · grain · roughness | string · number | cream · 0 · 0 | Stock (print) |
| ink-opacity | number | 1 | Ink opacity (print) |
| src · alt | string | '' | Image without slot · accessible name |
| intensity · color | number · string | 0.55 · #0a0a0a | Overlay opacity · dot / mono ink colour |
| tone | 'dark'\|'light' | dark | Ink on paper · light ink on dark stock |
| animated · duration | boolean · number | true · 12000 | Drifting register / grid (ms) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| toBlob | (type?, width?) => Promise<Blob> | Composited print |
| download | (filename?) => Promise<void> | Save as PNG / JPEG |
| refresh | () => void | Re-print (e.g. after drawing into a slotted canvas) |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-render | { mode, width, height, dots, ms } | After each print |
| k3-error | { reason: 'load'\|'cross-origin'\|'canvas' } | Falls back to the overlay |

### Slots

| Name | Description |
| --- | --- |
| (default) | <img> / <canvas> / <video> to print, or any content (overlay) |

### CSS parts

| Name | Description |
| --- | --- |
| print | Paper + ink plates |
| screen | Overlay dot screen |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Icons burst (`k3-icons-burst`)

Pointer-following particles — heart / star / like · hover on the target only · WAAPI only.

- Tags: `k3-icons-burst`, `k3-button`, `k3-card`
- Import: `import '@kam3leon/k3ui/components/k3-icons-burst'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/icons-burst

### Usage

```html
<!-- Button — hearts may float past the chrome -->
<k3-icons-burst continuous icon="heart" color="#ff4b4b">
  <k3-button variant="filled">Sponsor</k3-button>
</k3-icons-burst>

<!-- Card — hover only on the card; stars may rise above -->
<k3-icons-burst block continuous icon="star" color="#ffb300">
  <k3-card variant="outlined">Hover me</k3-card>
</k3-icons-burst>

<!-- Text — fewer / larger likes that rise like the button hearts -->
<k3-icons-burst continuous icon="like" color="#1e88e5" count="4" style="--k3-icons-burst-particle-size: 1.85rem">
  <h1>Love this headline</h1>
</k3-icons-burst>
```

```js
document.querySelector('k3-icons-burst')?.burst(12);
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| trigger | 'hover'\|'click'\|'both' | hover | When to spawn particles |
| continuous | boolean | true | Keep pulsing at the pointer while hovered |
| block | boolean | false | Block host for cards / full-width targets |
| clip | boolean | false | Keep flight inside the target (soft fade, no hard cut) |
| icon | 'heart'\|'star'\|'like' | heart | Particle glyph |
| count | number | 10 | Particles per burst |
| color | string | '' | Accent (also --k3-icons-burst-color) |
| --k3-icons-burst-particle-size | CSS length | 1.25rem | Base particle size (likes / hearts / stars) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| burst | (count?) => void | Fire at last pointer (or centre) |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Any target surface (button, card, h1, p, …) |

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.
- `k3-card` — M3 / M3 Expressive Card — filled · outlined · elevated.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Iso filter (`k3-iso-filter`)

Isotope-style filter + masonry — chip filters, data-filter items, no Isotope.js.

- Tags: `k3-iso-filter`, `k3-chip-set`, `k3-chip`
- Import: `import '@kam3leon/k3ui/components/k3-iso-filter'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/iso-filter

### Usage

```html
<k3-iso-filter layout="masonry" column-width="72" gap="8" filter="*">
  <k3-chip-set slot="filters" selection="single" aria-label="Groups">
    <k3-chip variant="filter" value="*" selected>All</k3-chip>
    <k3-chip variant="filter" value="alkali">Alkali</k3-chip>
    <k3-chip variant="filter" value="noble">Noble gas</k3-chip>
  </k3-chip-set>
  <div data-filter="alkali">Li</div>
  <div data-filter="alkali">Na</div>
  <div data-filter="noble">He</div>
  <div data-filter="noble">Ne</div>
</k3-iso-filter>
```

```js
const iso = document.querySelector('k3-iso-filter');
iso.addEventListener('k3-filter-change', (e) => console.log(e.detail.filter));
// Or set programmatically:
// iso.filter = 'alkali';
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| filter | string | '*' | Active token (* = all) |
| layout | 'masonry'\|'grid' | masonry | Pack mode |
| gap | number | 8 | Gutter (px) |
| column-width | number | 72 | Target column width (masonry) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| setFilter | (value) => void | Set filter + relayout |
| refresh | () => void | Re-apply filter + pack |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-filter-change | { filter } | After filter changes |

### Slots

| Name | Description |
| --- | --- |
| filters | Chip set / filter UI (listens to k3-change) |
| (default) | Items with data-filter or data-category |

### CSS parts

| Name | Description |
| --- | --- |
| toolbar | Filters row |
| board | Items board |

### Related tags

- `k3-chip-set` — M3 chip set — groups chips, selection + arrow-key focus + optional sortable.
- `k3-chip` — Material 3 Expressive Chip — assist · filter · input · suggestion · status.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Keyboard (`k3-keyboard`)

Press · release · chords (2–3+ keys) — attachKeyboard · bindChord · K3UI.keyboard.

- Tags: `k3-keyboard`
- Import: `import '@kam3leon/k3ui/components/k3-keyboard'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/keyboard

### Usage

```html
<!-- Focus target + attachKeyboard / bindChords — see Keyboard demos -->
```

```js
import { bindChords, attachKeyboard } from "k3ui";
const off = bindChords(document, {
  "control+k": () => console.log("chord"),
}, { ignoreFields: true });
// off();
```

### Attributes / Properties

_None._

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Use ignoreFields for shortcuts; never trap keys inside text fields.

**Focus**

Demo pads need focus before key events are captured.

**Keyboard**

| Key | Action |
| --- | --- |
| Any key | down / up via attachKeyboard |
| Chords | bindChord / bindChords |

## Marquee (`k3-marquee`)

Ticker in px/s — edge or seamless loop · logos · pause on hover / button · pause at each item.

- Tags: `k3-marquee`
- Import: `import '@kam3leon/k3ui/components/k3-marquee'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/marquee

### Usage

```html
<!-- Enters from the right edge, then loops -->
<k3-marquee start="edge" speed="90">
  <span>Breaking · k3ui marquee</span>
</k3-marquee>

<!-- Covered from the first frame, seamless loop -->
<k3-marquee speed="70" gap="40" separator="•">
  <span>Seamless infinite loop</span>
</k3-marquee>

<!-- Logos -->
<k3-marquee speed="50" gap="56" pause-on-hover aria-label="Partners">
  <img src="/logos/nova.svg" alt="Nova" height="36" />
  <img src="/logos/orbit.svg" alt="Orbit" height="36" />
</k3-marquee>

<!-- Classic pass, vertical -->
<k3-marquee mode="classic" direction="up" style="--k3-marquee-height: 10rem">
  <p>Credits…</p>
</k3-marquee>

<!-- Pause at each item (start hits the near edge) -->
<k3-marquee pause-at-items item-pause="1.5" speed="70" gap="64">
  <span>Headline one</span>
  <span>Headline two</span>
  <span>Headline three</span>
</k3-marquee>
```

```js
const marquee = document.querySelector("k3-marquee");
marquee.textSize = 26;                       // text version: px or CSS length
marquee.textFont = '"Google Sans", sans-serif';
marquee.drag = true;                         // grab to move (mouse, pen, touch)
pauseButton.addEventListener("click", () => marquee.toggle());

// HTML you do not control: sanitized (no script, no handlers, safe URLs only)
marquee.html = cmsHtml;
marquee.addEventListener("k3-sanitize", (e) => console.warn(e.detail.removed));
marquee.addContent("<b>New</b> item", { html: true });

// Fixed badge + template:
// <k3-marquee variant="tonal"><span slot="label">Live</span>…</k3-marquee>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| mode | 'infinite'\|'classic' | infinite | Seamless loop · edge-to-edge pass |
| start | 'filled'\|'edge' | filled | Infinite: covered at once · enters from the far edge |
| direction | 'left'\|'right'\|'up'\|'down' | left | Scroll direction (up / down need a height) |
| speed | number | null | Px/s (MarqueeJS) — overrides duration |
| duration | number | 20 | Seconds per loop when speed is unset |
| gap | number | 80 | Px between items and copies |
| separator | string | '' | Text between copies (e.g. •) |
| clone-count | 'auto'\|number | auto | Copies (max 15) |
| pause-on-hover | boolean | false | Pause while hovered |
| pause-on-focus | boolean | true | Pause while focus is inside |
| pause-at-items | boolean | false | Dwell when each item’s start hits the near edge |
| item-pause | number | 1.5 | Dwell seconds when pause-at-items is on |
| text-size · text-font · text-weight | string | '' | Text version: 26 · "Georgia, serif" · 700 |
| html | string | null | Untrusted HTML — sanitized (allowlist), fires k3-sanitize |
| drag | boolean | false | Grab to move (mouse, pen, touch) |
| pause-on-scroll | boolean | false | Pause while the page scrolls |
| variant | 'plain'\|'tonal'\|'filled'\|'outlined' | plain | Band surface (templates) |
| paused · autoplay | boolean | false · true | Paused by API / control · start on connect |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| start / play · pause / stop · resume · toggle | () => void | Playback (stop keeps the position) |
| restart | () => void | Back to the starting position |
| addContent · replaceContent | (items, { html? }) => void | Text items, or sanitized HTML with { html: true } |
| getContentList | () => string[] | Text of each item (label excluded) |
| recalculate | () => void | Re-measure after layout changes |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-pause · k3-play | { source } | Paused / resumed by the API or a control |
| k3-item-pause | { index, offset } | Item dwell started (pause-at-items) |
| k3-loop | { count } | A full lap was completed |
| k3-sanitize | { removed } | HTML content was cleaned (what was removed) |

### Slots

| Name | Description |
| --- | --- |
| (default) | Items: text, links, images, chips… |
| label | Fixed badge before the band (e.g. Live) |

### CSS parts

| Name | Description |
| --- | --- |
| band · label | Surface (variant) · fixed badge |
| viewport · track · set | Clip area · moving strip · one copy |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Masonry (`k3-masonry`)

Cascading column pack — variable-height tiles without Isotope.js.

- Tags: `k3-masonry`
- Import: `import '@kam3leon/k3ui/components/k3-masonry'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/masonry

### Usage

```html
<k3-masonry gap="12" column-width="160">
  <div style="min-block-size:6rem;background:#eaddff">A</div>
  <div style="min-block-size:9rem;background:#ffd8e4">B</div>
  <div style="min-block-size:5rem;background:#c8ebd1">C</div>
  <div style="min-block-size:11rem;background:#c4e7ff">D</div>
</k3-masonry>
```

```js
document.querySelector('k3-masonry')?.layout();
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| gap | number | 8 | Gutter (px) |
| column-width | number | 180 | Target column width |
| columns | number | 0 | Fixed column count (0 = auto) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| layout | () => void | Force re-pack |

### Events

_None._

### Slots

| Name | Description |
| --- | --- |
| (default) | Tiles / cards of any height |

### CSS parts

| Name | Description |
| --- | --- |
| viewport | Positioned pack root |

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Media hotkeys (`k3-keyboard-media`)

Space/K · ←/→ · N/P · M — bindMediaHotkeys on top of K3UI.keyboard (utility for any media host).

- Tags: `k3-keyboard-media`
- Import: `import '@kam3leon/k3ui/components/k3-keyboard-media'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/keyboard-media

### Usage

```html
<!-- bindMediaHotkeys — wire to your media host -->
```

```js
import { bindMediaHotkeys } from "k3ui";
bindMediaHotkeys({
  toggle: () => player.toggle(),
  seekBy: (d) => player.seek(player.currentTime + d),
  next: () => player.next(),
  prev: () => player.prev(),
  mute: () => player.setMuted(!player.muted),
}, { seekStepSec: 5 });
```

### Attributes / Properties

_None._

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Document shortcuts near the player; keep field focus safe.

**Focus**

Hotkeys ignore focused fields; focus the page for demos.

**Keyboard**

| Key | Action |
| --- | --- |
| Space / K | Toggle |
| ← / → | Seek |
| N / P | Next / prev |
| M | Mute |

## Mouse (`k3-mouse`)

Buttons · move · drag · wheel · click — attachMouse · K3UI.mouse.

- Tags: `k3-mouse`
- Import: `import '@kam3leon/k3ui/components/k3-mouse'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/mouse

### Usage

```html
<!-- attachMouse on a surface — see Mouse demos -->
```

```js
import { attachMouse } from "k3ui";
const m = attachMouse(el, { dragThreshold: 4 });
m.on("drag", (d) => console.log(d.totalX, d.totalY));
```

### Attributes / Properties

_None._

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Do not rely on hover alone — provide click/keyboard equivalents.

**Focus**

Pad is focusable for discovery; pointer events drive the API.

**Keyboard**

_N/A — Pointer utility — not keyboard_

## Orb face (`k3-orb-face`)

Agent mascot with eight poses, pointer gaze and a speech waveform — Material colours for light and dark.

- Tags: `k3-orb-face`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-orb-face'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/orb-face

### Usage

```html
<k3-orb-face
  id="agent"
  size="168"
  pose="idle"
  aria-label="Assistant is idle"
></k3-orb-face>
<k3-button variant="filled" onclick="document.getElementById('agent').playTurn('done')">
  Play turn
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('agent').pose='listening'">
  Listening
</k3-button>
```

```js
const face = document.getElementById('agent');
face.addEventListener('k3-orb-face-pose', (e) => {
  face.setAttribute('aria-label', `Assistant is ${e.detail.pose}`);
});
// Drive from your chat / tool loop:
face.pose = 'thinking';
face.pose = 'speaking';
face.pose = 'done';
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | number | 168 | Diameter in px (clamped 40…220) |
| pose | 'idle'\|'listening'\|'thinking'\|'speaking'\|'paused'\|'review'\|'done'\|'blocked' | idle | Eye shape + body gesture + cue |
| gaze | boolean | true | Eyes follow the pointer (fine pointer) |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| playTurn | (outcome?) => void | Scripted listen → think → speak → outcome |
| stopTurn | () => void | Cancel scripted turn → idle |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-orb-face-pose | { pose } | Pose changed |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| face | Root face host |
| orb | Coloured sphere |
| body | Clipped orb body |
| eyes | SVG eyes |
| cue | Status / waveform bubble |

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Parallax (`k3-parallax`)

Full-page wheel / touch parallax slides — CodePen-style stacked backgrounds.

- Tags: `k3-parallax`, `k3-parallax-slide`
- Import: `import '@kam3leon/k3ui/components/k3-parallax'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/parallax

### Usage

```html
<k3-parallax style="height: 70vh" sensitivity="30" lock-ms="600">
  <k3-parallax-slide
    background="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600"
    heading="Full Page Parallax Effect"
    subtitle="Scroll down and up to see the effect!"
  ></k3-parallax-slide>
  <k3-parallax-slide
    background="https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600"
    heading="Second slide"
    subtitle="Wheel, swipe, or arrow keys."
  ></k3-parallax-slide>
  <k3-parallax-slide
    background="linear-gradient(135deg, #1e3a5f, #0f172a)"
    heading="Third slide"
    subtitle="Tune overlay, offsets, and sensitivity."
  ></k3-parallax-slide>
</k3-parallax>
```

```js
const el = document.querySelector('k3-parallax');
el?.addEventListener('k3-parallax-change', (e) => {
  console.log('slide', e.detail.index);
});
// el.next(); el.previous(); el.goTo(2);
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sensitivity |  |  | Wheel delta threshold (higher = less sensitive). |
| lock-ms | number |  | Lock duration after a slide change (ms). |
| throttle-ms |  |  | Wheel listener throttle (ms). |
| parallax-offset |  |  | Background translate offset (CSS length). |
| content-offset |  |  | Content translate when off-screen (CSS length). |
| transition-ms |  |  | Slide transition duration (ms). |
| overlay |  |  | Dark overlay opacity 0–1. |
| disabled | boolean | false | Disable interaction. |
| disable-for-reduced-motion |  |  | Honor `prefers-reduced-motion` (default true). |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-parallax-change | CustomEvent | — `{ index, previousIndex, direction }` |

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-parallax-slide` — One full-bleed slide for K3Parallax.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Photo stack (`k3-photo-stack`)

Draggable photo stack — send the front card to the back.

- Tags: `k3-photo-stack`
- Import: `import '@kam3leon/k3ui/components/k3-photo-stack'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/photo-stack

### Usage

```html
<k3-photo-stack
  photos='[{"id":"1","src":"https://picsum.photos/id/1015/400/500","alt":"Lake"},{"id":"2","src":"https://picsum.photos/id/1016/400/500","alt":"Road"}]'
></k3-photo-stack>
```

```js
document.querySelector('k3-photo-stack').addEventListener('k3-cycle', (e) => {
  console.log(e.detail.order);
});
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| photos | string \| PhotoStackPhoto[] | [] | JSON photos: id · src · alt · name? · role? |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-cycle | { order: string[] } | Front card moved to the back |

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

## Rating (`k3-rating`)

Stars · half steps · sizes · theme or custom colors · readonly.

- Tags: `k3-rating`
- Import: `import '@kam3leon/k3ui/components/k3-rating'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/rating

### Usage

```html
<!-- Default · 5 stars -->
<k3-rating value="3" label="Score"></k3-rating>

<!-- Half steps · size -->
<k3-rating value="3.5" step="0.5" size="lg" label="Review"></k3-rating>

<!-- Theme color roles -->
<k3-rating value="4" color="secondary"></k3-rating>
<k3-rating value="2" color="error"></k3-rating>

<!-- Custom colors -->
<k3-rating value="5" active-color="#f59e0b" inactive-color="#e5e7eb"></k3-rating>

<!-- Readonly · disabled -->
<k3-rating value="4" readonly></k3-rating>
<k3-rating value="2" disabled></k3-rating>

<!-- Custom icons (Material Symbol or SVG slot) -->
<k3-rating value="3" icon="favorite" color="error"></k3-rating>
<k3-rating value="4" max="5">
  <span slot="unchecked" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="star" aria-hidden="true"></span>
  <span slot="checked" class="ms notranslate" translate="no" lang="zxx" data-k3-icon="star" aria-hidden="true"></span>
</k3-rating>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | number |  |  |
| min | number |  |  |
| max | number |  |  |
| step | number |  |  |
| readonly | boolean | false |  |
| disabled | boolean | false |  |
| size | RatingSize |  |  |
| color | RatingColor |  |  |
| icon | string |  | Material Symbol ligature for default glyphs (default `star`). |
| icon-active | string \| undefined |  | Optional filled ligature; defaults to icon. |
| active-color | string \| undefined |  | Any CSS color — overrides theme role for the active (filled) layer. |
| inactive-color | string \| undefined |  | Any CSS color — overrides theme role for the inactive (empty) layer. |
| name | string \| undefined |  |  |
| label | string \| undefined |  |  |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-input | — | `{ value }` while dragging / changing |
| k3-change | — | `{ value }` on commit (change / click) |

### Slots

| Name | Description |
| --- | --- |
| unchecked | Custom empty icon (one node; copies via drop-shadow) |
| checked | Custom filled icon (one node; copies via drop-shadow) |

### CSS parts

_None._

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Scrollbar (`k3-scrollbar`)

Discreet edge scrollbar — .k3-scroll · edgeScrollbarStyles (no Windows arrows).

- Tags: `k3-scrollbar`
- Import: `import '@kam3leon/k3ui/components/k3-scrollbar'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- Docs: https://k3ui-expressive.vercel.app/#/scrollbar

### Usage

```html
<div class="k3-scrollbar" style="max-height:12rem; overflow:auto">
  …scrollable content…
</div>
```

### Attributes / Properties

_None._

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Accessibility

Do not remove scroll affordances; keep content reachable by keyboard.

**Focus**

Scrollports remain focusable when tabindex is set for keyboard scroll.

**Keyboard**

_N/A — Native scrollport — no host keyboard API_

## Signature (`k3-signature`)

Canvas pad — pen · initials · PNG / SVG · clear · touch.

- Tags: `k3-signature`
- Import: `import '@kam3leon/k3ui/components/k3-signature'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/signature

### Usage

```html
<k3-signature></k3-signature>
<k3-signature pen-color="#6750a4" initials="JD"></k3-signature>
<k3-signature disabled></k3-signature>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| pen-color | string | on-surface | Stroke color (CSS color) |
| background-color | string | transparent | Canvas fill |
| min-width / max-width | number | 0.5 / 2.5 | Stroke width range |
| show-clear | boolean | true | Clear action under pad |
| show-initials | boolean | true | Initials input + apply |
| initials | string | '' | Controlled initials (max 4) |
| show-hint | boolean | true | Placeholder when empty |
| disabled | boolean | false | Non-interactive · faded |
| readonly | boolean | false | View only · no actions |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| isEmpty | () => boolean | No strokes / stamp |
| clear | () => void | Wipe + emit |
| applyInitials | (text?) => void | Stamp initials |
| toDataURL / toSVG / toData | … | Export |
| fromData / fromDataURL | … | Restore |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-begin-stroke / k3-end-stroke | — | Stroke lifecycle |
| k3-clear | — | Pad cleared |
| k3-initials | { initials } | Initials stamped |
| k3-change | { empty, dataUrl? } | After stroke end, clear, or initials |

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

## Snow (`k3-snow`)

Canvas snowfall — same options as react-snowfall · independent engine (no React dep).

- Tags: `k3-snow`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-snow'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/snow

### Usage

```html
<k3-snow id="snowfall" auto-start snowflake-count="150"></k3-snow>
<k3-button variant="filled" onclick="const s=document.getElementById('snowfall'); s.isRunning ? s.stop() : s.start()">
  Stop / Start
</k3-button>
<k3-button variant="outlined" onclick="document.getElementById('snowfall').reset()">
  Reset
</k3-button>
```

```js
const el = document.getElementById('snowfall');
el.speed = [1, 3];
el.wind = [-0.5, 2];
el.radius = [0.5, 3];
// omit color → --k3-sys-color-primary (Material You · light & dark)
el.snowflakeCount = 200;

import { SnowEngine } from '@kam3leon/k3ui/ux';
const engine = new SnowEngine(null, { snowflakeCount: 150 });
engine.start();
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| auto-start | boolean | false | Start snowfall on connect |
| snowflake-count | number | 150 | Number of flakes (react-snowfall) |
| color | string | '' | Circle fill (empty → --k3-sys-color-primary) |
| speed | [number, number] | [1, 3] | Vertical speed px/frame @60fps |
| wind | [number, number] | [-0.5, 2] | Horizontal wind px/frame |
| radius | [number, number] | [0.5, 3] | Flake radius px |
| rotation-speed | [number, number] | [-1, 1] | Image rotation °/frame |
| opacity | [number, number] | [1, 1] | Image opacity range |
| change-frequency | number | 200 | Frames between wind/speed retargets |
| enable-3d-rotation | boolean | false | 3D tumble (circles + images) |
| images | CanvasImageSource[] | — | Custom flake images (JS property) |
| speed-min / speed-max | number | — | HTML helpers for speed tuple |
| wind-min / wind-max | number | — | HTML helpers for wind tuple |
| radius-min / radius-max | number | — | HTML helpers for radius tuple |
| use-host-canvas | boolean | false | In-host canvas (parent fill) vs fullscreen overlay |
| disable-for-reduced-motion | boolean | true | Skip animation when prefers-reduced-motion |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| start / stop / reset | () => void | Run · pause · clear |
| getEngine | () => SnowEngine | Shared canvas engine |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-snow-start | — | Snowfall began |
| k3-snow-stop | — | Snowfall stopped or reset |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| canvas | Host canvas when use-host-canvas |

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Sound FX (`k3-sound-fx`)

Interaction sounds — click · hover · enter · leave · mute SFX (not music).

- Tags: `k3-sound-fx`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-sound-fx'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/sound-fx

### Usage

```html
<k3-sound-fx sounds-path="/sounds/"></k3-sound-fx>
<k3-button
  data-k3-sound-click="click"
  data-k3-sound-hover="hover"
  data-k3-sound-enter="enter"
  data-k3-sound-leave="leave"
>Interactive</k3-button>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sounds-path | string | './assets/sounds/' | Base path for sound files (folder, trailing slash optional). |
| volume |  |  |  |
| hide-mute | boolean | false | Hide the built-in mute control (imperative mute still works). |
| muted | boolean | false | Reflect muted state. |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | — | — `{ muted }` when the user toggles SFX mute |

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Sparkle mouse (`k3-sparkle-mouse`)

Four-point stars that follow the pointer — twinkle, drift and fade.

- Tags: `k3-sparkle-mouse`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-sparkle-mouse'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/sparkle-mouse

### Usage

```html
<k3-sparkle-mouse id="sparkles" intensity="40" colors="primary, secondary, tertiary"></k3-sparkle-mouse>
<k3-button variant="filled" onclick="const s=document.getElementById('sparkles'); s.isRunning ? s.stop() : s.start()">
  Stop / Start
</k3-button>
<k3-button variant="outlined" onclick="document.getElementById('sparkles').clear()">
  Clear
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('sparkles').burst(innerWidth/2, innerHeight/2, 24)">
  Burst
</k3-button>
```

```js
const el = document.getElementById('sparkles');
el.intensity = 60;
/* 1–5 colours — theme roles, hex, rgb(), or any CSS */
el.colors = ['primary', 'secondary', 'tertiary'];
el.colors = ['primary', '#ffd54f', 'rgb(240 98 146)', 'error', 'outline'];
el.gravity = -40; // rise

import { SparkleEngine } from '@kam3leon/k3ui/ux';
const engine = new SparkleEngine(null, { intensity: 40 });
engine.start();
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| intensity | number | 20 | Trail density 0–100 % |
| colors | string[] | blue-violet palette | Comma list / JSON / theme roles (primary…) |
| size-min / size-max | number | 12 / 28 | Sparkle tip-to-tip size px |
| duration | number | 1100 | Mean life ms |
| spread | number | 36 | Scatter radius around pointer path |
| gravity | number | 0 | Downward pull px/s² (negative = rise) |
| touch | boolean | false | Also follow touch pointers |
| disabled | boolean | false | Pause emission |
| use-host-canvas | boolean | false | Clip to host box vs fullscreen overlay |
| disable-for-reduced-motion | boolean | true | Skip when prefers-reduced-motion |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| start / stop | () => void | Follow pointer · pause |
| clear | () => void | Remove live sparkles |
| burst | (x, y, count?) => number | Spawn at viewport point |
| getEngine | () => SparkleEngine | Shared canvas engine |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-sparkle-mouse-start | — | Pointer follow began |
| k3-sparkle-mouse-stop | — | Pointer follow stopped |

### Slots

_None._

### CSS parts

| Name | Description |
| --- | --- |
| canvas | Host canvas when use-host-canvas |

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Swipe deck (`k3-swipe-deck`)

Stacked swipe deck — drag or keyboard to dismiss the front card.

- Tags: `k3-swipe-deck`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-swipe-deck'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/swipe-deck

### Usage

```html
<k3-swipe-deck
  id="deck"
  items='[{"id":"1","title":"Aurora","body":"Swipe to continue."},{"id":"2","title":"Harbor","body":"Stack offset."}]'
></k3-swipe-deck>
<k3-button variant="tonal" onclick="document.getElementById('deck').reset()">Reset</k3-button>
```

```js
const deck = document.getElementById('deck');
deck.addEventListener('k3-swipe', (e) => console.log(e.detail));
deck.addEventListener('k3-empty', () => console.log('empty'));
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items | string \| SwipeDeckItem[] | [] | JSON cards: id · title · image · body |
| labels | string \| Partial<SwipeDeckLabels> | '' | JSON stamp labels { left, right } |
| threshold | number | 110 | Swipe distance (px) to commit |
| stack-size | number | 3 | Visible stacked cards |
| stack-offset | number | 14 | Stack offset (px) |
| rotation-factor | number | 18 | Drag rotation intensity |
| disabled | boolean | false | Blocks drag and keyboard |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| reset | () => void | Restore queue from items |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-swipe | { id, direction: 'left'\|'right' } | Front card dismissed |
| k3-empty | — | Active queue is empty |

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Text bounce (`k3-text-bounce`)

Per-letter flip + bounce — WAAPI only (Anime.js doc vibe, no dependency).

- Tags: `k3-text-bounce`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-text-bounce'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/text-bounce

### Usage

```html
<k3-text-bounce id="hello" text="HELLO WORLD" loop loop-delay="1000"></k3-text-bounce>
<k3-button variant="tonal" onclick="document.getElementById('hello').restart()">
  Replay
</k3-button>
```

```js
const el = document.getElementById('hello');
el.loop = false; // one-shot
el.play();
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| text | string | HELLO WORLD | String to split into characters |
| loop | boolean | false | Replay forever |
| loop-delay | number | 1000 | Pause between loops (ms) |
| stagger | number | 50 | Delay between characters (ms) |
| autoplay | boolean | true | Play on connect / when text changes |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| play / stop / restart | () => void | WAAPI control |

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Text scramble (`k3-text-scramble`)

Randomized character reveal — Anime.js scrambleText vibe, no dependency.

- Tags: `k3-text-scramble`, `k3-button`
- Import: `import '@kam3leon/k3ui/components/k3-text-scramble'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/text-scramble

### Usage

```html
<!-- Change · normal vs uppercase noise -->
<k3-text-scramble id="blurb" text="scrambleText() reveals text via a smooth randomized character scramble."></k3-text-scramble>
<k3-button onclick="Object.assign(document.getElementById('blurb'),{chars:'default'}).play('New copy.')">Normal</k3-button>
<k3-button onclick="Object.assign(document.getElementById('blurb'),{chars:'uppercase'}).play('NEW COPY.')">Uppercase</k3-button>

<!-- Change text via button -->
<k3-text-scramble id="msg" text="Hello World!"></k3-text-scramble>
<k3-button variant="tonal" onclick="document.getElementById('msg').play('Goodbye Moon!')">
  Change text
</k3-button>

<!-- Character presets -->
<k3-text-scramble id="chars" chars="braille" text="Pick braille, blocks, or numbers for the scramble."></k3-text-scramble>
<k3-button onclick="Object.assign(document.getElementById('chars'),{chars:'blocks'}).play()">Blocks</k3-button>
```

```js
document.querySelector('k3-text-scramble')?.play();
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| text | string | (blurb) | Target string to reveal |
| chars | 'default'\|'braille'\|'blocks'\|'numbers'\|string | default | Noise set (presets or literal / a-z ranges) |
| from | 'left'\|'center'\|'right'\|'random' | left | Reveal wave origin |
| loop | boolean | false | Replay after loop-delay |
| loop-delay | number | 2000 | Pause between loops (ms) |
| reveal-rate · settle-rate | number | 55 · 28 | Reveal / settle pacing |
| autoplay | boolean | true | Play on connect |

### Methods

| Name | Signature | Description |
| --- | --- | --- |
| play | (text?) => Promise<void> | Scramble toward text (or current) |
| stop / restart | () => void | Cancel or replay |

### Events

_None._

### Slots

_None._

### CSS parts

_None._

### Related tags

- `k3-button` — Material 3 Expressive button.

### Accessibility

_N/A — Pending gabarit migration_

**Focus**

_N/A — Pending gabarit migration_

**Keyboard**

_N/A — Pending gabarit migration_

## Thumbs (`k3-thumbs`)

Up · count · down — exclusive toggle vote with a live counter.

- Tags: `k3-thumbs`
- Import: `import '@kam3leon/k3ui/components/k3-thumbs'` (or `K3UI.init({ components: 'auto' })` / lazy / pack)
- UX catalog: `@kam3leon/k3ui/ux` (same package — not a separate `k3ux` npm)
- Docs: https://k3ui-expressive.vercel.app/#/thumbs

### Usage

```html
<!-- Connected button-group · dislike count before thumb_down -->
<k3-thumbs up-count="17" down-count="3" label="Votre avis" up-label="J’aime" down-label="Je n’aime pas"></k3-thumbs>

<!-- Pre-selected upvote -->
<k3-thumbs up-count="42" down-count="1" vote="up" size="lg"></k3-thumbs>

<!-- Legacy net value · readonly · disabled -->
<k3-thumbs value="12"></k3-thumbs>
<k3-thumbs up-count="12" down-count="0" readonly></k3-thumbs>
<k3-thumbs up-count="3" down-count="1" disabled></k3-thumbs>
```

### Attributes / Properties

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value | number |  | Net score (`upCount - downCount`) — kept for forms / legacy. Prefer `up-count` / `down-count` for display. |
| up-count | number | 0 | Likes count (displayed next to thumb_up). |
| down-count | number | 0 | Dislikes count (displayed next to thumb_down). |
| vote | ThumbsVote |  | Current exclusive vote — `''` \| `up` \| `down`. |
| step | number |  | Increment / decrement amount per vote edge. |
| min | number \| undefined |  | Optional lower clamp on net `value` (omit for unbounded). |
| max | number \| undefined |  | Optional upper clamp on net `value`. |
| readonly | boolean | false |  |
| disabled | boolean | false |  |
| size | ThumbsSize |  |  |
| up-icon | string |  | Material Symbol for upvote (default `thumb_up`). |
| down-icon | string |  | Material Symbol for downvote (default `thumb_down`). |
| name | string \| undefined |  |  |
| label | string \| undefined |  | Accessible name for the control group. |
| up-label | string \| undefined |  | Accessible label for the upvote button. |
| down-label | string \| undefined |  | Accessible label for the downvote button. |

### Events

| Name | Detail | Description |
| --- | --- | --- |
| k3-change | — | `{ value, vote, delta, upCount, downCount }` |
| k3-vote | — | same payload |

### Slots

_None._

### CSS parts

_None._

### Accessibility

_N/A — k3ux_

**Focus**

_N/A — k3ux_

**Keyboard**

_N/A — See k3ux thumbs docs_

