# k3ui — guide LLM (nouvelles apps / premiers scaffolds)

Charge ce fichier **en premier** pour toute création de projet ou d’écran
consumer avec `@kam3leon/k3ui` / `k3ui`. Complète le skill [`SKILL.md`](SKILL.md).

Pour l’API d’un tag précis, charge **un seul** fichier catégorie sous
[`references/components/`](references/components.md) (pas tout le dossier).

Source M3 :
[Breakpoints](https://m3.material.io/foundations/layout/breakpoints) ·
[Applying layout](https://m3.material.io/foundations/layout/applying-layout) ·
[Navigation rail guidelines](https://m3.material.io/components/navigation-rail/guidelines).

## Règles dures — première création de projet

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

6. **App bar — insets horizontaux 16dp (obligatoire scaffolds)** :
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

9. **Cards par défaut (scaffolds)** :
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

- `k3-text-field` / `k3-select` → variante **`outlined`** par défaut. Multiline : `k3-text-field multiline`.
- Pas de filled sauf demande produit.

## Checklist scaffold

- [ ] `.k3-container` + `.k3-layout-grid` sur le main
- [ ] Breakpoints M3 : Compact / Medium / Expanded / Large / Extra-large documentés
- [ ] Nav : `k3-nav-bar` Compact (`<600`) · `k3-nav-rail layout="modal"` ≥ Medium (`≥600`) — jamais ensemble
- [ ] `--k3-shell-rail-inline-size` ≥600 (= compact) · 0 en Compact
- [ ] App bar + banner : inset chrome natif (pas de `::part` rail) · pad 16dp séparé
- [ ] `--k3-top-app-bar-pad-inline: 1rem` (16dp)
- [ ] Fond page = `--k3-sys-color-surface` (pas de canvas hardcodé)
- [ ] `k3-top-app-bar` présente
- [ ] Cards : `filled` · bleed · `slot="actions"`
- [ ] `K3UI.init` → `tonalspot` + `#0099ff`
- [ ] Fields `outlined` · `.k3-scroll` · icônes `data-k3-icon`
