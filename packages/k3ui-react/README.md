# k3ui-react

Thin **React** wrappers for common k3ui tags via [`@lit/react`](https://www.npmjs.com/package/@lit/react) `createComponent`.

## Install

```bash
npm install @kam3leon/k3ui k3ui-react @lit/react react react-dom
```

Register components and styles once (full catalog):

```ts
import '@kam3leon/k3ui/k3ui.css';
import '@kam3leon/k3ui';
import { K3UI } from '@kam3leon/k3ui';

await K3UI.init({ locale: 'en' });
```

### Bundle choices (from `@kam3leon/k3ui` exports)

| Path | When |
| --- | --- |
| `import '@kam3leon/k3ui'` | Full catalog — simplest |
| `import { K3UI } from '@kam3leon/k3ui/lazy'` + `components: 'auto'` | Base + on-demand chunks |
| `import '@kam3leon/k3ui/components/k3-button'` | Explicit per-tag lazy entry (tree-shake friendly) |

Example with lazy + auto:

```ts
import '@kam3leon/k3ui/k3ui.css';
import { K3UI } from '@kam3leon/k3ui/lazy';

await K3UI.init({
  locale: 'en',
  components: 'auto',
});
```

Single-tag import (when you already know the closed set):

```ts
import '@kam3leon/k3ui/k3ui.css';
import '@kam3leon/k3ui/components/k3-button';
import '@kam3leon/k3ui/components/k3-dialog';
```

## Usage

```tsx
import {
  K3ButtonReact,
  K3TextFieldReact,
  K3DrawerLayoutReact,
  K3NavMenuReact,
} from 'k3ui-react';

export function Shell() {
  return (
    <K3DrawerLayoutReact mode="auto" start-opened>
      <K3NavMenuReact slot="start" label="Nav">
        {/* nest k3-nav-menu-item tags or children as needed */}
      </K3NavMenuReact>
      <K3TextFieldReact label="Name" />
      <K3ButtonReact variant="filled">Save</K3ButtonReact>
    </K3DrawerLayoutReact>
  );
}
```

## Exports

`K3ButtonReact`, `K3TextFieldReact`, `K3CheckboxReact`, `K3SelectReact`, `K3DialogReact`, `K3TableReact`, `K3IconButtonReact`, `K3FabReact`, `K3DrawerLayoutReact`, `K3NavMenuReact`, `K3ContentPaneReact`, `K3FormFieldReact` (wrapper de compatibilité — préférer `K3TextFieldReact` avec `label` / `supportingText` / `error`), `K3TextAreaReact` (`k3-textarea`, alias multiline de `k3-text-field`), `K3DateFieldReact`.

## Notes

- Prefer **refs** or mapped `events` for k3 lifecycle custom events (`k3-open`, `k3-change`, `k3-drawer-change`, …).
- You can still use raw `<k3-*>` tags in React 19+; wrappers improve prop/event wiring.
- Build: `npm run build -w k3ui-react` after `k3ui` is present in the workspace.
- Playground **Quick Start** documents the same three install paths (full / lazy / pack).
