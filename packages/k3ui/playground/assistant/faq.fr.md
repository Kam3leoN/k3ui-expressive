# FAQ de l'assistant K3ui (fr)

Format : `## Question` · lignes `?` = autres formulations (séparées par `|`) ·
ligne `→` = lien proposé · le reste = la réponse.

## Qu'est-ce que K3ui ?

? c'est quoi k3ui | présentation de k3ui | à quoi sert k3ui
K3ui est une bibliothèque de web components Material 3 Expressive (Lit + TypeScript), utilisable avec n'importe quel framework ou en HTML pur : un fichier JS et un fichier CSS suffisent. K3ux est le compagnon optionnel pour les animations, médias et graphiques.
→ #/overview

## Comment installer K3ui ?

? installation | npm install | ajouter k3ui à mon projet | démarrer avec k3ui
Avec npm : `npm i @kam3leon/k3ui`, puis `import { K3UI } from '@kam3leon/k3ui'` et `import '@kam3leon/k3ui/k3ui.css'`, et enfin `await K3UI.init()`. Sans bundler : ajoutez `<link rel="stylesheet" href="dist/k3ui.css">` et `<script type="module" src="dist/k3ui.js"></script>`.
→ #/quick-start

## Comment changer la couleur principale du thème ?

? changer la couleur | couleur seed | modifier le thème | couleur primaire | personnaliser les couleurs
Passez une couleur « seed » à l'init : `K3UI.init({ theme: { seed: '#00639B' } })`. Toute la palette (primary, secondary, surfaces…) est calculée à partir de cette couleur. Vous pouvez rappeler `init()` à tout moment, les options sont fusionnées.
→ #/color-roles

## Comment activer le mode sombre ?

? dark mode | thème sombre | mode nuit | light dark
Utilisez `K3UI.init({ theme: { mode: 'dark' } })`. Valeurs possibles : `light`, `dark`, `system` (suit l'OS) et `auto` (clair de 07:00 à 18:00, sombre sinon).
→ #/color-roles

## Comment gérer le contraste élevé ?

? contraste | high contrast | accessibilité des couleurs
`K3UI.init({ theme: { contrast: 'high' } })`. Valeurs : `default`, `medium`, `high` ou `auto` (suit le réglage `prefers-contrast` de l'OS).
→ #/color-roles

## K3ui est-il gratuit ?

? prix | licence | open source | combien ça coûte | publicité
Oui. K3ui est open source sous licence MIT, sans publicité. Les effets holographiques optionnels de K3ux (`holo-effects.css`) sont sous GPL-3.0.

## Comment réduire la taille du bundle ?

? poids | taille du fichier | chargement à la demande | lazy loading | trop lourd
Utilisez l'entrée `k3ui/lazy` : une base d'environ 37 kB gzip, puis un chunk par composant chargé seulement s'il est présent dans la page (`components: 'auto'`). Vous pouvez aussi générer un pack sur mesure avec le Pack Builder.
→ #/pack

## Qu'est-ce que le Pack Builder ?

? pack sur mesure | custom pack | choisir mes composants | pack.html
Le Pack Builder permet de cocher uniquement les composants voulus et de télécharger un fichier unique `k3ui.pack.js` (le cœur est toujours inclus, les dépendances sont résolues automatiquement). La sélection est enregistrée dans l'URL pour être partagée.
→ #/pack

## Puis-je utiliser K3ui avec React ?

? react | jsx | next.js | wrappers react
Oui. Les web components fonctionnent partout, et le paquet `k3ui-react` fournit des wrappers React fins basés sur `@lit/react`.

## Comment passer l'interface en arabe ou en hébreu (RTL) ?

? rtl | right to left | direction | sens de lecture
`K3UI.init({ direction: 'rtl' })` écrit `dir="rtl"` sur `<html>` ; les composants s'adaptent automatiquement.

## Comment changer la langue des composants ?

? langue | locale | traduction | i18n
`K3UI.init({ locale: 'fr-FR' })` (tag BCP 47, ou simplement `fr` / `en`).

## Les composants sont-ils accessibles ?

? accessibilité | a11y | clavier | lecteur d'écran | aria
Oui : les dialogs et sheets modales piègent le focus, se ferment avec Échap et rendent le focus à l'élément d'origine ; les champs de formulaire sont « form-associated » (validation native, FormData) et les mouvements respectent `prefers-reduced-motion`.
→ #/a11y

## Comment désactiver les animations ?

? réduire les animations | reduced motion | motion
`K3UI.init({ motion: { reduce: 'always' } })` réduit les animations pour tout le monde ; le réglage de l'OS est toujours respecté.
→ #/motion

## Comment changer la police ?

? police | font | typographie personnalisée | changer la typo
Redéfinissez les variables CSS `--k3-ref-typeface-brand` (titres) et `--k3-ref-typeface-plain` (texte courant), par exemple `:root { --k3-ref-typeface-plain: 'Inter', system-ui, sans-serif; }`. Par défaut : Google Sans puis la police système.
→ #/typography

## Qui a créé K3ui ?

? auteur | créateur | qui développe k3ui | mainteneur
K3ui est conçu et maintenu par Kam3leoN. Le code source est sur GitHub (Kam3leoN/k3ui-expressive) et les contributions sont bienvenues.

## Comment ouvrir une boîte de dialogue ?

? dialog | modale | popup | ouvrir un k3-dialog
Placez un `<k3-dialog>` dans la page puis appelez `.show()` pour l'ouvrir et `.hide()` pour la fermer.
→ #/dialog

## Cet assistant est-il payant ?

? assistant | ia | intelligence artificielle | clé api | chatbot
Non. Par défaut l'assistant fonctionne à 100 % dans votre navigateur : il cherche dans la doc et cette FAQ, sans compte, sans clé et sans frais. Une clé Groq ou Gemini personnelle reste possible en option dans les réglages.

## Comment alimenter l'assistant avec mes propres données ?

? ajouter mes données | ma faq | base de connaissances | personnaliser l'assistant | knowledge
Écrivez un fichier Markdown (`## Question`, lignes `?` pour les variantes, `→` pour un lien, puis la réponse) ou un JSON `[{ "q": "…", "a": "…" }]`. Ajoutez-le avec `<meta name="k3-assistant-knowledge" content="/ma-faq.md">`, un bloc `<script type="text/markdown" data-k3-knowledge>`, ou en JavaScript : `K3Assistant.addMarkdown(texte)`. Sur cette doc, le bouton « Importer mes données » des réglages permet d'essayer.
