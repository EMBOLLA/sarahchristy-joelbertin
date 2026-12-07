# Faire-part — Sarah Christy & Joël Bertin

Site de faire-part de mariage, mobile first, bilingue FR/EN (selon la langue de l'appareil).

- Ouverture : une enveloppe s'ouvre au scroll, le couple en sort, leurs visages apparaissent (photo détourée, GSAP)
- « Save the date » : zoom sur leurs mains où la date est écrite, compte à rebours, ajout au calendrier
- Notre histoire : chapitres sur un fond photo qui change au fil du défilement
- Billet : l'invité saisit son nom → vérifié dans la liste → billet affiché (QR) et PDF à son nom (solo ou couple selon la liste)
- Programme, lieux avec GPS (Google Maps / Waze / Apple Maps), FAQ éditable, contact WhatsApp
- Back-office protocole : liste des invités, plan de table, entrées, scan à la porte ; animation le jour J

## Stack

| Couche | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, `proxy.ts`) |
| UI | shadcn/ui (base-nova, Base UI) + Tailwind v4 — terracotta / blanc cassé / or |
| Typo | Pinyon Script (titres, noms) + EB Garamond (texte), licences OFL |
| Motion | GSAP 3 + ScrollTrigger, Lenis (piloté par le ticker GSAP) |
| i18n | Natif Next (`app/[lang]` + `next/root-params`), dictionnaires typés |
| Données | Neon Postgres + Drizzle ORM (HTTP serverless en prod, node-postgres en local) |
| PDF | pdf-lib + fontkit, QR via `qrcode` |
| Hébergement | Vercel Hobby |

## Démarrage

```bash
pnpm install
```

```bash
cp .env.example .env.local
```

```bash
pnpm db:migrate
```

```bash
pnpm dev
```

Postgres local en une commande : voir [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#développement-local).

## Scripts

| Script | Rôle |
| --- | --- |
| `pnpm dev` / `build` / `start` | Cycle Next standard |
| `pnpm typecheck` | Génère les types de routes puis `tsc --noEmit` |
| `pnpm lint` | ESLint (config Next) |
| `pnpm test` | Vitest — logique pure (locale, noms, phase du mariage, CSV, calendrier, validation) |
| `pnpm db:generate` / `db:migrate` / `db:studio` | Drizzle Kit |

## Documentation

- [`docs/BRAINSTORM.md`](docs/BRAINSTORM.md) — décisions, améliorations retenues, roadmap
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — structure du code, i18n, données, flux billet
- [`docs/DEPLOY.md`](docs/DEPLOY.md) — mise en ligne Vercel + Neon, pas à pas
- [`docs/TICKETS.md`](docs/TICKETS.md) — flux billet, templates PDF, mode d'emploi protocole le jour J
- [`docs/MEDIA.md`](docs/MEDIA.md) — photos, calques du hero, animation de l'enveloppe, régénération
- [`docs/presentation/`](docs/presentation/) — document de présentation pour les mariés (PDF)

## Où modifier quoi

- Noms, date, lieux, programme, contact : `src/config/wedding.ts`
- Photos : `scripts/media/build_media.py` (voir `docs/MEDIA.md`)
- Textes : `src/i18n/dictionaries/fr.ts` (référence) et `en.ts`
- Couleurs, arrondis : tokens dans `src/app/globals.css`
- Tables : variables d'env `WEDDING_TABLE_COUNT`, `WEDDING_TABLE_CAPACITY`
- Billets PDF : `assets/tickets/*.pdf` + `src/server/tickets/pdf-layout.ts`
- Back-office : `/admin` (mot de passe `ADMIN_PASSWORD`)
