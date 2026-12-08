/**
 * Copy-paste Usage snippets per doc page (HTML / CSS / JS).
 * Mounted before Specs when the page has no `.doc-usage` yet.
 */

export type UsageSnippet = {
  /** CE tag(s) for K3UI.init components list */
  components: string[];
  html: string;
  css?: string;
  jsExtra?: string;
};

const MS = (name: string) =>
  `<span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="${name}" aria-hidden="true"></span>`;

const defaultCss = `/* Optional — k3ui.css already ships .ms + [data-k3-icon]::before */
.ms {
  font-family: "Material Symbols Rounded", "Material Symbols Outlined", sans-serif;
  font-feature-settings: "liga";
  font-variation-settings: "FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24;
  line-height: 1;
  speak: never;
}
.ms[data-k3-icon]::before {
  content: attr(data-k3-icon);
  font-feature-settings: "liga";
}`;

function jsInit(components: string[], extra = ''): string {
  const list = components.map((c) => `"${c}"`).join(', ');
  return `import { K3UI } from "k3ui";
import "k3ui/k3ui.css";

await K3UI.init({
  locale: "en",
  theme: { seed: "#3F51B5", mode: "auto", variant: "tonalspot", motion: "expressive" },
  components: [${list}],
});
${extra}`.trim();
}

