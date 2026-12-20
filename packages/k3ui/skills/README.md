# k3ui agent skills

Playbooks for AI coding agents (Cursor Agent Skills). **Not** an MCP server.

Modeled after [Grenish/expressive](https://github.com/Grenish/expressive) agent skills:
**one** consumer skill + **generated** per-component API references grouped by category.

| Skill | Path | Use when |
| --- | --- | --- |
| `k3ui` | [`k3ui/SKILL.md`](k3ui/SKILL.md) + [`LLM.md`](k3ui/LLM.md) + [`references/`](k3ui/references/) | Install / build UI ; LLM.md = scaffold defaults ; refs = tag API |
| `k3ui-doc-m3-page` | [`k3ui-doc-m3-page/SKILL.md`](k3ui-doc-m3-page/SKILL.md) | Clone the Buttons M3 tabbed playground doc shell |
| `k3ui-compose-port` | [`k3ui-compose-port/SKILL.md`](k3ui-compose-port/SKILL.md) | Build / audit a component from Compose Material 3 sources |
| `material-design-3-ui` | [`material-design-3-ui/SKILL.md`](material-design-3-ui/SKILL.md) | M3 / Material You / Expressive design, review, adaptive layout |

## Component references (generated)

```text
k3ui/references/
  components.md                 # index — load first to find the category file
  components/
    actions.md                  # Buttons + Actions
    inputs.md
    pickers.md
    feedback.md
    containment.md
    navigation.md
    media-and-ux.md             # Animation, Utilities, UX (/ux)
```

Regenerate after catalog / CEM / usage / doc-table changes:

```bash
npm run skills:gen -w @kam3leon/k3ui
npm run skills:check -w @kam3leon/k3ui   # deterministic drift check
```

`skills:gen` runs after `gen:ide` (itself after `manifest` in `build`). Sources:
`custom-elements.json`, `playground/catalog.ts`, `doc-tables.ts`,
`usage-snippets.ts`, `doc-sections.ts`, `i18n/en.json`.

Agents must **load only the category file** for the requested tag — not every
`references/components/*.md`.

## Install in Cursor

- **This monorepo** — mirrored at `.cursor/skills/` via `npm run skills:sync-cursor`.
- **Other repos** — copy `packages/k3ui/skills/k3ui/` into `<project>/.cursor/skills/k3ui/`.

```text
.cursor/skills/k3ui/
  SKILL.md
  LLM.md
  patterns.md
  contributing.md
  references/components.md
  references/components/*.md
```

Keep the package copy (`packages/k3ui/skills/…`) as **source of truth**; refresh the
`.cursor` mirror after edits (`skills:gen` already syncs).

For playground layout work, load **`material-design-3-ui`** then **`k3ui-playground.md`**,
plus `.cursor/rules/layout-grid-container.mdc`.

Demo playground: https://k3ui-expressive.vercel.app/
