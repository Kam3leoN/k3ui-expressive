# k3ui-expressive

Monorepo **Material 3 Expressive** by Kam3leoN — one repository for the UI library and its optional companions.

| Package | Folder | npm | Version | Role |
| --- | --- | --- | --- | --- |
| **k3ui** | [`packages/k3ui`](packages/k3ui) | [`@kam3leon/k3ui`](https://www.npmjs.com/package/@kam3leon/k3ui) | **1.2.13** | Material 3 Expressive web components (Lit + TypeScript) |
| **k3ux** | [`packages/k3ux`](packages/k3ux) | [`k3ux`](https://www.npmjs.com/package/k3ux) | 0.3.0 | Optional UX companion (animations, media, charts) — same repo, peer `@kam3leon/k3ui` |
| **k3ui-react** | [`packages/k3ui-react`](packages/k3ui-react) | — | — | React wrappers (workspace) |
| **k3ui-mcp** | [`packages/k3ui-mcp`](packages/k3ui-mcp) | — | — | MCP / agent catalog stub |

> There is **no separate k3ux repository**. `k3ux` lives here as an npm workspace and is published from this monorepo.

Playground / docs: [https://k3ui-expressive.vercel.app](https://k3ui-expressive.vercel.app)

> Not affiliated with Google. “Material Design” and “Material 3” are trademarks of Google LLC.

## Install

```bash
npm i @kam3leon/k3ui
# optional UX effects
npm i k3ux
```

```ts
import { K3UI } from '@kam3leon/k3ui';
import '@kam3leon/k3ui/k3ui.css';

await K3UI.init({
  locale: 'fr-FR',
  theme: { seed: '#00639B', mode: 'system', variant: 'expressive' },
});
```

Details: [`packages/k3ui/README.md`](packages/k3ui/README.md) · UX companion: [`packages/k3ux/README.md`](packages/k3ux/README.md).

## Development

```bash
npm ci                 # one install for all workspaces
npm run dev            # playground (k3ui + k3ux docs)
npm run lint           # tsc --noEmit + ESLint
npm run format:check   # Prettier
npm run build          # @kam3leon/k3ui then k3ux
npm test               # Vitest (run after build: some tests read dist/lazy)
npm run test:e2e       # Playwright (playground)
npm run check          # lint + test + build — same as CI
```

Package-specific scripts: `npm run <script> -w @kam3leon/k3ui` or `-w k3ux`.

Contributing: [CONTRIBUTING.md](CONTRIBUTING.md). Browser support: [docs/BROWSERS.md](docs/BROWSERS.md). Agents: [llms.txt](llms.txt) → `packages/k3ui/llms.txt`.

## Releases

Each workspace is published on its own. Bump `packages/<name>/package.json`, then push a tag `<name>@<version>`:

```bash
git tag k3ui@1.2.13 && git push origin k3ui@1.2.13
git tag k3ux@0.3.0 && git push origin k3ux@0.3.0
```

`.github/workflows/release.yml` checks that the tag matches the package version, runs lint / build / tests, then `npm publish -w <name>` (`NPM_TOKEN`).

## License

- `@kam3leon/k3ui` — MIT  
- `k3ux` — MIT, except `addons/holo-effects` (GPL-3.0-only), shipped as an optional CSS file  

See each package’s `LICENSE`.
