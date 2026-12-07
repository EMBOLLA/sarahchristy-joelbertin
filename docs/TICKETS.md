# Billets : flux, templates PDF, protocole

## Principe : la liste des invités fait foi

Le billet n'est **pas** en libre-service. L'invité saisit son nom ; s'il figure sur la liste du protocole, son billet s'affiche et se télécharge. Le type **solo / couple** et les noms imprimés viennent **uniquement de la liste** : un invité solo ne peut pas obtenir un billet couple, et inversement.

```
Invité ── saisit son nom ──▶ Server Action lookupTicket
                              │ Zod + honeypot anti-bot
                              ▼
            findGuestByName()  clé normalisée (accents, casse, ordre des mots ignorés),
                              │ sur le nom OU celui du/de la partenaire
                 introuvable ─┴─ trouvé
                      │            │ issueTicket() — idempotent : 1 billet par invitation
                      ▼            ▼
      « Nous ne trouvons pas ce nom »    Billet affiché à l'écran (même QR que le PDF)
      + lien WhatsApp protocole          + Télécharger le PDF (dans la langue de l'invité)
```

- **Un billet par invitation** (contrainte unique en base) : les deux membres d'un couple, chacun sur son téléphone, obtiennent **le même** billet.
- **Pas de recherche approximative** : proposer des noms proches révélerait la liste des invités. En cas de faute de frappe, le message renvoie vers le protocole (WhatsApp).
- **Re-téléchargement** : le téléphone mémorise le billet ; sinon il suffit de ressaisir son nom.

## Préparer la liste (back-office → Invités & tables)

Coller depuis Excel / Google Sheets : `Nom ; Partenaire ; Type ; Table` (en-tête facultatif).

| Règle | Pourquoi |
| --- | --- |
| `couple` exige un partenaire | Les deux noms sont imprimés sur le billet |
| `solo` refuse un partenaire | Un billet solo admet une seule personne |
| Type vide → déduit du partenaire | Saisie plus rapide |
| Table entre 1 et `WEDDING_TABLE_COUNT` | Le plan de table affiche les places restantes |

Une seule ligne invalide → **rien n'est importé** (pas de liste à moitié chargée).

## Le billet

| Élément | Détail |
| --- | --- |
| Visages | Joël en haut à gauche, Sarah en bas à droite : ils se regardent à travers le billet, comme sur la photo du hero |
| Noms | Pinyon Script, initiale dorée, taille ajustée automatiquement |
| Table | Imprimée si déjà attribuée, sinon « communiquée à l'accueil » — la fiche scannée, elle, est toujours à jour |
| QR | Pointe vers `/check/{code}` (code aléatoire 128 bits, impossible à deviner) |

### Fournir des templates définitifs (facultatif)

1. Exporter en PDF une page : `assets/tickets/ticket-solo.pdf`, `assets/tickets/ticket-couple.pdf`.
2. Laisser libres les zones dynamiques (noms, table, QR, coins des visages).
3. Ajuster `src/server/tickets/pdf-layout.ts` (points PDF, origine **en bas à gauche**). `faces: null` désactive les visages.
4. Vérifier avec `/api/tickets/{code}/pdf?inline=1`.

Les visages (`assets/tickets/face-*.png`) sont générés par `scripts/media/build_media.py`.

## Le jour J, à l'entrée

1. Se connecter une fois sur le téléphone du protocole : `/admin/login` (session 7 jours).
2. Scanner le QR (billet papier, PDF ou écran de l'invité) avec l'appareil photo :
   - cadre **vert** : pas encore entré → « Valider l'entrée » ;
   - cadre **rouge** : **déjà entré**, avec l'heure → vérifier l'identité.
3. Invité sans billet (pas de smartphone, pas fait la démarche) : back-office → **Entrées** → rechercher son nom → « Valider l'entrée » (le billet est créé à la volée). « Créer le billet » permet aussi de l'envoyer par WhatsApp à l'avance.

## Limite connue (assumée)

Connaître le nom d'un invité suffit pour afficher son billet. Le contrôle se fait à la porte (entrée unique, alerte « déjà entré »). Si nécessaire : ajouter un second facteur (ex. 4 derniers chiffres du téléphone, stockés dans la liste).
