# @kam3leon/k3ux — deprecated

UX components (confetti, charts, masonry, QR, …) now ship inside **`@kam3leon/k3ui`**.

```bash
npm i @kam3leon/k3ui
```

```ts
import { K3UI, ConfettiPresets } from '@kam3leon/k3ui';
import '@kam3leon/k3ui/k3ui.css';
// Named UX surface (engines / chart helpers):
import { SnowEngine } from '@kam3leon/k3ui/ux';

await K3UI.init({ components: 'auto' });
```

This package remains a **thin re-export** for one migration release (`0.4.x`). Do not add new features here.
