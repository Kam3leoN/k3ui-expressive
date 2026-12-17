# k3ui-expressive

**Un seul dépôt GitHub** pour K3ui — Material 3 Expressive web components by Kam3leoN.

| | |
| --- | --- |
| **npm** | [`@kam3leon/k3ui@2.4.4`](https://www.npmjs.com/package/@kam3leon/k3ui) |
| **Demo** | [k3ui-expressive.vercel.app](https://k3ui-expressive.vercel.app/) |
| **Pack** | [Pack Builder](https://k3ui-expressive.vercel.app/#/pack) — bundle custom avec les composants choisis |
| **Code** | [`packages/k3ui`](packages/k3ui) |

Tout vit ici (npm workspaces) :

```
k3ui-expressive/          ← ce dépôt
├── packages/k3ui         ← bibliothèque (@kam3leon/k3ui) — UI + UX
├── packages/k3ui-react   ← wrappers React
└── packages/k3ui-mcp     ← stub MCP / agents
```

> Not affiliated with Google. “Material Design” and “Material 3” are trademarks of Google LLC.

## Install

```bash
npm i @kam3leon/k3ui
```

```ts
import { K3UI } from '@kam3leon/k3ui';
import '@kam3leon/k3ui/k3ui.css';
import '@kam3leon/k3ui/fonts-ui.css';

await K3UI.init({
  locale: 'fr-FR',
  theme: { seed: '#00639B', mode: 'system', variant: 'expressive' },
});
```

### UX (confetti, charts, QR, holo…)

Inclus dans le **même** package — entrée `@kam3leon/k3ui/ux` (hors du bundle CDN `k3ui.js`) :

```ts
import { ConfettiPresets } from '@kam3leon/k3ui/ux';
import '@kam3leon/k3ui/ux'; // ou enregistre tous les custom elements UX
```

Guide complet : [`packages/k3ui/README.md`](packages/k3ui/README.md) · [Demo](https://k3ui-expressive.vercel.app/).

## Development

```bash
npm ci
npm run dev            # playground
npm run lint
npm run format:check
npm run build
npm test
npm run test:e2e
npm run check          # lint + test + build (comme la CI)
```

Scripts ciblés : `npm run <script> -w @kam3leon/k3ui`.

[CONTRIBUTING.md](CONTRIBUTING.md) · [docs/BROWSERS.md](docs/BROWSERS.md) · [llms.txt](llms.txt)

## Releases (mainteneurs)

```bash
# depuis la racine — un publish, attendre l’index npm (HTTP 202 ≠ échec)
npm run release:k3ui
```

Voir [docs/PUBLISH.md](docs/PUBLISH.md) et la règle playground `npm-publish-no-waste`.

## License

- `@kam3leon/k3ui` — MIT  
- Addon foils holo (`holo-effects.css`) — GPL-3.0-only

Voir le `LICENSE` du package.
