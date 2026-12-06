# k3ui agent skills

Playbooks for AI coding agents (Cursor Agent Skills). **Not** an MCP server.

| Skill | Path | Use when |
| --- | --- | --- |
| `k3ui` | [`k3ui/SKILL.md`](k3ui/SKILL.md) | Install, configure, or build UI with k3ui / k3ux |
| `k3ui-doc-m3-page` | [`k3ui-doc-m3-page/SKILL.md`](k3ui-doc-m3-page/SKILL.md) | Clone the Buttons M3 tabbed playground doc shell |
| `material-design-3-ui` | [`material-design-3-ui/SKILL.md`](material-design-3-ui/SKILL.md) | M3 / Material You / Expressive design, review, adaptive layout — [upstream](https://github.com/Kam3leoN/material-design-3-ui-skill) |

## Install in Cursor

- **This monorepo** — mirrored at `.cursor/skills/` (auto-discovered).
- **Other repos** — copy the skill folder into `<project>/.cursor/skills/<id>/`.

```text
.cursor/skills/k3ui/
.cursor/skills/material-design-3-ui/
  SKILL.md
  k3ui-playground.md    ← bridge: overlay grid + playground MUST/MUST NOT
  references/
```

Keep the package copy (`packages/k3ui/skills/…`) as source of truth; refresh the
`.cursor` mirror after edits.

For playground layout work, load **`material-design-3-ui`** then **`k3ui-playground.md`**,
plus `.cursor/rules/layout-grid-container.mdc`.
