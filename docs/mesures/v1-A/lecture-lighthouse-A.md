# Lecture : Lighthouse, périmètre A (page /dashboard)

## Méthode
- Outil : Lighthouse (Chrome DevTools), mode Navigation, Mobile, 4 catégories.
- Fenêtre privée, page /dashboard authentifiée (compte étudiant de test), « Clear storage » décoché.
- Avant : code du tag v0-baseline. Après : code de develop (v1-A).
- SonarQube arrêté pendant les mesures pour limiter la charge de la machine.
- 3 mesures avant, 4 mesures après, valeur retenue = médiane.

## Résultats
| Catégorie | Avant (tag) | Après (develop) |
|---|---|---|
| Performance (mesures) | 84, 86, 86 | 76, 93, 87, 94 |
| Performance (médiane) | 86 | 90 |
| Accessibilité | 95 | 95 |
| Bonnes pratiques | 100 | 100 |
| SEO | 83 | 83 |

## Interprétation
- La Performance varie de 76 à 94 pour le même code : c'est du bruit lié à la machine
  (benchmarkIndex 2763 pour le rapport avant, 2536,5 pour le rapport après).
  La différence de médiane (86 vers 90) ne peut donc pas être attribuée à une correction.
- Les corrections de A (void sur les promesses non attendues) ne touchent pas le rendu : aucun changement attendu, aucun constaté.
- Accessibilité, Bonnes pratiques et SEO sont identiques : pas de régression.

## Limites
- Une seule page mesurée (/dashboard). Machine personnelle, résultats non comparables à un autre poste.
- SEO 83 non traité : hors périmètre des corrections de cette itération.

## Fichiers
- Avant : docs/mesures/v0-rescan/lighthouse-dashboard.report.json et .html
- Après : docs/mesures/v1-A/lighthouse-dashboard.report.json et .html