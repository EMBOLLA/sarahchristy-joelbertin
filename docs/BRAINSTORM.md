# Brainstorm & décisions

## Décisions actées

| Sujet | Décision | Pourquoi |
| --- | --- | --- |
| Backend | **Next.js seul** (Route Handlers + Server Actions), pas de NestJS | Nest sur Vercel Hobby = une fonction serverless monolithique : cold start 1–3 s, 2 projets, CORS, 2 déploiements. Pour ~6 endpoints, coût sans bénéfice. La logique métier vit dans `src/server/` (services purs) → extractible vers Nest plus tard si le besoin apparaît. |
| Base de données | **Neon** + Drizzle | Supabase Free met le projet en pause après 7 jours d'inactivité — risque réel entre deux vagues d'envoi. Neon se réveille seul (<1 s). Driver HTTP = pas de pool TCP à épuiser. |
| Accès au billet | **Liste fermée** : l'invité saisit son nom, le billet n'existe que s'il est sur la liste | Révisé après le premier jet (formulaire ouvert + marque « hors liste ») : le type solo/couple doit venir de la liste, sinon un invité solo peut télécharger un billet couple. Voir [`TICKETS.md`](TICKETS.md). |
| Hero | **Photo détourée animée** (enveloppe GSAP), pas de vidéo | Le prototype des mariés : calques HD + fond reconstruit, aucune vidéo Canva à produire ni à encoder. Voir [`MEDIA.md`](MEDIA.md). |
| i18n | Natif Next, sans next-intl | Deux langues, pas de pluriels complexes (Intl.PluralRules suffit). Pages statiques, zéro dépendance, typage strict (une clé manquante en EN = erreur de compilation). |
| URL | `/` réécrit vers `/fr` ou `/en` (pas de redirection) | Lien propre à partager sur WhatsApp ; choix explicite mémorisé en cookie, prioritaire sur la langue de l'appareil. |

## Point de vigilance : le QR code doit pointer vers un état *vivant*

Le PDF est téléchargé **avant** l'attribution des tables. Si on grave le n° de table dans le PDF, il sera faux/absent pour la majorité des invités.

→ Le QR encode uniquement une URL `/{origin}/check/{publicCode}` (id opaque, 128 bits). À l'entrée, le protocole scanne et voit **en temps réel** : nom, solo/couple, statut sur la liste, table, déjà entré ou non. Le PDF affiche la table *si* elle est connue au moment du téléchargement (bonus), mais la source de vérité reste le scan.

Bonus anti-fraude : le check-in marque `checked_in_at` → un billet scanné deux fois est signalé.

## Point de vigilance : la recherche par nom

Normalisation : accents, casse, ponctuation et ordre des mots sont ignorés (`src/lib/wedding/names.ts`, testé). Pas de recherche approximative côté public : elle révélerait les noms des autres invités. Une faute de frappe renvoie vers le protocole (WhatsApp).

## Améliorations proposées

### Priorité haute (impact fort, coût faible)
- ✅ **QR code + page de scan protocole** — c'est *ton* outil le jour J.
- **Image Open Graph** (`opengraph-image.tsx`) : le faire-part sera partagé sur WhatsApp, l'aperçu est la première impression.
- **Ajouter au calendrier** : fichier `.ics` (Route Handler) + lien Google Calendar.
- **Programme de la journée** (timeline cérémonie → vin d'honneur → dîner) ; le jour J, l'étape en cours est mise en avant.
- **Dress code** et **contact protocole** (bouton WhatsApp `wa.me`) dans la FAQ.
- **Re-téléchargement du billet** : retrouver son billet via le même nom (évite les doublons quand quelqu'un a perdu son PDF).

### Priorité moyenne
- **Anti-spam formulaire** : honeypot + limite par IP (Vercel n'offre pas de rate-limit gratuit natif ; une table `rate_limits` en Postgres suffit à ce volume).
- **Export CSV** de la liste des invités / billets depuis le back-office.
- **Capacité par table** : `WEDDING_TABLE_COUNT` × places → alerte quand une table est pleine.
- **Mode aperçu jour J** : `?preview=day` (back-office uniquement) pour tester l'animation sans attendre la date.

### Plus tard / optionnel
- Galerie photo post-mariage (upload invités → Vercel Blob, quota gratuit limité : à surveiller).
- PWA (billet consultable hors ligne dans la salle — réseau souvent mauvais).
- Mot / livre d'or.

## Roadmap

1. ✅ Scaffold : Next 16, shadcn, Lenis + GSAP, i18n, schéma DB
2. ✅ Thème terracotta / blanc cassé / or, Pinyon Script + EB Garamond
3. ✅ Back-office : liste des invités, plan de table, entrées, FAQ, export CSV, scan à la porte
4. ✅ Billet sur liste fermée (nom → billet), QR à l'écran + PDF avec les visages
5. ✅ Ouverture animée (enveloppe), « Save the date » (zoom mains), « Notre histoire »
6. ⏳ Textes de « Notre histoire » (à fournir par les mariés)
7. ⏳ Heure de la cérémonie et horaires du programme
8. ⏳ Coordonnées GPS chiffrées de la mairie (pour Waze / Apple Maps)
9. ⏳ Déploiement Vercel + Neon, envoi du lien

## Reste ouvert

- **Rate-limit** du formulaire : honeypot seulement. Si du spam apparaît → table `rate_limits` en Postgres (pas besoin d'Upstash à ce volume).
- **Matching approximatif** (fautes de frappe) : `pg_trgm` pour suggérer des correspondances dans le back-office.
- **Brute-force du mot de passe admin** : pas de limitation de tentatives. Mot de passe long obligatoire (≥ 12) ; ajouter un délai progressif si le lien fuit.
