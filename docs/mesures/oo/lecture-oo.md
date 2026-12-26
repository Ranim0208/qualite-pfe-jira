# Famille de mesures orientée objet (M3)

> Responsable : Mehdi.

## Applicabilité

Le code est en JavaScript fonctionnel : l'analyse des déclarations trouve **1 seule classe** (`AppError`) sur 101 modules.
Les métriques CK (WMC, DIT, NOC, CBO, RFC, LCOM) supposent des classes métier : elles sont **non applicables** ici.
Les modèles Mongoose sont des schémas, pas des classes avec comportement.

## Substitut : couplage entre modules

| Métrique OO                 | Substitut mesuré                                    |
| --------------------------- | --------------------------------------------------- |
| CBO (couplage)              | Ce (imports internes) et Ca (modules qui importent) |
| Stabilité                   | Instabilité I = Ce / (Ca + Ce)                      |
| WMC (complexité par classe) | Complexité par fichier (SonarQube)                  |
| DIT, NOC, LCOM              | Aucun substitut : non mesurés                       |

```bash
node analyse/metriques_modules.mjs . > docs/mesures/oo/couplage-v1.csv
git worktree add ../v0 v0-baseline && node analyse/metriques_modules.mjs ../v0 > docs/mesures/oo/couplage-v0.csv
```

## Résultat, périmètre A (23 modules)

|                                  | v0 (`v0-baseline`, d6a2093) | `develop` (47198d9) |
| -------------------------------- | --------------------------- | ------------------- |
| Ce moyen                         | 2,04                        | 2,17                |
| Ca moyen                         | 2,17                        | 2,17                |
| Ce maximal (`MyProjectPage.jsx`) | 11                          | 11                  |

La hausse du Ce moyen vient des services du frontend du périmètre A, qui importent maintenant `frontend/src/config.js` (adresse de l'API centralisée) : 3 imports de plus sur 23 modules.
Modules les plus dépendants : `MyProjectPage.jsx` (Ce 11), `useMyProject.js` et `controllers/dashboard.js` (Ce 8).
Modules les plus utilisés : `projectService.js` (Ca 12), `sprintService.js` (Ca 8) : les modifier avec prudence.

Limite : seuls les imports relatifs sont comptés. Les chiffres « develop » ont été recalculés le 26/12/2026 sur `c4a246e` : aucun changement.

## Résultat, périmètre D (26 modules) : Maycem

|                                                             | v0   | v1 (`develop`) |
| ----------------------------------------------------------- | ---- | -------------- |
| Ce moyen                                                    | 3,12 | 3,27           |
| Ca moyen                                                    | 1,73 | 1,73           |
| Instabilité moyenne                                         | 0,48 | 0,50           |
| Ce maximal (`MeetingsPage.jsx`)                             | 11   | 12             |
| Complexité SonarQube du périmètre (substitut de WMC, somme) | 532  | 534            |

Lecture : le couplage augmente légèrement (4 imports de plus : deux services et deux pages de réunions). Ce n'est pas une amélioration. `MeetingsPage.jsx` est le module le plus dépendant, candidat à un découpage, non traité.
