# K3ui assistant FAQ (en)

Format: `## Question` · `?` lines = other phrasings (split by `|`) ·
`→` line = suggested link · everything else = the answer.

## What is K3ui?

? about k3ui | what is k3ui for | k3ui overview
K3ui is a Material 3 Expressive web component library (Lit + TypeScript) that works with any framework or plain HTML: one JS file and one CSS file. K3ux is the optional companion for animations, media and charts.
→ #/overview

## How do I install K3ui?

? installation | npm install | add k3ui to my project | getting started
With npm: `npm i @kam3leon/k3ui`, then `import { K3UI } from '@kam3leon/k3ui'` and `import '@kam3leon/k3ui/k3ui.css'`, then `await K3UI.init()`. Without a bundler: add `<link rel="stylesheet" href="dist/k3ui.css">` and `<script type="module" src="dist/k3ui.js"></script>`.
→ #/quick-start

## How do I change the main theme color?

? change color | seed color | customize theme | primary color | custom colors
Pass a seed color to init: `K3UI.init({ theme: { seed: '#00639B' } })`. The whole palette (primary, secondary, surfaces…) is derived from it. You can call `init()` again at any time; options are merged.
→ #/color-roles

## How do I enable dark mode?

? dark theme | night mode | light dark
`K3UI.init({ theme: { mode: 'dark' } })`. Values: `light`, `dark`, `system` (follows the OS) and `auto` (light 07:00–18:00, dark otherwise).
→ #/color-roles

## How do I enable high contrast?

? contrast | high contrast | color accessibility
`K3UI.init({ theme: { contrast: 'high' } })`. Values: `default`, `medium`, `high` or `auto` (follows the OS `prefers-contrast`).
→ #/color-roles

## Is K3ui free?

? price | license | open source | cost | ads
Yes. K3ui is open source under the MIT license, with no ads. K3ux's optional holographic foils (`holo-effects.css`) are GPL-3.0.

## How do I make the bundle smaller?

? bundle size | file size | lazy loading | on demand | too heavy
Use the `k3ui/lazy` entry: a base of about 37 kB gzip, then one chunk per component, loaded only when it appears in the page (`components: 'auto'`). You can also build a custom pack with the Pack Builder.
→ #/pack

## What is the Pack Builder?

? custom pack | pick my components | pack.html
The Pack Builder lets you tick only the components you need and download a single `k3ui.pack.js` (the core is always in, dependencies are resolved for you). The selection lives in the URL so it can be shared.
→ #/pack

## Can I use K3ui with React?

? react | jsx | next.js | react wrappers
Yes. Web components work everywhere, and the `k3ui-react` package provides thin React wrappers built on `@lit/react`.

## How do I switch to a right-to-left layout?

? rtl | right to left | direction | arabic | hebrew
`K3UI.init({ direction: 'rtl' })` writes `dir="rtl"` on `<html>`; components adapt automatically.

## How do I change the component language?

? language | locale | translation | i18n
`K3UI.init({ locale: 'en' })` (a BCP 47 tag, or just `fr` / `en`).

## Are the components accessible?

? accessibility | a11y | keyboard | screen reader | aria
Yes: modal dialogs and sheets trap focus, close on Escape and return focus to the opener; form fields are form-associated (native validation, FormData) and motion follows `prefers-reduced-motion`.
→ #/a11y

## How do I turn animations off?

? reduce motion | reduced motion | motion
`K3UI.init({ motion: { reduce: 'always' } })` reduces motion for everyone; the OS setting always wins.
→ #/motion

## How do I change the font?

? font | custom typography | typeface
Override the CSS variables `--k3-ref-typeface-brand` (headings) and `--k3-ref-typeface-plain` (body text), e.g. `:root { --k3-ref-typeface-plain: 'Inter', system-ui, sans-serif; }`. Default: Google Sans, then the system font.
→ #/typography

## Who made K3ui?

? author | creator | who maintains k3ui | maintainer
K3ui is designed and maintained by Kam3leoN. The source is on GitHub (Kam3leoN/k3ui-expressive) and contributions are welcome.

## How do I open a dialog?

? dialog | modal | popup | open a k3-dialog
Put a `<k3-dialog>` in the page, then call `.show()` to open it and `.hide()` to close it.
→ #/dialog

## Does this assistant cost anything?

? assistant | ai | artificial intelligence | api key | chatbot
No. By default the assistant runs 100% in your browser: it searches the docs and this FAQ, with no account, no key and no cost. A personal Groq or Gemini key remains an option in the settings.

## How do I feed the assistant with my own data?

? add my data | my faq | knowledge base | customize the assistant | knowledge
Write a Markdown file (`## Question`, `?` lines for variants, `→` for a link, then the answer) or a JSON `[{ "q": "…", "a": "…" }]`. Plug it in with `<meta name="k3-assistant-knowledge" content="/my-faq.md">`, a `<script type="text/markdown" data-k3-knowledge>` block, or from JavaScript: `K3Assistant.addMarkdown(text)`. On this site, the “Import my data” button in the settings lets you try it.
