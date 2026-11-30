# k3ui agent skills

Playbooks for AI coding agents (Cursor Agent Skills). **Not** an MCP server.

| Skill | Path | Use when |
| --- | --- | --- |
| `k3ui` | [`k3ui/SKILL.md`](k3ui/SKILL.md) | Install, configure, or build UI with k3ui / k3ux |

## Install in Cursor

- **This monorepo** — mirrored at `.cursor/skills/k3ui/` (auto-discovered).
- **Other repos** — copy `k3ui/` into `<project>/.cursor/skills/k3ui/`.

```text
.cursor/skills/k3ui/SKILL.md
.cursor/skills/k3ui/components.md
.cursor/skills/k3ui/patterns.md
.cursor/skills/k3ui/contributing.md
```

Keep the package copy (`packages/k3ui/skills/k3ui`) as source of truth; refresh the
`.cursor` mirror after edits.
