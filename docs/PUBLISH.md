# Publish npm — sans OTP

## Setup one-shot

```bash
npm run release:setup
```

Crée un **Granular Access Token** sur [npm Access Tokens](https://www.npmjs.com/settings/~/tokens) avec :

| Option | Valeur |
| --- | --- |
| Bypass two-factor authentication | **ON** |
| Packages permissions | **Read and write (publish and stage)** — pas *stage only* |
| Packages | `@kam3leon/k3ui` (+ `@kam3leon/k3ux` stub si encore publié) ou All |
| Expiration | ≥ 90 days |

Le token est stocké hors repo : `%USERPROFILE%\.config\k3ui\npm-publish-token`  
(ou variable d’env `NPM_PUBLISH_TOKEN` pour CI).

## Publier

```bash
npm run release              # k3ui (+ stub k3ux)
node scripts/npm-publish.mjs @kam3leon/k3ui
```

Attendu : **HTTP 200/201**, verify en quelques secondes, **aucun** Windows Hello.

Depuis **2.4.0**, tout le UX vit dans `@kam3leon/k3ui`. `@kam3leon/k3ux@0.4.x` n’est qu’un **re-export déprécié**.

## Pourquoi plus de Hello / staged

La session `npm login` (WebAuthn) force un OTP **par package**, renvoie souvent **HTTP 202** (index async ~1–2 min), et laisse des versions « staged » si on relance trop tôt. Le token Bypass 2FA publie en direct.

## Fallback (déconseillé)

```bash
node scripts/npm-publish.mjs --all --otp-ok
```

Un challenge Hello par package — uniquement si le token bypass est absent / expiré.

## Renouvellement

Quand le token expire : `npm run release:setup` à nouveau (révoque l’ancien sur npmjs.com).
