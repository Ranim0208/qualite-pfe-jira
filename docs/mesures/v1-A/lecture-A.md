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
- Lighthouse, la couverture de tests propre au périmètre A et les indicateurs DORA ne sont pas encore mesurés.