/** Page id → snippet (component pages only). */
export const USAGE_BY_PAGE: Record<string, UsageSnippet> = {
  buttons: {
    components: ['k3-button'],
    html: `<k3-button variant="filled">${MS('favorite')}Filled</k3-button>
<k3-button variant="tonal" shape="square">Square</k3-button>
<k3-button variant="outlined">${MS('add')}Outlined</k3-button>
<k3-button variant="filled" loading>${MS('upload')}Saving</k3-button>
<k3-button variant="tonal" loading progress="0.62">${MS('upload')}Uploading</k3-button>`,
    css: defaultCss,
  },
  'buttons-icon': {
    components: ['k3-icon-button'],
    html: `<k3-icon-button label="Favorite" variant="filled">
  ${MS('favorite')}
</k3-icon-button>
<k3-icon-button toggle label="Mute" variant="tonal">
  ${MS('volume_up')}
  <span class="ms notranslate" translate="no" lang="zxx" data-k3-icon="volume_off" slot="selected-icon" aria-hidden="true"></span>
</k3-icon-button>`,
    css: defaultCss,
    jsExtra: `
const fav = document.querySelector("k3-icon-button[toggle]");
fav?.addEventListener("k3-change", (e) => {
  console.log("selected", e.detail.selected);
});`,
  },
  'buttons-group': {
    components: ['k3-button-group', 'k3-button', 'k3-icon-button'],
    html: `<k3-button-group selection="single" size="sm" label="Time">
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
    ${MS('chevron_left')}
  </k3-icon-button>
  <k3-icon-button variant="filled" width="narrow" label="Next" data-arrow-step="1">
    ${MS('chevron_right')}
  </k3-icon-button>
</k3-button-group>`,
  },
  'buttons-split': {
    components: ['k3-split-button', 'k3-menu-item'],
    html: `<k3-split-button size="sm" variant="filled">
  ${MS('edit')}
  Label
  <k3-menu-item slot="menu">Schedule</k3-menu-item>
  <k3-menu-item slot="menu">Save draft</k3-menu-item>
</k3-split-button>`,
    css: defaultCss,
  },
  'buttons-grid': {
    components: ['k3-button-grid'],
    html: `<k3-button-grid variant="filled" trigger-fab></k3-button-grid>
<k3-button-grid count="4" variant="tonal" trigger-fab="false"></k3-button-grid>
<k3-button-grid count="10" order="shuffle" trigger-fab="false"></k3-button-grid>`,
    css: defaultCss,
  },
  'buttons-pad': {
    components: ['k3-button-pad'],
    html: `<k3-button-pad mode="diagonal" variant="filled"></k3-button-pad>
<k3-button-pad mode="cardinal" variant="tonal"></k3-button-pad>`,
    css: defaultCss,
    jsExtra: `
document.querySelector("k3-button-pad")?.addEventListener("k3-navigate", (e) => {
  console.log("direction", e.detail.direction);
});`,
  },
  'buttons-smart': {
    components: ['k3-button-smart'],
    html: `<div class="btn-smart-grid">
  <k3-button-smart label="Do Not Disturb">
    ${MS('do_not_disturb_on')}
  </k3-button-smart>
  <k3-button-smart label="Flashlight">
    ${MS('flashlight_on')}
  </k3-button-smart>
  <k3-button-smart label="Airplane mode" active>
    ${MS('airplanemode_active')}
  </k3-button-smart>
</div>`,
    css: `${defaultCss}

.btn-smart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px; /* AOSP qs_tile_margin_horizontal — snapped at runtime by k3-button-smart */
}
.btn-smart-grid--4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}`,
  },
  'buttons-menu': {
    components: ['k3-button-menu', 'k3-menu-item'],
    html: `<k3-button-menu label="Options" variant="tonal" size="sm">
  <k3-menu-item>Edit</k3-menu-item>
  <k3-menu-item>Duplicate</k3-menu-item>
  <k3-menu-item>Delete</k3-menu-item>
</k3-button-menu>`,
  },
  'buttons-pill': {
    components: ['k3-button-pill'],
    html: `<k3-button-pill icon="home" label="Home" selected></k3-button-pill>
<k3-button-pill icon="explore" label="Explore"></k3-button-pill>
<k3-button-pill layout="horizontal" icon="bookmark" label="Saved"></k3-button-pill>
<k3-button-pill layout="horizontal" stretch icon="home" label="Home" selected></k3-button-pill>`,
  },
  fab: {
    components: ['k3-fab'],
    html: `<k3-fab size="default" variant="primary">${MS('add')}</k3-fab>
<k3-fab size="large" variant="secondary">${MS('edit')}</k3-fab>`,
    css: defaultCss,
  },
  'fab-extended': {
    components: ['k3-extended-fab'],
    html: `<k3-extended-fab variant="primary" size="medium">
  ${MS('edit')}Compose
</k3-extended-fab>`,
    css: defaultCss,
  },
  'fab-menu': {
    components: ['k3-fab-menu', 'k3-fab-menu-item', 'k3-fab', 'k3-menu', 'k3-menu-item'],
    html: `<k3-fab-menu size="default" variant="primary" presentation="list" placement="bottom-end">
  <k3-fab-menu-item icon="reply">Reply</k3-fab-menu-item>
  <k3-fab-menu-item icon="reply_all">Reply all</k3-fab-menu-item>
  <k3-fab-menu-item icon="forward">Forward</k3-fab-menu-item>
</k3-fab-menu>`,
  },
  'fab-dial': {
    components: ['k3-fab-dial', 'k3-fab-dial-item'],
    html: `<k3-fab-dial position="bottom-right" layout="flower" fab-icon="add">
  <k3-fab-dial-item item-id="camera" label="Camera" icon="camera"></k3-fab-dial-item>
  <k3-fab-dial-item item-id="image" label="Gallery" icon="image"></k3-fab-dial-item>
  <k3-fab-dial-item item-id="list" label="List" icon="list"></k3-fab-dial-item>
</k3-fab-dial>`,
    css: defaultCss,
  },
  'fab-rail': {
    components: ['k3-fab-rail', 'k3-fab-rail-item'],
    html: `<k3-fab-rail position="bottom-right" direction="up" fab-icon="add">
  <k3-fab-rail-item item-id="camera" label="Camera" icon="camera"></k3-fab-rail-item>
  <k3-fab-rail-item item-id="image" label="Gallery" icon="image"></k3-fab-rail-item>
  <k3-fab-rail-item item-id="list" label="List" icon="list"></k3-fab-rail-item>
</k3-fab-rail>`,
    css: defaultCss,
  },
  ripple: {
    components: ['k3-ripple'],
    html: `<button type="button" style="position:relative; overflow:hidden">
  <k3-ripple></k3-ripple>
  Press me
</button>`,
  },
  'shape-chip': {
    components: ['k3-shape-chip'],
    html: `<k3-shape-chip shape="Cookie7Sided" style="--k3-shape-chip-color:#e91e63">
  Special
</k3-shape-chip>
<k3-shape-chip shape="Cookie7Sided" style="--k3-shape-chip-color:#7c4dff">
  <span class="ms notranslate" slot="icon" translate="no" lang="zxx" data-k3-icon="favorite" aria-hidden="true"></span>
  Favorite
</k3-shape-chip>
<k3-shape-chip placement="trailing" style="--k3-shape-chip-color:#26a69a">
  <span class="ms notranslate" slot="icon" translate="no" lang="zxx" data-k3-icon="bookmark" aria-hidden="true"></span>
  Bookmark
</k3-shape-chip>`,
  },
  'text-field': {
    components: ['k3-text-field', 'k3-icon-button'],
    html: `<k3-text-field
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
</k3-text-field>`,
  },
  textarea: {
    components: ['k3-textarea'],
    html: `<k3-textarea variant="outlined" label="Bio" rows="3"></k3-textarea>`,
  },
  'field-group': {
    components: ['k3-field-group', 'k3-text-field'],
    html: `<k3-field-group label="Account">
  <k3-text-field label="Email" type="email"></k3-text-field>
  <k3-text-field label="Password" type="password"></k3-text-field>
</k3-field-group>`,
  },
  'form-field': {
    components: ['k3-form-field', 'k3-text-field'],
    html: `<k3-form-field label="Email" supporting-text="Work address">
  <k3-text-field variant="outlined"></k3-text-field>
</k3-form-field>`,
  },
  'pin-field': {
    components: ['k3-pin-field'],
    html: `<k3-pin-field length="4" label="Code"></k3-pin-field>`,
  },
  select: {
    components: ['k3-select', 'k3-menu-item'],
    html: `<k3-select label="Fruit">
  <k3-menu-item value="apple">Apple</k3-menu-item>
  <k3-menu-item value="pear">Pear</k3-menu-item>
</k3-select>`,
  },
  checkbox: {
    components: ['k3-checkbox'],
    html: `<k3-checkbox checked>Updates</k3-checkbox>
<k3-checkbox indeterminate>Partial</k3-checkbox>`,
  },
  radio: {
    components: ['k3-radio'],
    html: `<k3-radio name="plan" value="free" checked>Free</k3-radio>
<k3-radio name="plan" value="pro">Pro</k3-radio>`,
  },
  switch: {
    components: ['k3-switch'],
    html: `<k3-switch>Bluetooth</k3-switch>
<k3-switch selected>Wi‑Fi</k3-switch>
<k3-switch icons>Do not disturb</k3-switch>
<k3-switch icons selected>Notifications</k3-switch>
<k3-switch variant="status">Alarm</k3-switch>
<k3-switch variant="status" selected>Ready</k3-switch>
<k3-switch variant="status" icons selected>Online</k3-switch>`,
  },
  chip: {
    components: ['k3-chip', 'k3-chip-set'],
    html: `<k3-chip-set selection="multi" label="Topics">
  <k3-chip variant="filter" value="design" selected>Design</k3-chip>
  <k3-chip variant="filter" value="code">Code</k3-chip>
</k3-chip-set>`,
    css: defaultCss,
  },
  counter: {
    components: ['k3-counter'],
    html: `<k3-counter value="3" min="0" max="10" size="md"></k3-counter>
<k3-counter value="20" min="0" max="100" step="10"></k3-counter>
<k3-counter value="0" min="-20" max="20" allow-negative></k3-counter>
<k3-counter value="3" disabled></k3-counter>`,
  },
  signature: {
    components: ['k3-signature'],
    html: `<k3-signature></k3-signature>
<k3-signature pen-color="#6750a4" initials="JD"></k3-signature>
<k3-signature disabled></k3-signature>`,
  },
  rating: {
    components: ['k3-rating'],
    html: `<!-- Default · 5 stars -->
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
</k3-rating>`,
  },
  thumbs: {
    components: ['k3-thumbs'],
    html: `<!-- Counter · exclusive toggle vote -->
<k3-thumbs value="17" label="Was this helpful?"></k3-thumbs>

<!-- Pre-selected upvote -->
<k3-thumbs value="42" vote="up" size="lg"></k3-thumbs>

<!-- Clamped · readonly · disabled -->
<k3-thumbs value="0" min="0" max="100"></k3-thumbs>
<k3-thumbs value="12" readonly></k3-thumbs>
<k3-thumbs value="3" disabled></k3-thumbs>`,
  },
  slider: {
    components: ['k3-slider', 'k3-icon-button'],
    html: `<!-- Standard · XS -->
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
<k3-slider orientation="vertical" top-to-bottom value="30" label="Volume"></k3-slider>`,
    css: defaultCss,
  },
  'date-picker': {
    components: [
      'k3-date-picker',
      'k3-date-picker-toggle',
      'k3-text-field',
      'k3-icon-button',
      'k3-button',
    ],
    html: `<!-- Docked -->
<k3-text-field id="date" variant="outlined" label="Date" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Open">
    ${MS('calendar_today')}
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
    ${MS('calendar_today')}
    <k3-date-picker-toggle for="dpr2"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-date-picker id="dpr2" range for="range"></k3-date-picker>

<!-- Range — two fields, same shared modal -->
<k3-text-field id="start" variant="outlined" label="Start date" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Start">
    ${MS('calendar_today')}
    <k3-date-picker-toggle for="dprl"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-text-field id="end" variant="outlined" label="End date" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="End">
    ${MS('calendar_today')}
    <k3-date-picker-toggle for="dprl"></k3-date-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-date-picker id="dprl" range for-start="start" for-end="end"></k3-date-picker>`,
    jsExtra: `const dpm = document.getElementById("dpm");
document.getElementById("pick")?.addEventListener("k3-click", () => dpm?.show());
const dpb = document.getElementById("dpb");
if (dpb) {
  dpb.blackoutDates = (d) => {
    const wd = new Date(d.year, d.month - 1, d.day).getDay();
    return wd === 0 || wd === 6; // weekends
  };
}`,
    css: defaultCss,
  },
  'mood-calendar': {
    components: ['k3-mood-calendar'],
    html: `<k3-mood-calendar demo></k3-mood-calendar>`,
    jsExtra: `const cal = document.querySelector("k3-mood-calendar");
cal.entries = [
  { date: "2026-10-22", mood: "excellent", icon: "music_note",
    title: "October 22, 2026", body: "Shipped a small fix that felt huge." },
];
cal.addEventListener("k3-change", (e) => console.log(e.detail));`,
  },
  'time-picker': {
    components: ['k3-time-picker', 'k3-time-picker-toggle', 'k3-text-field', 'k3-icon-button'],
    html: `<k3-text-field id="time" variant="outlined" label="Time" clearable>
  <k3-icon-button slot="trailing-icon" variant="tonal" width="default" label="Open time picker">
    ${MS('schedule')}
    <k3-time-picker-toggle for="tp"></k3-time-picker-toggle>
  </k3-icon-button>
</k3-text-field>
<k3-time-picker id="tp" for="time" variant="docked" mode="dial" format="auto"></k3-time-picker>
<!-- Modal + keyboard input -->
<k3-time-picker id="tp-kb" for="time" variant="modal" mode="input" format="12"></k3-time-picker>`,
    css: defaultCss,
  },
  progress: {
    components: ['k3-progress'],
    html: `<!-- Linear default: Label ==== value% -->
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

<k3-progress indeterminate></k3-progress>`,
  },
  loading: {
    components: ['k3-loading-indicator'],
    html: `<k3-loading-indicator></k3-loading-indicator>
<k3-loading-indicator contained></k3-loading-indicator>`,
  },
  lazy: {
    components: ['k3-lazy', 'k3-card'],
    html: `<!-- Skeleton (default) — registers what it contains when it scrolls into view -->
<k3-lazy>
  <k3-card>…</k3-card>
</k3-lazy>

<!-- Loading indicator, only for loads longer than 150 ms -->
<k3-lazy fallback="indicator" trigger="idle">…</k3-lazy>

<!-- Your own placeholder -->
<k3-lazy trigger="interaction">
  <p slot="fallback">Hover to load the comments</p>
  <section>…</section>
</k3-lazy>`,
    jsExtra: `const region = document.querySelector("k3-lazy");
region.loader = () => fetch("/api/report").then((r) => r.json()).then(render);
region.addEventListener("k3-load-end", (e) => console.log(e.detail.ok, e.detail.tags));

// Same logic without UI (utility)
await K3UI.registry.registerWhen(document.querySelector("#comments"), "visible");`,
  },
  skeleton: {
    components: ['k3-skeleton'],
    html: `<k3-skeleton animation="wave" style="width:12rem;height:1rem"></k3-skeleton>
<k3-skeleton shape="circular" style="width:2.5rem;height:2.5rem"></k3-skeleton>
<k3-skeleton animation="pulse">
  <strong>Jane Doe</strong>
</k3-skeleton>
<!-- later: el.loaded = true → reveals content -->`,
  },
  snackbar: {
    components: ['k3-snackbar'],
    html: `<!-- Host once, then show via API -->
<k3-snackbar id="snack" icon="check_circle" duration="2000" dismissible>Saved</k3-snackbar>`,
    jsExtra: `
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
});`,
  },
  toast: {
    components: ['k3-toast', 'k3-button'],
    html: `<!-- Optional host (auto-mounted by the API) -->
<k3-toast position="bottom-right" limit="3" timeout="5000"></k3-toast>`,
    jsExtra: `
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
  success: (r) => \`Uploaded \${r.name}\`,
  error: "Upload failed",
});`,
  },
  alert: {
    components: ['k3-alert', 'k3-button'],
    html: `<!-- Default · secondary -->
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
</k3-alert>`,
  },
  banner: {
    components: ['k3-banner', 'k3-button', 'k3-top-app-bar', 'k3-marquee'],
    html: `<!-- Fixed — sits above sticky app bars, pushes layout via --k3-banner-offset -->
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
</k3-banner>`,
  },
  dialog: {
    components: ['k3-dialog', 'k3-button'],
    html: `<k3-dialog id="dlg" headline="Confirm">
  <p>Delete this item?</p>
  <k3-button slot="actions" variant="text">Cancel</k3-button>
  <k3-button slot="actions" variant="filled">Delete</k3-button>
</k3-dialog>`,
    jsExtra: `
document.getElementById("dlg")?.show?.();`,
  },
  tooltip: {
    components: ['k3-tooltip', 'k3-button'],
    html: `<k3-tooltip variant="plain" position="top" content="Helpful tip">
  <k3-button variant="tonal">Hover me</k3-button>
</k3-tooltip>

<k3-tooltip variant="rich" position="top" headline="Rich tip" content="Supporting text for denser help.">
  <k3-button variant="outlined">Rich</k3-button>
  <k3-button slot="actions" size="xs" variant="text">Learn more</k3-button>
</k3-tooltip>`,
  },
  badge: {
    components: ['k3-badge'],
    html: `<k3-badge value="3">${MS('notifications')}</k3-badge>`,
    css: defaultCss,
  },
  status: {
    components: ['k3-status'],
    html: `<k3-status status="false" value="32.3%"></k3-status>
<k3-status status="true" value="67.7%"></k3-status>
<k3-status status="warning" value="12 pending"></k3-status>
<k3-status status="success" value="Off" disabled></k3-status>
<k3-status status="success" value="Premium" position="trailing"
  color="#111827" text-color="#111827" bg-color="#fde68a" icon-color="#fde68a"></k3-status>`,
  },
  kbd: {
    components: ['k3-kbd'],
    html: `<k3-kbd keys="Ctrl+K"></k3-kbd>
<k3-kbd>Esc</k3-kbd>
<k3-kbd keys="⌘+⇧+P" size="sm"></k3-kbd>`,
  },
  'command-palette': {
    components: ['k3-command-palette', 'k3-dialog', 'k3-list-item', 'k3-kbd', 'k3-button'],
    html: `<k3-command-palette id="palette" placeholder="Jump to…">
  <k3-list-item value="buttons" interactive emphasized>
    <span slot="headline">Buttons</span>
    <k3-kbd slot="trailing" keys="G B" size="sm"></k3-kbd>
  </k3-list-item>
</k3-command-palette>
<k3-button variant="filled" onclick="document.getElementById('palette').show()">
  Open · Ctrl+K
</k3-button>`,
    jsExtra: `const palette = document.getElementById('palette');
palette.items = [
  { value: 'home', label: 'Home', icon: 'home', shortcut: 'Alt+H', group: 'Actions' },
  { value: 'list', label: 'Lists', icon: 'list', group: 'Containment' },
];
palette.addEventListener('k3-command-select', (e) => console.log(e.detail.value));`,
  },
  avatar: {
    components: ['k3-avatar'],
    html: `<k3-avatar label="Ada Lovelace"></k3-avatar>
<k3-avatar src="/avatar.jpg" label="Photo"></k3-avatar>`,
  },
  card: {
    components: ['k3-card', 'k3-card-set', 'k3-button', 'k3-chip', 'k3-avatar', 'k3-icon-button'],
    html: `<k3-card variant="filled">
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
</k3-card-set>`,
  },
  list: {
    components: [
      'k3-list',
      'k3-list-item',
      'k3-divider',
      'k3-checkbox',
      'k3-radio',
      'k3-switch',
      'k3-icon-button',
    ],
    html: `<!-- Segmented · single-select -->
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
</k3-list>`,
    jsExtra: `
const tags = document.querySelector('k3-list[label="Tags"]');
tags.addEventListener('k3-select-start', (e) => {
  if (!confirm('Change selection?')) e.preventDefault();
});
tags.addEventListener('k3-change', () => console.log(tags.value));`,
  },
  table: {
    components: ['k3-table', 'k3-checkbox', 'k3-pagination'],
    html: `<k3-table
  columns="Name, Role, Status"
  align="start,start,end"
  rows='[["Ada","Lead","Available"],["Grace","Engineer","Available"]]'
  sortable
  select="multiple"
  sticky-header
  sticky-cols="1"
  page-size="10"
></k3-table>`,
  },
  menu: {
    components: ['k3-menu', 'k3-menu-item', 'k3-button'],
    html: `<k3-menu>
  <k3-button slot="trigger" variant="tonal">Open</k3-button>
  <k3-menu-item>Edit</k3-menu-item>
  <k3-menu-item>Share</k3-menu-item>
</k3-menu>`,
  },
  sheet: {
    components: ['k3-sheet', 'k3-button'],
    html: `<k3-sheet id="sheet" headline="Sheet">
  Content
  <k3-button slot="actions" variant="filled">Done</k3-button>
</k3-sheet>`,
  },
  'app-bar': {
    components: ['k3-top-app-bar'],
    html: `<k3-top-app-bar elevated blur>ScreenBox</k3-top-app-bar>`,
  },
  'footer-bar': {
    components: ['k3-footer-bar', 'k3-button'],
    html: `<k3-footer-bar>
  <k3-button variant="filled">Continue</k3-button>
</k3-footer-bar>`,
  },
  tabs: {
    components: ['k3-tabs'],
    html: `<k3-tabs variant="secondary" labels="One,Two,Three"></k3-tabs>
<k3-tabs
  variant="pill"
  labels="Overview,Develop,Accessibility"
  icons="explore,code,accessibility"
></k3-tabs>`,
  },
  'navigation-bar': {
    components: ['k3-nav-bar', 'k3-nav-item'],
    html: `<k3-nav-bar appearance="xr" layout="vertical">
  <k3-nav-item selected label="Home">${MS('home')}</k3-nav-item>
  <k3-nav-item label="Search">${MS('search')}</k3-nav-item>
</k3-nav-bar>`,
    css: defaultCss,
  },
  'nav-menu': {
    components: ['k3-nav-menu', 'k3-nav-menu-item'],
    html: `<k3-nav-menu label="Project">
  <k3-nav-menu-item value="overview" selected>Overview</k3-nav-menu-item>
  <k3-nav-menu-item value="settings">Settings</k3-nav-menu-item>
</k3-nav-menu>`,
    css: defaultCss,
  },
  'navigation-drawer': {
    components: ['k3-navigation-drawer', 'k3-navigation-drawer-item'],
    html: `<k3-navigation-drawer value="inbox" open headline="Mail" width="240">
  <k3-navigation-drawer-item value="inbox" icon="inbox" badge="3" label="Inbox"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item value="outbox" icon="send" label="Outbox"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item type="divider"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item type="section" label="Labels"></k3-navigation-drawer-item>
  <k3-navigation-drawer-item value="work" icon="folder" label="Work"></k3-navigation-drawer-item>
</k3-navigation-drawer>`,
    css: defaultCss,
    jsExtra: `
const drawer = document.querySelector("k3-navigation-drawer");
drawer?.addEventListener("k3-change", (e) => {
  console.log("active", e.detail.value);
});`,
  },
  'navigation-rail': {
    components: ['k3-nav-rail', 'k3-nav-item', 'k3-extended-fab'],
    html: `<k3-nav-rail layout="modal" position="start" collapsible>
  <k3-extended-fab slot="fab" size="medium" variant="primary">
    ${MS('timer')}
    Add timer
  </k3-extended-fab>
  <k3-nav-item selected label="Home">${MS('home')}</k3-nav-item>
  <k3-nav-item label="Browse">${MS('search')}</k3-nav-item>
  <k3-nav-item slot="trailing" label="Settings">${MS('settings')}</k3-nav-item>
</k3-nav-rail>`,
    css: defaultCss,
  },
  'prev-next': {
    components: ['k3-doc-nav'],
    html: `<k3-doc-nav
  prev-href="#buttons"
  prev-label="Buttons"
  next-href="#fab"
  next-label="FAB"
></k3-doc-nav>`,
  },
  stepper: {
    components: [
      'k3-stepper',
      'k3-step',
      'k3-step-panel',
      'k3-stepper-next',
      'k3-stepper-previous',
      'k3-stepper-reset',
      'k3-button',
    ],
    html: `<k3-stepper>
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
</k3-stepper>`,
  },
  tree: {
    components: ['k3-tree', 'k3-tree-item'],
    html: `<k3-tree label="Explorer" multi cascade>
  <k3-tree-item label="src" open>
    <k3-tree-item label="components" icon="folder-react-components" lazy></k3-tree-item>
    <k3-tree-item label="index.ts"></k3-tree-item>
  </k3-tree-item>
  <k3-tree-item label="package.json"></k3-tree-item>
</k3-tree>`,
    jsExtra: `
// Lazy children: called on first expand of an item with \`lazy\`
document.querySelector("k3-tree").loader = async (item) => [
  { label: "Button.tsx" },
  { label: "hooks", lazy: true, icon: "folder-hook" },
];`,
  },
  'content-pane': {
    components: ['k3-content-pane'],
    html: `<k3-content-pane shape="extra-large" scrollable elevated>
  Scrollable body content
</k3-content-pane>`,
  },
  'split-pane': {
    components: ['k3-split-pane'],
    html: `<k3-split-pane value="40" detents="0 25 50 75 100" wrap-detents>
  <div slot="start">Start pane</div>
  <div slot="end">End pane</div>
</k3-split-pane>`,
  },
  'expansion-panel': {
    components: ['k3-accordion', 'k3-expansion-panel'],
    html: `<k3-accordion>
  <k3-expansion-panel>
    <span slot="header">Section 1</span>
    <span slot="supporting">Details</span>
    <p slot="content">First panel body.</p>
  </k3-expansion-panel>
  <k3-expansion-panel>
    <span slot="header">Section 2</span>
    <p slot="content">Exclusive when multi is off.</p>
  </k3-expansion-panel>
</k3-accordion>`,
  },
  truncate: {
    components: ['k3-truncate', 'k3-tooltip'],
    html: `<k3-truncate style="max-width:12rem">Long product name that clips</k3-truncate>`,
  },
  'slide-group': {
    components: ['k3-slide-group', 'k3-chip'],
    html: `<k3-slide-group label="Filters">
  <k3-chip>All</k3-chip>
  <k3-chip>Docs</k3-chip>
  <k3-chip>Media</k3-chip>
</k3-slide-group>`,
    css: defaultCss,
  },
  toolbar: {
    components: [
      'k3-toolbar',
      'k3-button',
      'k3-button-group',
      'k3-fab',
      'k3-split-button',
      'k3-menu-item',
    ],
    html: `<!-- Meet-style · rounded + expand reactions (scaleY) + FAB 56 -->
<k3-toolbar variant="floating" shape="rounded" color="standard" label="Call controls">
  <div slot="expand" class="meet-emoji-bar" role="toolbar" aria-label="Reactions">
    <div class="meet-emoji-strip">…emojis…</div>
  </div>
  <k3-split-button size="md" variant="tonal" label="Microphone options">
    <span slot="icon" class="ms">mic</span>
    <k3-menu-item slot="menu">Mute</k3-menu-item>
  </k3-split-button>
  <k3-button-group variant="standard" selection="single" size="md" shape="round" sync label="Call actions">
    <k3-button variant="tonal" value="reactions" aria-label="Reactions"><span slot="icon" class="ms">mood</span></k3-button>
    <k3-button variant="tonal" value="captions" aria-label="Captions"><span slot="icon" class="ms">closed_caption</span></k3-button>
  </k3-button-group>
  <k3-fab slot="fab" size="default" variant="primary" class="toolbar-demo-hangup" aria-label="Leave call">
    <span slot="icon" class="ms">call_end</span>
  </k3-fab>
</k3-toolbar>
<!-- Toggle: click Reactions again to collapse (optional single, no required) -->`,
    css: `${defaultCss}

/* Hang-up FAB — error role · square default 56 */
.toolbar-demo-hangup {
  --k3-fab-bg: var(--k3-sys-color-error);
  --k3-fab-fg: var(--k3-sys-color-on-error);
}`,
  },
  autocomplete: {
    components: ['k3-autocomplete'],
    html: `<k3-autocomplete
  label="Country"
  options='[{"value":"fr","label":"France"},{"value":"de","label":"Germany"}]'
></k3-autocomplete>`,
  },
  'wheel-picker': {
    components: ['k3-wheel-picker'],
    html: `<k3-wheel-picker length="3" value="K3U" show-preview show-submit-button></k3-wheel-picker>`,
  },
  'buttons-segmented': {
    components: ['k3-button-segmented'],
    html: `<k3-button-segmented
  segments='[{"label":"Day"},{"label":"Week"},{"label":"Month"}]'
></k3-button-segmented>`,
  },
  bubble: {
    components: ['k3-bubble', 'k3-avatar'],
    html: `<k3-bubble placement="start" color="neutral">
  <k3-avatar slot="image" initials="AL"></k3-avatar>
  <span slot="header">Alex · <time datetime="12:45">12:45</time></span>
  Hello from K3ui
</k3-bubble>`,
  },
  quote: {
    components: ['k3-quote'],
    html: `<k3-quote author="Naruto Uzumaki">
  Hard work is worthless for those that don't believe in themselves.
</k3-quote>

<k3-quote author="Alex" chip="tab">
  Outside tab — card-colored overhang (inset inverted).
</k3-quote>`,
  },
  codeblock: {
    components: ['k3-codeblock'],
    html: `<k3-codeblock collapsible collapsed-height="160">
  <pre data-label="HTML"><code class="language-html">&lt;k3-button variant="filled"&gt;Save&lt;/k3-button&gt;</code></pre>
  <pre data-label="TypeScript"><code class="language-typescript">import { K3UI } from "k3ui";</code></pre>
  <pre data-label="CSS"><code class="language-css">.a { color: red; }</code></pre>
</k3-codeblock>

<!-- Single sample -->
<k3-codeblock label="PHP" language="php">
<pre><code>&lt;?php echo "Bonjour $name"; ?&gt;</code></pre>
</k3-codeblock>

<!-- theme="material" = M3 adaptive · default = dark panel -->
<k3-codeblock language="js" theme="material" code="const x = 1;"></k3-codeblock>`,
    css: `/* Your own token theme: override any --k3-code-* */
k3-codeblock {
  --k3-code-bg: #1e1e2e;
  --k3-code-keyword: #cba6f7;
  --k3-code-string: #a6e3a1;
}`,
    jsExtra: `import { syntax } from 'k3ui';
syntax.highlight('SELECT 1', 'mysql'); // escaped HTML with token spans`,
  },
  carousel: {
    components: ['k3-carousel', 'k3-carousel-item'],
    html: `<k3-carousel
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
</k3-carousel>`,
  },
  coverflow: {
    components: ['k3-coverflow', 'k3-coverflow-item'],
    html: `<!-- Lightbox: the centred cover opens its href in a viewer (scrim, arrows, Esc) -->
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
</k3-coverflow>`,
    css: `k3-coverflow {
  --k3-coverflow-item-width: 12rem;
  --k3-coverflow-item-height: 16rem; /* portrait covers */
  --k3-coverflow-bullet-size: 6px;
}`,
    jsExtra: `const flow = document.querySelector('k3-coverflow');
flow.addEventListener('k3-change', (e) => console.log('centred', e.detail.index));
flow.goTo(3); // also: flow.next(), flow.prev(), flow.index = 3
flow.open(); // lightbox on the centred cover — flow.close()`,
  },
  'iso-filter': {
    components: ['k3-iso-filter', 'k3-chip-set', 'k3-chip'],
    html: `<k3-iso-filter layout="masonry" column-width="72" gap="8" filter="*">
  <k3-chip-set slot="filters" selection="single" aria-label="Groups">
    <k3-chip variant="filter" value="*" selected>All</k3-chip>
    <k3-chip variant="filter" value="alkali">Alkali</k3-chip>
    <k3-chip variant="filter" value="noble">Noble gas</k3-chip>
  </k3-chip-set>
  <div data-filter="alkali">Li</div>
  <div data-filter="alkali">Na</div>
  <div data-filter="noble">He</div>
  <div data-filter="noble">Ne</div>
</k3-iso-filter>`,
    jsExtra: `const iso = document.querySelector('k3-iso-filter');
iso.addEventListener('k3-filter-change', (e) => console.log(e.detail.filter));
// Or set programmatically:
// iso.filter = 'alkali';`,
  },
  masonry: {
    components: ['k3-masonry'],
    html: `<k3-masonry gap="12" column-width="160">
  <div style="min-block-size:6rem;background:#eaddff">A</div>
  <div style="min-block-size:9rem;background:#ffd8e4">B</div>
  <div style="min-block-size:5rem;background:#c8ebd1">C</div>
  <div style="min-block-size:11rem;background:#c4e7ff">D</div>
</k3-masonry>`,
    jsExtra: `document.querySelector('k3-masonry')?.layout();`,
  },
  countdown: {
    components: ['k3-countdown', 'k3-text-field'],
    html: `<!-- Duration (ms) -->
<k3-countdown time="3600000" format="HH : mm : ss" segments with-labels></k3-countdown>

<!-- Absolute end (ISO) -->
<k3-countdown end-date="2030-01-01T00:00:00.000Z" format="DD : HH : mm : ss" segments with-labels></k3-countdown>

<!-- Pair with a datetime field -->
<k3-text-field id="end" type="datetime-local" label="End"></k3-text-field>
<k3-countdown id="cd" format="DD : HH : mm : ss" segments with-labels></k3-countdown>`,
    jsExtra: `
const end = document.getElementById("end");
const cd = document.getElementById("cd");
end?.addEventListener("k3-change", () => {
  if (end.value) cd.endDate = new Date(end.value).toISOString();
});`,
  },
  marquee: {
    components: ['k3-marquee'],
    html: `<!-- Enters from the right edge, then loops -->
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
</k3-marquee>`,
    jsExtra: `const marquee = document.querySelector("k3-marquee");
marquee.textSize = 26;                       // text version: px or CSS length
marquee.textFont = '"Google Sans", sans-serif';
marquee.drag = true;                         // grab to move (mouse, pen, touch)
pauseButton.addEventListener("click", () => marquee.toggle());

// HTML you do not control: sanitized (no script, no handlers, safe URLs only)
marquee.html = cmsHtml;
marquee.addEventListener("k3-sanitize", (e) => console.warn(e.detail.removed));
marquee.addContent("<b>New</b> item", { html: true });

// Fixed badge + template:
// <k3-marquee variant="tonal"><span slot="label">Live</span>…</k3-marquee>`,
  },
  confetti: {
    components: ['k3-confetti', 'k3-button'],
    html: `<k3-confetti id="celebrate"></k3-confetti>
<k3-button variant="filled" onclick="document.getElementById('celebrate').presetFire('basic')">
  Celebrate
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('celebrate').rain()">
  Rain
</k3-button>`,
    jsExtra: `import { ConfettiPresets, rain } from 'k3ux';
// Imperative (no element required):
ConfettiPresets.fireBasic();
ConfettiPresets.fireFireworks();
rain({ count: 250, gravity: 1.15, duration: 9 });`,
  },
  firework: {
    components: ['k3-firework', 'k3-button'],
    html: `<k3-firework id="fw" auto-start layer="front" sound sound-mode="samples" size="3" quality="3"></k3-firework>
<k3-button variant="filled" onclick="document.getElementById('fw').launchBurst(2)">
  Salvo ×2
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('fw').celebrate()">
  Celebrate
</k3-button>`,
    jsExtra: `const fw = document.getElementById('fw');
fw.enableSound(); // after a user gesture — exact v1 mp3 samples
fw.launchBurst(3);
fw.playSequence([{ count: 2 }, { count: 3 }, { finale: true }]);

import { getFireworkSoundSourcesWithFallback } from 'k3ux';
// Base64 + remote + local fallbacks (same as K3ui v1)`,
  },
  'sparkle-mouse': {
    components: ['k3-sparkle-mouse', 'k3-button'],
    html: `<k3-sparkle-mouse id="sparkles" intensity="40" colors="primary, secondary, tertiary"></k3-sparkle-mouse>
<k3-button variant="filled" onclick="const s=document.getElementById('sparkles'); s.isRunning ? s.stop() : s.start()">
  Stop / Start
</k3-button>
<k3-button variant="outlined" onclick="document.getElementById('sparkles').clear()">
  Clear
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('sparkles').burst(innerWidth/2, innerHeight/2, 24)">
  Burst
</k3-button>`,
    jsExtra: `const el = document.getElementById('sparkles');
el.intensity = 60;
/* 1–5 colours — theme roles, hex, rgb(), or any CSS */
el.colors = ['primary', 'secondary', 'tertiary'];
el.colors = ['primary', '#ffd54f', 'rgb(240 98 146)', 'error', 'outline'];
el.gravity = -40; // rise

import { SparkleEngine } from 'k3ux';
const engine = new SparkleEngine(null, { intensity: 40 });
engine.start();`,
  },
  'voice-ring': {
    components: ['k3-voice-ring', 'k3-button'],
    html: `<k3-voice-ring id="vr" size="240" state="listening" auto-start></k3-voice-ring>
<k3-button variant="filled" onclick="document.getElementById('vr').listen()">
  Microphone
</k3-button>
<k3-button variant="tonal" onclick="document.getElementById('vr').state='processing'">
  Processing
</k3-button>`,
    jsExtra: `const vr = document.getElementById('vr');
vr.emotion = 'calm';
vr.direction = -0.4;
// Or drive without a mic:
vr.setLevel(() => analyserRms); // 0…1 each frame
vr.state = 'speaking';`,
  },
  'orb-face': {
    components: ['k3-orb-face', 'k3-button'],
    html: `<k3-orb-face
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
</k3-button>`,
    jsExtra: `const face = document.getElementById('agent');
face.addEventListener('k3-orb-face-pose', (e) => {
  face.setAttribute('aria-label', \`Assistant is \${e.detail.pose}\`);
});
// Drive from your chat / tool loop:
face.pose = 'thinking';
face.pose = 'speaking';
face.pose = 'done';`,
  },
  'emoji-reaction': {
    components: ['k3-emoji-reaction'],
    html: `<k3-emoji-reaction
  show-picker
  reactions='[{"id":"fire","emoji":"🔥","label":"Fire","count":3},{"id":"heart","emoji":"❤️","label":"Heart","count":12}]'
></k3-emoji-reaction>`,
    jsExtra: `const row = document.querySelector('k3-emoji-reaction');
row.addEventListener('k3-react', (e) => {
  console.log(e.detail); // { id, reacted }
});`,
  },
  'swipe-deck': {
    components: ['k3-swipe-deck', 'k3-button'],
    html: `<k3-swipe-deck
  id="deck"
  items='[{"id":"1","title":"Aurora","body":"Swipe to continue."},{"id":"2","title":"Harbor","body":"Stack offset."}]'
></k3-swipe-deck>
<k3-button variant="tonal" onclick="document.getElementById('deck').reset()">Reset</k3-button>`,
    jsExtra: `const deck = document.getElementById('deck');
deck.addEventListener('k3-swipe', (e) => console.log(e.detail));
deck.addEventListener('k3-empty', () => console.log('empty'));`,
  },
  'photo-stack': {
    components: ['k3-photo-stack'],
    html: `<k3-photo-stack
  photos='[{"id":"1","src":"https://picsum.photos/id/1015/400/500","alt":"Lake"},{"id":"2","src":"https://picsum.photos/id/1016/400/500","alt":"Road"}]'
></k3-photo-stack>`,
    jsExtra: `document.querySelector('k3-photo-stack').addEventListener('k3-cycle', (e) => {
  console.log(e.detail.order);
});`,
  },
  'price-flow': {
    components: ['k3-price-flow', 'k3-button'],
    html: `<k3-price-flow id="price" value="42" digits="2"></k3-price-flow>
<k3-button variant="filled" onclick="document.getElementById('price').value += 1">+1</k3-button>`,
  },
  'power-off-slide': {
    components: ['k3-power-off-slide'],
    html: `<k3-power-off-slide label="Slide to power off"></k3-power-off-slide>`,
    jsExtra: `document.querySelector('k3-power-off-slide').addEventListener('k3-power-off', () => {
  console.log('powered off');
});`,
  },
  'music-toggle': {
    components: ['k3-music-toggle'],
    html: `<k3-music-toggle
  title="Night Drive"
  artist="K3"
  progress="0.35"
></k3-music-toggle>`,
    jsExtra: `const mt = document.querySelector('k3-music-toggle');
mt.addEventListener('k3-playing-change', (e) => console.log(e.detail.playing));
mt.addEventListener('k3-seek', (e) => console.log(e.detail.progress));`,
  },
  'swap-panel': {
    components: ['k3-swap-panel'],
    html: `<k3-swap-panel
  from='{"name":"Ethereum","symbol":"ETH","balance":1.2}'
  to='{"name":"USD Coin","symbol":"USDC"}'
  amount="0.5"
  status="ready"
  quote='{"output":"1820.4","rate":"1 ETH = 3640.8 USDC"}'
></k3-swap-panel>`,
    jsExtra: `const panel = document.querySelector('k3-swap-panel');
panel.addEventListener('k3-amount-change', (e) => { panel.amount = e.detail.amount; });
panel.addEventListener('k3-flip', () => { /* swap from/to in app state */ });
panel.addEventListener('k3-submit', () => { panel.status = 'submitting'; });`,
  },
  'number-animation': {
    components: ['k3-number-animation'],
    html: `<k3-number-animation
  value="1284"
  label="votes"
  show-avatars
  avatars='[{"src":"https://picsum.photos/id/64/80/80","alt":"Alex"},{"src":"https://picsum.photos/id/65/80/80","alt":"Sam"}]'
></k3-number-animation>`,
  },
  snow: {
    components: ['k3-snow', 'k3-button'],
    html: `<k3-snow id="snowfall" auto-start snowflake-count="150"></k3-snow>
<k3-button variant="filled" onclick="const s=document.getElementById('snowfall'); s.isRunning ? s.stop() : s.start()">
  Stop / Start
</k3-button>
<k3-button variant="outlined" onclick="document.getElementById('snowfall').reset()">
  Reset
</k3-button>`,
    jsExtra: `const el = document.getElementById('snowfall');
el.speed = [1, 3];
el.wind = [-0.5, 2];
el.radius = [0.5, 3];
// omit color → --k3-sys-color-on-surface (visible on light & dark)
el.snowflakeCount = 200;

import { SnowEngine } from 'k3ux';
const engine = new SnowEngine(null, { snowflakeCount: 150 });
engine.start();`,
  },
  'text-bounce': {
    components: ['k3-text-bounce', 'k3-button'],
    html: `<k3-text-bounce id="hello" text="HELLO WORLD" loop loop-delay="1000"></k3-text-bounce>
<k3-button variant="tonal" onclick="document.getElementById('hello').restart()">
  Replay
</k3-button>`,
    jsExtra: `const el = document.getElementById('hello');
el.loop = false; // one-shot
el.play();`,
  },
  'text-scramble': {
    components: ['k3-text-scramble', 'k3-button'],
    html: `<!-- Change · normal vs uppercase noise -->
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
<k3-button onclick="Object.assign(document.getElementById('chars'),{chars:'blocks'}).play()">Blocks</k3-button>`,
    jsExtra: `document.querySelector('k3-text-scramble')?.play();`,
  },
  'icons-burst': {
    components: ['k3-icons-burst', 'k3-button', 'k3-card'],
    html: `<!-- Button — hearts may float past the chrome -->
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
</k3-icons-burst>`,
    jsExtra: `document.querySelector('k3-icons-burst')?.burst(12);`,
  },
  parallax: {
    components: ['k3-parallax', 'k3-parallax-slide'],
    html: `<k3-parallax style="height: 70vh" sensitivity="30" lock-ms="600">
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
</k3-parallax>`,
    jsExtra: `const el = document.querySelector('k3-parallax');
el?.addEventListener('k3-parallax-change', (e) => {
  console.log('slide', e.detail.index);
});
// el.next(); el.previous(); el.goTo(2);`,
  },
  halftone: {
    components: ['k3-halftone'],
    html: `<!-- Screen print of an image: separated inks, rotated screens -->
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
</k3-halftone>`,
    jsExtra: `const print = document.querySelector("k3-halftone");
print.addEventListener("k3-render", (e) => console.log(e.detail.dots, "dots"));
await print.download("poster.png"); // composited PNG`,
  },
  'card-holo': {
    components: ['k3-holo-card'],
    html: `<k3-holo-card class="trading-card" effect="prism">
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
</k3-holo-card>`,
    css: `.trading-card {
  inline-size: 15rem;
  --k3-holo-card-radius: 4.75% / 3.5%;
  --k3-holo-card-intensity: 1;
  /* Artwork window of your card (reverse; shiny / radiant when clipped) */
  --k3-holo-art-window: inset(9.85% 8% 52.85% 8%);
  /* none = foil on the whole card; var(--k3-holo-art-window) = artwork only */
  --k3-holo-art-clip: none;
}

/* Or your own foil, painted from outside */
k3-holo-card[effect="mine"]::part(shine) {
  background: radial-gradient(circle at var(--k3-holo-pointer-x) var(--k3-holo-pointer-y), #fff8, transparent 60%);
  mix-blend-mode: overlay;
}`,
    jsExtra: `// 13 more foils — GPL-3.0 add-on, outside the MIT bundle (ships its ./img folder)
import "k3ui/holo-effects.css";

// Follow the phone tilt (call from a tap — iOS asks first)
const card = document.querySelector('k3-holo-card');
button.addEventListener('click', async () => {
  if (!(await card.enableMotion())) console.info('No motion sensor here');
});`,
  },
  'card-lenticular': {
    components: ['k3-lenticular-card'],
    html: `<k3-lenticular-card>
  <img src="day.svg" width="630" height="880" alt="The crystal by day" />
  <img src="night.svg" width="630" height="880" alt="The crystal by night" />
</k3-lenticular-card>

<!-- Three views, switched top to bottom -->
<k3-lenticular-card axis="y" transition="0.3">
  <img src="forest.jpg" alt="Forest" />
  <img src="meadow.jpg" alt="Meadow" />
  <img src="lake.jpg" alt="Lake" />
</k3-lenticular-card>`,
    css: `k3-lenticular-card {
  inline-size: 15rem;
  --k3-lenticular-card-radius: 4.75% / 3.5%;
  --k3-lenticular-card-pitch: 4px; /* stripe size */
}`,
    jsExtra: `const card = document.querySelector('k3-lenticular-card');
card.addEventListener('k3-change', (e) => console.log('view', e.detail.index, e.detail.label));
card.show(1); // go to the second view`,
  },
  'card-scratch': {
    components: ['k3-scratch-card'],
    html: `<k3-scratch-card type="line" cover="silver">
  <img src="prize.png" width="630" height="880" alt="You won a rare card" />
</k3-scratch-card>

<!-- Other brushes / metals -->
<k3-scratch-card cover="gold" type="spray" radius="50" reveal-at="60">
  <img src="coast.jpg" alt="Sandy beach at sunrise" />
</k3-scratch-card>

<k3-scratch-card type="brush" reveal-duration="400" label="">
  <img src="lake.jpg" alt="Mountain lake" />
</k3-scratch-card>`,
    css: `k3-scratch-card {
  inline-size: 15rem;
  --k3-scratch-card-radius: 4.75% / 3.5%;
}`,
    jsExtra: `const card = document.querySelector('k3-scratch-card');
card.addEventListener('k3-scratch', (e) => console.log(Math.round(e.detail.percent) + ' %'));
card.addEventListener('k3-reveal', () => console.log('revealed'));
// card.type = 'spray' · card.cover = 'gold' · card.reset()`,
  },
  'charts-bar': {
    components: ['k3-chart'],
    html: `<k3-chart id="revenue" type="bar" height="280"></k3-chart>`,
    jsExtra: `const el = document.getElementById('revenue');
el.data = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{ label: 'Revenue', data: [12, 19, 14, 22, 18, 25] }],
};
// Horizontal bars:
// el.options = { indexAxis: 'y' };`,
  },
  'charts-line': {
    components: ['k3-chart'],
    html: `<k3-chart id="trend" type="line" height="280"></k3-chart>`,
    jsExtra: `const el = document.getElementById('trend');
el.data = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{
    label: 'Users',
    data: [120, 145, 132, 168, 190, 210],
    tension: 0.35,
    fill: true,
  }],
};`,
  },
  'charts-other': {
    components: ['k3-chart'],
    html: `<k3-chart id="share" type="doughnut" height="260"></k3-chart>`,
    jsExtra: `const el = document.getElementById('share');
el.data = {
  labels: ['Product', 'Services', 'Support', 'Other'],
  datasets: [{ data: [42, 28, 18, 12] }],
};
// Also: pie · radar · polarArea · bubble · scatter`,
  },
  'sound-fx': {
    components: ['k3-sound-fx', 'k3-button'],
    html: `<k3-sound-fx sounds-path="/sounds/"></k3-sound-fx>
<k3-button
  data-k3-sound-click="click"
  data-k3-sound-hover="hover"
  data-k3-sound-enter="enter"
  data-k3-sound-leave="leave"
>Interactive</k3-button>`,
  },
  'qr-code': {
    components: ['k3-qr-code'],
    html: `<k3-qr-code value="https://github.com/Kam3leoN/k3ui-expressive"></k3-qr-code>

<!-- Styled: rounded dots · round eyes · gradient · logo · frame -->
<k3-qr-code
  value="https://k3ui.dev"
  ecc="H"
  size="lg"
  dot-style="ellipse"
  eye-frame-style="rounded"
  eye-ball-style="circle"
  color="#00639b"
  gradient="linear"
  gradient-color="#6750a4"
  logo-icon="link"
  frame="box"
  frame-text="Scannez-moi"
></k3-qr-code>`,
    jsExtra: `const qr = document.querySelector("k3-qr-code");
await qr.download("png", { size: 1024, filename: "k3ui" });
// Sandboxed host? Handle the file yourself:
qr.addEventListener("k3-download", (e) => {
  e.preventDefault();
  share(e.detail.blob, e.detail.filename);
});`,
  },
  'audio-player': {
    components: ['k3-audio-player'],
    html: `<k3-audio-player
  variant="card"
  expandable
  hotkeys
  dynamic-color="on"
  loop-playlist
  tracks='[
    {"src":"/track.mp3","title":"Néon Caramel","artist":"Les Faux Jumeaux","duration":214,"seed":"#E8A0BF"}
  ]'
></k3-audio-player>
<!-- Also: variant=compact|toolbar|phone|full · toolbar may use dock-toggle -->`,
  },
  breadcrumb: {
    components: ['k3-breadcrumb'],
    html: `<k3-breadcrumb
  variant="tonal"
  items='[{"text":"Home","href":"/","icon":"home"},{"text":"Components","href":"/components"},{"text":"Bubble","current":true}]'
></k3-breadcrumb>`,
  },
  toc: {
    components: ['k3-toc'],
    html: `<div class="k3-toc-layout">
  <div class="k3-toc-layout__content">…</div>
  <k3-toc
    class="k3-toc-layout__toc"
    sticky
    scroll-root=".shell-scroll"
    items='[{"text":"Examples","href":"#examples"},{"text":"States","href":"#states","level":2}]'
  ></k3-toc>
</div>`,
  },
  pagination: {
    components: ['k3-pagination'],
    html: `<k3-pagination page="5" count="12"></k3-pagination>`,
  },
  'pagination-alpha': {
    components: ['k3-pagination-alpha'],
    html: `<k3-pagination-alpha
  active-letter="M"
  items='["Alice","Bob","Marta","Mike","Zoe"]'
></k3-pagination-alpha>`,
  },
  'index-list': {
    components: ['k3-index-list'],
    html: `<k3-index-list
  id="contacts"
  show-rail
  sticky-headers
  rail-scrub
  hide-empty-keys
  haptic
  style="--k3-index-list-max-height: min(72dvh, 40rem)"
></k3-index-list>`,
    jsExtra: `const list = document.getElementById('contacts');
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
list.scrollToKey('A');`,
  },
  'scroll-to-top': {
    components: ['k3-scroll-to-top'],
    html: `<k3-scroll-to-top threshold="200" show-progress></k3-scroll-to-top>`,
  },
  gestures: {
    components: [],
    html: `<!-- See Gestures utility demos — attach via K3UI.gestures -->`,
    jsExtra: `// import { attachGestures } from "k3ui";`,
  },
  keyboard: {
    components: [],
    html: `<!-- Focus target + attachKeyboard / bindChords — see Keyboard demos -->`,
    jsExtra: `import { bindChords, attachKeyboard } from "k3ui";
const off = bindChords(document, {
  "control+k": () => console.log("chord"),
}, { ignoreFields: true });
// off();`,
  },
  'keyboard-media': {
    components: ['k3-audio-player'],
    html: `<k3-audio-player hotkeys tracks='[{"src":"/track.mp3","title":"Demo"}]'></k3-audio-player>`,
    jsExtra: `import { bindMediaHotkeys } from "k3ui";
// Or rely on k3-audio-player hotkeys attribute (uses bindMediaHotkeys).`,
  },
  mouse: {
    components: [],
    html: `<!-- attachMouse on a surface — see Mouse demos -->`,
    jsExtra: `import { attachMouse } from "k3ui";
const m = attachMouse(el, { dragThreshold: 4 });
m.on("drag", (d) => console.log(d.totalX, d.totalY));`,
  },
  dnd: {
    components: [],
    html: `<!-- Sortable surfaces use attachSortable / K3UI.dnd -->`,
    jsExtra: `// import { attachSortable } from "k3ui";`,
  },
  scrollbar: {
    components: [],
    html: `<div class="k3-scrollbar" style="max-height:12rem; overflow:auto">
  …scrollable content…
</div>`,
    css: `/* Tokens: --k3-sys-scrollbar-* · see Styles / tokens */`,
  },
};

export function buildUsageJs(snip: UsageSnippet): string {
  return jsInit(snip.components, snip.jsExtra ?? '');
}

export function buildUsageCss(snip: UsageSnippet): string {
  return (snip.css ?? '/* k3ui.css ships M3 tokens — override only if needed */').trim();
}
