# Browsers supported

K3ui targets **modern evergreen** browsers with native Custom Elements and ES modules.

## Supported

| Engine | Notes |
| --- | --- |
| **Chromium** (Chrome, Edge, etc.) | Primary CI target (Playwright) |
| **Firefox** | Supported; run e2e with `K3UI_E2E_ALL_BROWSERS=1` |
| **Safari** (WebKit) | Supported; same optional e2e matrix |

## Runtime

- **Lit 3** components; **no Internet Explorer** and no legacy polyfill bundle.
- **Invoker Commands** (`command` / `commandfor`) baseline expected from **Chrome 134+** (Dec 2025) for overlay controls that opt in — degrade gracefully elsewhere.
- Shadow DOM, CSS variables, `popover` where used, and `IntersectionObserver` / `ResizeObserver` as required by individual components.

## Reporting issues

Include browser name, version, and OS when filing a [bug report](../.github/ISSUE_TEMPLATE/bug_report.yml). Playground route (`#/…`) helps reproduce UI issues.