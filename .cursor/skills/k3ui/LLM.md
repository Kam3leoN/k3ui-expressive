# k3ui — guide LLM (nouvelles apps / premiers scaffolds)

Charge ce fichier **en premier** pour toute création de projet ou d’écran
consumer avec `@kam3leon/k3ui` / `k3ui` **et** `@kam3leon/k3ux` / `k3ux` quand
le projet les importe. Complète le skill [`SKILL.md`](SKILL.md).

Source M3 :
[Breakpoints](https://m3.material.io/foundations/layout/breakpoints) ·
[Applying layout](https://m3.material.io/foundations/layout/applying-layout) ·
[Navigation rail guidelines](https://m3.material.io/components/navigation-rail/guidelines).

## Règles dures — première création de projet

0. **k3ui + k3ux — même branchement (obligatoire, tout projet)** :
   - Si le projet importe **k3ui** et/ou **k3ux**, les brancher **au même niveau** :
     CSS + JS (vendor / npm / imports) — **pas** k3ux en « try/catch optionnel »
     alors que k3ui est requis.
   - Quand on demande un composant (`k3-masonry`, `k3-iso-filter`, charts, …) :
     **utiliser le package qui l’exporte déjà** (k3ui **ou** k3ux) — ne pas
     réinventer en CSS/JS maison, ne pas dire « ce n’est pas dans k3ui » si c’est
     dans k3ux déjà importé.
   - Ex. feed Blog : `<k3-masonry>` = **k3ux** ; `<k3-card>` = **k3ui** — les deux
     chargés comme peers.
   ```html
   <!-- ✅ GOOD — peers + import map (k3ux externalise `k3ui` hors Vite) -->
   <link rel="stylesheet" href="/vendor/k3ui/k3ui.css" />
   <link rel="stylesheet" href="/vendor/k3ux/k3ux.css" />
   <script type="importmap">
   { "imports": { "k3ui": "/vendor/k3ui/k3ui.js" } }
   </script>
   <script type="module">
     import { K3UI } from '/vendor/k3ui/k3ui.js';
     import '/vendor/k3ux/k3ux.js';
     await K3UI.init({ /* … */ });
   </script>

   <!-- ❌ BAD — k3ux « best effort » / pack maison à la place de k3-masonry -->
   try { await import('/vendor/k3ux/k3ux.js'); } catch { /* ignore */ }
   ```

1. **Container + grille layout** sur **toutes** les surfaces de contenu dès le
   premier scaffold :
   - enveloppe principale : `.k3-container` (ou `.k3-container-none` si full-bleed
     volontaire) ;
   - rangées : `.k3-layout-grid` avec
     `grid-template-columns: repeat(var(--k3-layout-columns), minmax(0, 1fr))` et
     `gap: var(--k3-layout-gutter)` (8dp) ;
   - enfants en **spans** (`.k3-col-span-*` / `.k3-col-full` / helpers
     `.k3-demo-cols-2|3|4`) — **jamais** `1fr 1fr`, `auto-fill`, ni gutters inventés
     (`1.5rem`, `max(10px, …)`).

2. **Breakpoints M3 (largeur)** — respecter **à la lettre** :

   | Breakpoint | Width (dp) | Devices typiques |
   | --- | --- | --- |
   | **Compact** | `< 600` | Phone portrait |
   | **Medium** | `600–839` | Tablet / foldable portrait |
   | **Expanded** | `840–1199` | Phone landscape, tablet landscape, desktop |
   | **Large** | `1200–1599` | Desktop |
   | **Extra-large** | `≥ 1600` | Desktop / ultra-wide |

3. **Applying layout** (panes + chrome par breakpoint) :

   | Breakpoint | Panes | Navigation | Communication | Action |
   | --- | --- | --- | --- | --- |
   | **Compact** | 1 | Navigation bar, modal expanded navigation rail | Simple dialog, full-screen dialog | Bottom sheet |
   | **Medium** | 1 (recommandé) ou 2 | Navigation bar, modal expanded navigation rail | Simple dialog | Menu |
   | **Expanded** | 1 ou 2 (recommandé) | Modal **ou** standard expanded navigation rail | Simple dialog | Menu |
   | **Large** | 1 ou 2 (recommandé) | Modal **ou** standard expanded navigation rail | Simple dialog | Menu |
   | **Extra-large** | 1 à 3 (recommandé) | Modal **ou** standard expanded navigation rail | Simple dialog | Menu |

4. **Common swappable components** (swap canonique K3ui scaffolds) :

   | Type | Compact | Medium | Expanded+ (Large, XL) |
   | --- | --- | --- | --- |
   | Navigation (collapsed) | **Navigation bar** | **Collapsed navigation rail** | **Collapsed navigation rail** |
   | Navigation (expanded) | Modal expanded rail | Modal expanded rail | Standard **ou** modal expanded rail |
   | Communication | Basic / full-screen dialog | Basic dialog | Basic dialog |
   | Supplemental selection | Bottom sheet | Menu | Menu |

   **Scaffold K3ui (implémentation) :**
   - **Compact** (`< 600dp`) → `<k3-nav-bar>` (pas de rail visible).
   - **Medium + Expanded + Large + Extra-large** (`≥ 600dp`) →
     `<k3-nav-rail layout="modal">` collapsed (expand modal).
   - **Jamais** rail + bar en même temps.
   - Mêmes destinations sur les deux ; pas d’app bar seule pour la nav primaire.
   - CSS :
     ```css
     @media (max-width: 599.98px) { k3-nav-rail { display: none !important; } }
     @media (min-width: 600px) { k3-nav-bar { display: none !important; } }
     ```

5. **Rail / drawer + app bar + banner — chrome shell** (rail visible `≥ 600dp`) :
   - le rail est **fixed**, `inset-block: 0`, **pleine hauteur viewport**,
     **z-index au-dessus du banner** (rail par-dessus le bandeau à gauche) ;
   - l’**app bar** sticky reste **sous** le banner :
     ```css
     k3-nav-rail {
       position: fixed;
       inset-block: 0;
       inset-inline-start: 0;
       z-index: 50; /* > --k3-banner-z (~40) */
     }
     k3-top-app-bar[sticky] {
       top: var(--k3-banner-offset, 0px); /* jamais top: 0 si un banner fixed */
     }
     ```
   - `k3-banner[position=fixed]` publie `--k3-banner-offset` sur `<html>`
     (app bar) et clear le rail via `--k3-shell-rail-inline-size` (pad contenu) ;
   - publier la largeur compacte sur `:root` (pas en Compact) :
     ```css
     @media (min-width: 600px) {
       :root {
         --k3-shell-rail-inline-size: var(--k3-nav-rail-compact, 6rem); /* 96dp */
       }
     }
     ```
   - **`k3-top-app-bar`** et **`k3-banner`** consomment le chrome rail **nativement** :
     fill full-bleed OK ; le **contenu** démarre après la colonne chrome
     (`padding-inline-start = chrome + pad-inline` — **ne pas fusionner** rail+16
     dans une seule valeur ; **ne plus** forcer `::part(container)` pour le rail) ;
   - drawer permanent / standard : `--k3-shell-chrome-inset-start: var(--k3-navigation-drawer-width)`
     (honouré à tous les breakpoints ; modal overlay = ne pas publier) ;
   - le `main` / container a le même inset start ;
   - Compact (`< 600`) : `--k3-shell-rail-inline-size: 0` (défaut) — pad 16dp + nav-bar.

6. **App bar — insets + trailing (obligatoire scaffolds)** :
   - k3ui suit Compose (`TopAppBarHorizontalPadding` = **4dp**) pour les
     **`k3-icon-button`** ;
   - dès qu’il y a un **titre**, un **lien / icône nue**, ou des **`k3-button`**
     trailing (texte), forcer **16dp** :
     ```css
     k3-top-app-bar {
       --k3-top-app-bar-pad-inline: var(--k3-sys-spacing-space200, 1rem); /* 16dp */
     }
     ```
   - avec rail / drawer : le composant ajoute `--k3-shell-rail-inline-size` /
     `--k3-shell-chrome-inset-start` **au-dessus** du pad-inline (pas de `::part`) ;
   - leading icon-only → préférer `<k3-icon-button slot="leading">`.
   - **Ne jamais** `max-height` / pad custom qui **écrase** le padding vertical
     natif de `k3-button` dans le trailing (ex. « Ouvrir le site »).
   - **Compte utilisateur** dans le trailing : **`k3-avatar` + pseudo** ensemble
     (pas le pseudo seul).
   - **Toggle dark/light** (`k3-icon-button` thème) = **toujours le plus à droite**
     (dernier enfant `slot="trailing"` / `order` max / inline-end) — admin **et**
     front.

7. **Thème + fond de page (obligatoire)** :
   ```ts
   await K3UI.init({
     theme: {
       seed: '#0099ff',
       mode: 'system',
       variant: 'tonalspot', // « tonal »
       specVersion: '2025',
       motion: 'expressive',
     },
     components: 'auto',
   });
   ```
   - Seed scaffolds = **`#0099ff`** ; pas de variante `expressive` sans demande.
   - Fond de page hub / shell = **`--k3-sys-color-surface`** (+
     `on-surface` / `on-surface-variant` pour le texte) — **jamais** un navy /
     canvas hardcodé (`#0b1220`, etc.) qui casse light/dark et le chrome M3.
   - Surfaces immersives (lecteur plein écran, media) peuvent rester sombres
     **localement** ; le hub / admin restent sur les tokens surface.

8. **Toujours une app bar** : `<k3-top-app-bar>` (sticky selon le produit) avec
   headline + actions trailing. Aucun premier écran « sans chrome ».

9. **Material Symbols — auto-hébergées dès le premier scaffold (obligatoire)** :
   - **Jamais** Google Fonts CDN (`fonts.googleapis.com` / `fonts.gstatic.com`)
     ni `@import` CSS pour les icônes — latence + FOIT (`display=block`) au reload.
   - Dès le jour 0 : `@font-face` **local** (woff2 complète ou subset projet) +
     `font-display: swap` + `<link rel="preload" as="font" type="font/woff2" crossorigin>`
     dans le `<head>` **avant** la feuille qui déclare la face.
   - Servir le `.woff2` en **même origine** avec
     `Cache-Control: public, max-age=31536000, immutable` (bust via `?v=`).
   - Markup Translate-safe : `data-k3-icon` / `<k3-icon>` — pas de ligature brute visible.
   - Réf. Blog (font complète) : `shared/material-symbols.css` +
     `shared/fonts/material-symbols-rounded.woff2` · playground K3ui = subset
     `playground/icons.json` (autre choix, même principe self-host).
   ```html
   <!-- ✅ GOOD — preload + CSS local -->
   <link rel="preload" href="/shared/fonts/material-symbols-rounded.woff2?v=1"
         as="font" type="font/woff2" crossorigin />
   <link rel="stylesheet" href="/shared/material-symbols.css?v=1" />

   <!-- ❌ BAD — CDN / @import / display=block -->
   @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+…&display=block');
   ```

10. **Live sync (apps type Blog)** — invalidation multi-onglets **et**
    multi-appareils : **SSE** (`EventSource` → `/api/sync/stream`) branché sur
    un compteur de génération cache (`bumpBlogCache` → publish). **Pas**
    `BroadcastChannel` seul (local onglets seulement). Payload minimal
    `{ generation, reason }` ; anti-écho via `X-K3-Sync-Client`.

11. **Cards par défaut (scaffolds)** :
   - variante **`filled`** — pas `elevated`, pas d’ombre au repos ;
   - média **`media-layout="bleed"`** en vertical **et** horizontal ;
   - **actions** uniquement via `slot="actions"`.

   ```html
   <k3-card variant="filled" orientation="vertical" media-layout="bleed">
     <img slot="media" src="…" alt="" />
     <span slot="headline">Titre</span>
     <p>Contenu…</p>
     <k3-button slot="actions" variant="tonal">Action</k3-button>
   </k3-card>
   ```

## Champs / formulaires

- `k3-text-field` / `k3-textarea` / `k3-select` → variante **`outlined`** par défaut.
- Pas de filled sauf demande produit.

## Checklist scaffold

- [ ] **k3ui + k3ux** branchés en peers (CSS+JS) si le projet les importe — composant = package qui l’exporte
- [ ] `.k3-container` + `.k3-layout-grid` sur le main
- [ ] Breakpoints M3 : Compact / Medium / Expanded / Large / Extra-large documentés
- [ ] Nav : `k3-nav-bar` Compact (`<600`) · `k3-nav-rail layout="modal"` ≥ Medium (`≥600`) — jamais ensemble
- [ ] `--k3-shell-rail-inline-size` ≥600 (= compact) · 0 en Compact
- [ ] App bar + banner : inset chrome natif (pas de `::part` rail) · pad 16dp séparé
- [ ] `--k3-top-app-bar-pad-inline: 1rem` (16dp) · pas de max-height qui clip les `k3-button`
- [ ] Trailing : avatar + pseudo · **theme toggle en dernier** (inline-end)
- [ ] Fond page = `--k3-sys-color-surface` (pas de canvas hardcodé)
- [ ] `k3-top-app-bar` présente
- [ ] Cards : `filled` · bleed · `slot="actions"`
- [ ] `K3UI.init` → `tonalspot` + `#0099ff`
- [ ] Fields `outlined` · `.k3-scroll` · icônes `data-k3-icon`
- [ ] Material Symbols **self-host** (woff2 local + preload + immutable) — **pas** Google CDN / `@import`
- [ ] Apps multi-clients : sync via **SSE** + generation cache (pas BroadcastChannel seul)
