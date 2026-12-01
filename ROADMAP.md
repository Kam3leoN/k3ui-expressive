# Roadmap (high level)

Directional goals for **k3-expressive** — not a commitment schedule.

## Data & dense UI

- **`k3-table`** — sorting, selection, virtualized rows, sticky chrome, export hooks.
- Command palette and list patterns that scale to large catalogs.

## Accessibility

- Dialog / sheet / menu keyboard contracts and screen-reader audits across components.
- Playwright + axe coverage expansion; `prefers-reduced-motion` and contrast paths.

## Adaptive layout

- **`k3-adaptive-layout`**, split panes, nav rail / drawer breakpoints aligned with M3 layout guidance.
- Container and grid tokens reflected consistently in app shells and playground.

## Tooling & MCP

- **`gen:ide`** — VS Code HTML custom data, WebStorm web-types, JSX intrinsics, `HTMLElementTagNameMap`.
- **`@k3ui/mcp`** — list / describe components for agents (Cursor MCP registration).
- ESLint + Prettier + `llms.txt` for discoverability.

## Framework ergonomics

- **`k3ui-react`** — thin `@lit/react` wrappers for common controls.
- Playground quick-start: Angular, React, Vue, Svelte; optional pack builder and lazy loading.

## Quality bar

- Bundle budgets on the 1.2.x line, CEM manifest accuracy, e2e smoke on Chromium with optional Firefox/WebKit matrix.