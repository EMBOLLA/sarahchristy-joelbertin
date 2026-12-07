# Déploiement : Vercel + Neon

> Les migrations sont appliquées **automatiquement au début de chaque build** (`scripts/migrate.mjs`, lancé par `pnpm build`), via la connexion directe de Neon. Rien à lancer à la main : connecter Neon puis redéployer suffit.

## 1. Projet Vercel

1. vercel.com → **Add New… → Project** → importer `EMBOLLA/sarahchristy-joelbertin`.
2. Laisser les réglages détectés (Next.js, pnpm), puis **Deploy**. Ce premier build passe sans base de données : la FAQ est simplement vide.
3. **Settings → Git → Production Branch** : `main`. Chaque PR obtient alors sa propre URL de préversion, que Vercel publie en commentaire sur la PR.

## 2. Base Neon (via le Marketplace Vercel)

1. Projet Vercel → **Storage → Create Database → Neon** (plan gratuit). Région : **Frankfurt (eu-central-1)**, la plus proche du Cameroun parmi celles proposées.
2. **Connect Project** : cocher **Development, Preview et Production**. Vercel injecte alors `DATABASE_URL` (connexion poolée, utilisée par le site) et `DATABASE_URL_UNPOOLED` (connexion directe, utilisée pour les migrations).

## 3. Variables d'environnement

**Settings → Environment Variables** (cocher Preview + Production) :

| Variable | Valeur |
| --- | --- |
| `ADMIN_PASSWORD` | Phrase de passe du protocole, 12 caractères minimum |
| `SESSION_SECRET` | `openssl rand -base64 32` |
| `WEDDING_TABLE_COUNT` | Nombre de tables, par exemple `20` |
| `WEDDING_TABLE_CAPACITY` | Places par table, par exemple `10` |

## 4. Migrations

Automatiques : `pnpm build` = `node scripts/migrate.mjs && next build`. Le journal (`drizzle.__drizzle_migrations`) garantit qu'une migration n'est appliquée qu'une fois. Une migration en échec fait échouer le build : rien n'est déployé sur un schéma à moitié migré.

Pour lancer à la main (développement local) : `pnpm db:migrate`.

## 5. Redéployer

**Deployments → … → Redeploy** sur le dernier déploiement, ou un nouveau push. Les variables ne sont prises en compte qu'au déploiement suivant.

## 6. Montrer une préversion

Par défaut, Vercel protège les **préversions** par une connexion Vercel (« Vercel Authentication »). Une personne sans compte ne peut donc pas les ouvrir.

- **Settings → Deployment Protection → Vercel Authentication** : désactiver le temps de la démonstration, ou bien
- partager l'URL de **production** (branche `main`), qui n'est pas protégée.

Le site est de toute façon non référencé (`noindex`).

## 7. Après le premier déploiement

1. `/admin/login` → mot de passe `ADMIN_PASSWORD`.
2. **Invités & tables** → coller la liste des invités.
3. **FAQ** → ajouter les questions.
4. Tester avec un nom de la liste dans « Votre billet ».

## Bon à savoir (plan gratuit)

- **Neon** se met en veille après quelques minutes d'inactivité et se réveille automatiquement : la première requête prend environ une seconde de plus.
- **Préversions et production partagent la même base** avec ce réglage : tout invité ajouté dans une préversion l'est aussi en production, et **une PR qui ajoute une migration l'applique dès son build de préversion**. Ça convient avant le lancement. Ensuite, active une branche Neon par préversion (option de l'intégration) pour isoler les deux.
- **Vercel Hobby** est réservé à un usage non commercial, ce qui correspond à un mariage familial.
