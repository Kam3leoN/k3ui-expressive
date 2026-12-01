# k3ui QR generator (sample app)

Full content → design → download wizard built **with** k3ui / k3ux. Lives at the monorepo root under `apps/` — not part of the published `k3ui` package.

## Run

Do **not** open `index.html` in the browser (file://) — modules and `@k3ui` aliases need Vite.

From the repo root:

```bash
npm run dev:qr
```

Then open **http://localhost:5174/**

```bash
npm run build:qr
npm run preview:qr
```

## Stack

- Local Lit CE `k3-qr-generator` (this folder)
- Imports `@k3ui/*` / `@k3ux/*` via Vite aliases to `packages/k3ui` · `packages/k3ux`
- Locale strings: `src/i18n/{en,fr}.json` merged with `i18n.extend()`
- Material Symbols: Google Fonts subset in `index.html`

## Deploy (Vercel)

Hosted separately from the playground docs:

| Site | URL |
| --- | --- |
| Playground / docs | https://k3ui-expressive.vercel.app |
| This QR app | https://k3ui-apps-qr-generator.vercel.app |

Vercel project **`k3ui-apps-qr-generator`** (Root Directory = `apps/qr-generator`, see `vercel.json` here):

- Install: `npm ci` at the monorepo root (+ Linux optional natives)
- Build: `npm run build:qr` at the monorepo root
- Output: `dist`
- `base: './'` so assets resolve on any path

Icons load from `fonts.googleapis.com` at runtime (online).
