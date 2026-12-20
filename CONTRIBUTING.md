# Contributing

Thanks for helping improve **k3-expressive**. The main library lives in [`packages/k3ui`](packages/k3ui).

## Agent / human playbook

- [`packages/k3ui/skills`](packages/k3ui/skills) — Cursor skills and contribution notes for K3ui components, tokens, and playground demos.
- [`packages/k3ui/skills/k3ui/SKILL.md`](packages/k3ui/skills/k3ui/SKILL.md) — primary skill entry for building with K3ui.

## Local setup

```bash
npm ci
```

Requires **Node 22.x** at the monorepo root (`package.json` engines).

## Commands

From the repository root:

| Command | Description |
| --- | --- |
| `npm run dev` | k3ui playground |
| `npm run lint` | `tsc --noEmit` + ESLint in each workspace |
| `npm run format` | Prettier write (repo root) |
| `npm run format:check` | Prettier check (CI-friendly) |
| `npm run test` | Vitest in each workspace |
| `npm run test:e2e` | Playwright (k3ui playground) |
| `npm run build` | Production build (`@kam3leon/k3ui`) |
| `npm run check` | lint + test + build |

Package-specific scripts: `npm run <script> -w @kam3leon/k3ui`.

k3ui-only extras:

- `npm run manifest -w @kam3leon/k3ui` — regenerate `custom-elements.json` (CEM)
- `npm run gen:ide -w @kam3leon/k3ui` — IDE artifacts (`ide/vscode.html-custom-data.json`, `web-types.json`, `jsx.d.ts`, `global-tags.d.ts`)
- After component JSDoc changes: `npm run manifest -w @kam3leon/k3ui && npm run gen:ide -w @kam3leon/k3ui` (documents `@slot` / `@csspart` / `@cssproperty` / `@fires`)

## Pull requests

1. Keep changes scoped; match existing patterns in `packages/k3ui`.
2. Run `npm run check` before opening a PR when you touch library or playground code.
3. Add or update tests when behavior changes (`docs/TESTING.md` in k3ui).
4. Playground doc pages: follow `.cursor/rules` and `docs/DOC_PAGES_PLAN.md`.

## Versioning & releases

Release with `npm run release:k3ui` from the repo root (see `docs/PUBLISH.md` and root `README.md`).
Current npm: `@kam3leon/k3ui@3.0.0`.