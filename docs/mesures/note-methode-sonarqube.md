# Note de méthode : conditions du scan SonarQube

Le scan de référence (v0, tag v0-baseline) a été réalisé avant l'installation des dépendances du frontend (dossier node_modules). Sans elles, SonarQube ne connaît pas les types des bibliothèques et la règle S9383 (promesse non attendue) détecte moins de cas, par exemple les appels à navigate() de react-router-dom 7.13.1. Les scans suivants sont réalisés avec les dépendances installées : ces cas apparaissent alors dans du code qui n'a pas changé.

Pour comparer des mesures faites dans les mêmes conditions, le tag v0-baseline a été scanné une seconde fois, dépendances installées, avec la même commande et les mêmes exclusions (clé de projet qualite-pfe-jira-v0-rescan, résultats dans docs/mesures/v0-rescan). Les mesures d'origine restent conservées dans docs/mesures/v0.

| Mesure | v0 d'origine (sans dépendances) | v0 re-scanné | v1 |
|---|---|---|---|
| Bugs, projet | 21 | 47 | 44 |
| Vulnérabilités, projet | 2 | 2 | 1 |
| Bugs, périmètre B | 3 | 7 | 4 |
| Vulnérabilités, périmètre B | 1 | 1 | 0 |

La comparaison avant/après se fait entre la colonne « v0 re-scanné » et la colonne « v1 ». Règle à appliquer à chaque nouvelle mesure : installer les dépendances (npm ci dans backend et frontend) avant de lancer le scan.