# Lecture des mesures du périmètre A (Projets, Sprints, Dashboard)

Mesures du 6 décembre 2026, avant et après correction, avec les mêmes outils et les mêmes réglages.

## Périmètre

25 fichiers dont le chemin contient `project`, `sprint` ou `dashboard` (backend : contrôleurs, modèles, routes et validateurs ; frontend : composants de sprint, page Dashboard, pages et services de projet).

## Méthode

|                  | Avant (v0)                                 | Après (v1)                                           |
| ---------------- | ------------------------------------------ | ---------------------------------------------------- |
| Code mesuré      | tag `v0-baseline` (commit d6a2093)         | commit 01a0cb9 (branche `fix/promesses-perimetre-A`) |
| Dépendances      | installées (`npm ci`, backend et frontend) | installées (`npm ci`, backend et frontend)           |
| Outil            | SonarQube Community 26.12, scanner 12.5    | identique                                            |
| Projet SonarQube | `qualite-pfe-jira-v0-rescan`               | `qualite-pfe-jira`                                   |

Commandes : le scan du tag suit la procédure de `docs/mesures/commandes.md` (variable `SRC` sur le dossier du tag). La re-mesure se rejoue avec :

`powershell -ExecutionPolicy Bypass -File .\analyse\mesurer-A.ps1 -Dossier docs\mesures\v1-A -Version v1 -Scan`

## Résultats

| Indicateur du périmètre A | Avant | Après |
| ------------------------- | ----- | ----- |
| Bugs                      | 10    | 0     |
| Vulnérabilités            | 0     | 0     |
| Code smells               | 26    | 26    |
| Complexité cyclomatique   | 462   | 462   |
| Lignes de code            | 3987  | 3987  |

Fichiers de résultats bruts : `docs/mesures/v0-rescan/sonarqube-perimetre-A.csv`, `docs/mesures/v0-rescan/sonarqube-bugs-vulns-A.csv` (avant) ; `docs/mesures/v1-A/` (après).

## Lecture

- Les 10 bugs initiaux relèvent de la même règle, S9383 (promesse non attendue) : 9 dans `useMyProject.js` et 1 dans `Dashboardpage.jsx`. Un appel asynchrone était lancé sans `await`, sans `.catch` et sans marquage explicite, de sorte qu'une erreur serait ignorée silencieusement.
- Correction : l'opérateur `void` placé devant chacun des 10 appels indique que le résultat n'est pas attendu. Le comportement de l'application ne change pas, aucune fonctionnalité n'est ajoutée, et le build du frontend réussit.
- Les code smells et la complexité sont inchangés : aucune refactorisation n'a été réalisée dans ce périmètre à ce stade.
- Sur le projet entier, SonarQube passe de 47 à 30 bugs. Cette baisse cumule les corrections de ce périmètre (10 bugs) et celles du périmètre B (7 bugs).

## Limites

- Les mesures qui portent sur tout le projet (npm audit, ESLint, tests, secrets, routes) ne dépendent pas de ce périmètre : voir `docs/mesures/v1/`.
- Lighthouse : voir `lecture-lighthouse-A.md`. Les indicateurs DORA sont dans `docs/dora.md`.

## Re-mesure finale (K4a)

Mesure du 25 décembre 2026 sur le commit 815aa22 de `develop`, avec `analyse/mesurer-A.ps1` et le même outil (SonarQube Community 26.12, réinstallé à neuf sur la machine de mesure). Les fichiers bruts de ce dossier correspondent à cette mesure ; le tableau « Résultats » ci-dessus décrit la mesure intermédiaire du 6 décembre.

| Indicateur | v0 | v1 (815aa22) |
|---|---|---|
| Bugs, périmètre A | 10 | 0 |
| Vulnérabilités, périmètre A | 0 | 0 |
| Code smells, périmètre A | 26 | 26 |
| Complexité cyclomatique, périmètre A | 462 | 461 |
| Lignes de code, périmètre A | 3987 | 3990 |

Valeurs du projet entier (tous périmètres) : 0 bug, 0 vulnérabilité, 110 code smells ; 90 tests réussis et 1 à faire ; couverture Jest du backend 36,99 % des lignes ; 51 routes protégées sur 51 ; npm audit en production 2 (backend, voir `docs/securite-exceptions.md`) et 0 (frontend) ; ESLint 20 erreurs et 5 avertissements.

Limites : la couverture affichée par SonarQube (0 %) vient d'un scan local sans rapport lcov, la couverture retenue est celle de Jest. gitleaks n'est pas installé sur la machine de mesure ; le contrôle des secrets est fait par la CI. Lighthouse n'a pas été relancé.
