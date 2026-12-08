# k3ui-expressive

**Un seul dépôt GitHub** pour K3ui — Material 3 Expressive web components by Kam3leoN.

| | |
| --- | --- |
| **npm** | [`@kam3leon/k3ui@1.2.13`](https://www.npmjs.com/package/@kam3leon/k3ui) |
| **Docs** | [k3ui-expressive.vercel.app](https://k3ui-expressive.vercel.app) |
| **Code** | [`packages/k3ui`](packages/k3ui) |

Ce n’est **pas** plusieurs repos. Tout vit ici (npm workspaces) :

```
k3ui-expressive/          ← ce dépôt
├── packages/k3ui         ← bibliothèque principale (@kam3leon/k3ui)
├── packages/k3ux         ← effets UX optionnels (même dépôt, publié à part sur npm)
├── packages/k3ui-react   ← wrappers React (workspace)
└── packages/k3ui-mcp     ← stub MCP / agents (workspace)
```

`packages/k3ux` n’a **pas** de dépôt GitHub dédié : c’est un dossier de ce monorepo, publié sur npm sous le nom `k3ux` quand on en a besoin (confetti, parallax, cartes holo, etc.).

> Not affiliated with Google. “Material Design” and “Material 3” are trademarks of Google LLC.

## Install

```bash
npm i @kam3leon/k3ui
```

```ts
import { K3UI } from '@kam3leon/k3ui';
import '@kam3leon/k3ui/k3ui.css';

await K3UI.init({
  locale: 'fr-FR',
  theme: { seed: '#00639B', mode: 'system', variant: 'expressive' },
});
```

**`k3ux` n’est pas requis.** Boutons, dialogs, navigation, formulaires, thème… tout ça fonctionne avec `@kam3leon/k3ui` seul. N’installe `k3ux` que si tu veux des effets décoratifs (confetti, parallax, cartes holo, etc.).

Guide complet : [`packages/k3ui/README.md`](packages/k3ui/README.md).

## Development

```bash
npm ci                 # un seul install pour tout le monorepo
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

Toujours **le même dépôt**. Les tags `k3ui@…` / `k3ux@…` ne créent pas un second repo : ce sont des déclencheurs CI pour publier le bon workspace sur npm (versions indépendantes).

```bash
# publier la lib UI
git tag k3ui@1.2.13 && git push origin k3ui@1.2.13

# publier les effets UX — seulement quand packages/k3ux change
git tag k3ux@0.3.0 && git push origin k3ux@0.3.0
```

`.github/workflows/release.yml` vérifie le tag, lance lint / build / tests, puis `npm publish` du workspace concerné.

## License

- `@kam3leon/k3ui` — MIT  
- `k3ux` (dossier `packages/k3ux`) — MIT, sauf `addons/holo-effects` (GPL-3.0-only)

Voir le `LICENSE` de chaque package.
