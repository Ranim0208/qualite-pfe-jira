# Famille de mesures orientée objet (M3)

> Responsable : Mehdi.

## Applicabilité

Le code est en JavaScript fonctionnel : l'analyse des déclarations trouve **1 seule classe** (`AppError`) sur 101 modules.
Les métriques CK (WMC, DIT, NOC, CBO, RFC, LCOM) supposent des classes métier : elles sont **non applicables** ici.
Les modèles Mongoose sont des schémas, pas des classes avec comportement.

## Substitut : couplage entre modules

| Métrique OO | Substitut mesuré |
|---|---|
| CBO (couplage) | Ce (imports internes) et Ca (modules qui importent) |
| Stabilité | Instabilité I = Ce / (Ca + Ce) |
| WMC (complexité par classe) | Complexité par fichier (SonarQube) |
| DIT, NOC, LCOM | Aucun substitut : non mesurés |

```bash
node analyse/metriques_modules.mjs . > docs/mesures/oo/couplage-v1.csv
git worktree add ../v0 v0-baseline && node analyse/metriques_modules.mjs ../v0 > docs/mesures/oo/couplage-v0.csv
```

## Résultat, périmètre A (23 modules)

| | v0 (`v0-baseline`, d6a2093) | `develop` (47198d9) |
|---|---|---|
| Ce moyen | 2,04 | 2,17 |
| Ca moyen | 2,17 | 2,17 |
| Ce maximal (`MyProjectPage.jsx`) | 11 | 11 |

La hausse du Ce moyen vient des services du frontend du périmètre A, qui importent maintenant `frontend/src/config.js` (adresse de l'API centralisée) : 3 imports de plus sur 23 modules.
Modules les plus dépendants : `MyProjectPage.jsx` (Ce 11), `useMyProject.js` et `controllers/dashboard.js` (Ce 8).
Modules les plus utilisés : `projectService.js` (Ca 12), `sprintService.js` (Ca 8) : les modifier avec prudence.

Limite : seuls les imports relatifs sont comptés. Les chiffres « develop » sont à refaire sur le tag `v1-final`.
