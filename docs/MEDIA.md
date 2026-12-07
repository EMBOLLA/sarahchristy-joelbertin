# Photos et animation d'ouverture

## Les photos

| Fichier source (photographe) | Usage | Sortie |
| --- | --- | --- |
| `_DSC1867` (couple + deux visages) | Hero : animation de l'enveloppe | `public/media/hero/*` (fond + 3 calques détourés) |
| `_DSC1879` (« Save the date » sur les mains) | Section date : zoom sur les paumes | `public/media/save-the-date-*.webp` |
| `_DSC1894`, `_DSC1892`, `_DSC1897` | « Notre histoire » : fond qui change par chapitre | `public/media/story-{1,2,3}-*.webp` |
| Visages du hero | Bordures du billet PDF | `assets/tickets/face-*.png` |

Les originaux (jusqu'à 6 700 px, plusieurs dizaines de Mo) **ne sont pas versionnés**. Toutes les sorties sont des WebP en deux largeurs, servies telles quelles (pas d'optimisation d'image à l'exécution, donc pas de quota Vercel).

Crédit : « Photographies : Spart Vision Photographie » en pied de page. Le filigrane est retiré du fond du hero, qui est reconstruit (voir ci-dessous) ; les autres photos le conservent.

## Régénérer

```bash
python3 scripts/media/build_media.py --hero chemin/_DSC1867.webp --masks scripts/media/masks --save-the-date chemin/_DSC1879.jpg --story chemin/_DSC1894.jpg chemin/_DSC1892.jpg chemin/_DSC1897.jpg
```

Prérequis : Python 3, Pillow, numpy. Le script écrit aussi `src/config/media.json` (tailles, proportions, position exacte de chaque calque dans la photo), lu par le code.

## Comment le hero est fabriqué

1. **Masques** : les trois détourages du prototype (`scripts/media/masks/`, 700 px) sont réalignés au pixel près sur l'original HD, agrandis, puis **affinés par un filtre guidé** par la photo, ce qui restitue des contours nets (cheveux, barbe).
2. **Fond** : le fond de studio est modélisé par une surface polynomiale ajustée uniquement sur les zones éloignées des personnes. On garde les couleurs et le vignettage d'origine, sans halo ni silhouette fantôme.
3. **Composition finale** en CSS (`src/components/hero/envelope-hero.module.css`) :
   - en paysage, chaque calque reprend sa position exacte dans la photo ;
   - en portrait, la composition est réajustée pour que les deux visages restent visibles.

## L'animation (GSAP + ScrollTrigger, épinglée sur 3 écrans de défilement)

| Étape | Ce qui se passe |
| --- | --- |
| 0 | Enveloppe fermée, centrée : noms à la main, cachet de cire « S&J » |
| 1 | Le cachet se détache |
| 2 | Le rabat s'ouvre et la doublure terracotta apparaît ; on aperçoit le couple à l'intérieur |
| 3 | Le couple sort de l'enveloppe, qui descend en bas de l'écran : sa poche cache l'endroit où la photo est coupée (genoux) |
| 4 | Les deux visages apparaissent, comme sur la photo originale |

- **Animations réduites** (`prefers-reduced-motion`) : la composition finale s'affiche directement, sans aucune animation.
- **Avant l'hydratation** : les calques restent masqués, pour qu'on ne voie jamais l'état final avant l'enveloppe fermée.
- **Papier** : texture de grain générée en SVG (aucune image à télécharger), ombres douces, arêtes de pliage éclairées.
