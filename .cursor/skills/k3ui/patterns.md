# k3ui — usage patterns

## Init shapes

```ts
// Full bundle — everything defined
await K3UI.init({ components: 'all' });

// Lazy — define what is in the DOM, watch for later inserts
import { init } from 'k3ui/lazy';
await init(); // components: 'auto' by default

// Explicit list (+ transitive deps)
await K3UI.init({ components: ['k3-dialog', 'k3-select'] });

// Observe a shadow root or router outlet
const obs = K3UI.registry.observe(root);
await obs.ready;
obs.disconnect();
```

Options deep-merge across calls. Invalid keys → `console.warn`, ignored.
`getInitOptions()` returns the effective config.

Global bootstrap alternatives:

```html
<script>window.K3UI_OPTIONS = { theme: { seed: '#6750A4' } };</script>
<script type="module" src="k3ui.js"></script>
```

## Dialog / sheet

```html
<k3-dialog id="confirm" headline="Delete?">
  <p>This cannot be undone.</p>
  <k3-button slot="actions" variant="text" data-k3-dialog-close>Cancel</k3-button>
  <k3-button slot="actions" variant="filled" id="ok">Delete</k3-button>
</k3-dialog>
```

```ts
const dlg = document.querySelector('#confirm');
dlg.addEventListener('k3-close-end', () => { /* … */ });
await dlg.show();
```

- Focus moves into the panel; Tab cycles inside; Escape closes top-most modal.
- Child widgets that handle Escape must `preventDefault()` so the modal stays open.

## Forms

```html
<form id="profile">
  <k3-text-field name="email" type="email" label="Email" required></k3-text-field>
  <k3-select name="country" label="Country" required>
    <k3-menu-item value="fr">France</k3-menu-item>
    <k3-menu-item value="en">English</k3-menu-item>
  </k3-select>
  <k3-button type="submit" variant="filled">Submit</k3-button>
</form>
```

Values participate in `FormData`. Use `checkValidity()` / `reportValidity()` /
`setCustomValidity()` like natives.

## Snackbar & toast

```ts
K3UI.snackbar.show({
  message: 'Draft saved',
  action: { label: 'Undo', onClick: () => restore() },
});

K3UI.toast('Copied');
```

Prefer the imperative API for app chrome; declarative `<k3-snackbar>` for demos.

## Icons in product apps

Same markup as the library. Load Material Symbols (or the distributed font CSS):

```ts
import '@kam3leon/k3ui/fonts.css'; // or fonts-ui.css (Google Sans Flex only)
```

Playground uses a **subset** font — product apps may load the full set; still use
`data-k3-icon` + `notranslate`.

## Lazy content

```html
<k3-lazy trigger="visible">
  <k3-card>Heavy section</k3-card>
</k3-lazy>
```

Logic-only: `await K3UI.registry.registerWhen(el, 'visible')` (`idle` |
`interaction` | `eager` also supported).

## Missing components (custom packs)

Pack exposes `K3UI_PACK`. Unknown tags → `k3-missing-component` event +
`K3UI.registry.missing`. Mode: `init({ missingComponents: 'auto' | 'overlay' |
'console' | 'silent' })`. Prefer `k3ui/lazy` if the set is open-ended.

## Theming snippets

```ts
await K3UI.init({ theme: { seed: '#00639B', mode: 'dark', amoled: true } });
await K3UI.init({ theme: { mode: 'light' } }); // merges — seed kept
```

```html
<k3-theme seed="#986000" mode="system" variant="expressive"></k3-theme>
```

Honor `prefers-reduced-motion` / `data-k3-reduce-motion` — never force flashy motion upward.

## CSS tokens (prefer these)

```css
padding: var(--k3-sys-spacing-space200);
gap: var(--k3-layout-gutter);
box-shadow: var(--k3-sys-elevation-level1);
border-radius: var(--k3-sys-shape-corner-large);
color: var(--k3-sys-color-on-surface);
background: var(--k3-sys-color-surface-container);
```

Layout columns switch 4 / 8 / 12 with viewport; container max applies only ≥905dp.
