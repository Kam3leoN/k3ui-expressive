# k3ui-react

Starter **React** bindings for common k3ui tags using [`@lit/react`](https://www.npmjs.com/package/@lit/react) `createComponent`.

## Install

```bash
npm install k3ui k3ui-react @lit/react react react-dom
```

Import k3ui styles once:

```ts
import 'k3ui/k3ui.css';
import 'k3ui';
import { K3UI } from 'k3ui';

await K3UI.init({ locale: 'en' });
```

## Usage

```tsx
import { K3ButtonReact, K3TextFieldReact } from 'k3ui-react';

export function Form() {
  return (
    <>
      <K3TextFieldReact label="Name" />
      <K3ButtonReact variant="filled">Save</K3ButtonReact>
    </>
  );
}
```

Exports: `K3ButtonReact`, `K3TextFieldReact`, `K3CheckboxReact`, `K3SelectReact`, `K3DialogReact`, `K3TableReact`, `K3IconButtonReact`, `K3FabReact`.

## Notes

- Prefer **refs** or mapped `events` for k3 lifecycle custom events (`k3-open`, `k3-change`, …).
- You can still use raw `<k3-*>` tags in React 19+; wrappers improve prop typing and event wiring.
- Build this package with `npm run build -w k3ui-react` after `k3ui` is present in the workspace.