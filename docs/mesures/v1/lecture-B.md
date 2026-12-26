# Lecture des mesures v1, périmètre B (après corrections)

Mesures du 6 décembre 2026 sur le commit 55f4f35 (branche develop), avec les mêmes outils et les mêmes commandes que la v0. Les commandes complètes sont dans `docs/mesures/commandes.md`, les résultats bruts dans ce dossier. La comparaison se fait avec la v0 re-scannée dans les mêmes conditions (voir `docs/mesures/note-methode-sonarqube.md`).

## SonarQube, périmètre B (29 fichiers)

Outil : SonarQube Community 26.12 avec sonar-scanner 12.5 (Docker). Commande : `analyse/mesurer-B.ps1 -Dossier docs\mesures\v1 -Version v1 -Scan`. Fichiers : `sonarqube-mesures.json`, `sonarqube-perimetre-B.csv`, `sonarqube-bugs-vulns-B.csv`.

| Mesure | v0 re-scanné | v1 |
|---|---|---|
| Lignes de code | 3634 | 3643 |
| Bugs | 7 | 0 |
| Vulnérabilités | 1 | 0 |
| Code smells | 36 | 36 |
| Complexité | 325 | 332 |

Interprétation : les 7 bugs (règle S9383 : promesses non attendues) et la vulnérabilité CORS (règle S5122) sont corrigés. La complexité augmente légèrement, ce qui est attendu quand des corrections ajoutent du code (échappement HTML, en-tête d'authentification). Les code smells sont inchangés. Le défaut de complexité n'est pas traité.

## SonarQube, projet entier

| Mesure | v0 re-scanné | v1 |
|---|---|---|
| Lignes de code | 15806 | 15822 |
| Bugs | 47 | 40 |
| Vulnérabilités | 2 | 1 |
| Code smells | 110 | 110 |
| Complexité | 1807 | 1816 |

Interprétation : 7 bugs de moins (3 dans `UserStoryPage.jsx`, 4 appels `navigate()`) et 1 vulnérabilité de moins (CORS). La vulnérabilité restante est hors du périmètre B.

## npm audit

Outil : npm audit. Commandes, dans `backend` puis `frontend` : `npm audit --json` et `npm audit --omit=dev --json`. Fichiers : `audit-*.json`.

| Mesure | v0 (5 déc.) | v1 (6 déc.) |
|---|---|---|
| Backend, toutes dépendances | 15 (3 critiques) | 30 (3 critiques) |
| Backend, production | 14 | 13 |
| Frontend, toutes dépendances | 18 (1 critique) | 18 (1 critique) |
| Frontend, production | 5 | 5 |

Interprétation : le total du backend double parce que Jest et Supertest ont été ajoutés en dépendances de développement. Ce n'est pas une régression de production. Les failles de production ne bougent pas de façon significative : l'écart de 14 à 13 est à lire avec prudence, car la base d'avis de sécurité évolue d'un jour à l'autre et nos corrections ne portent pas sur les dépendances de production.

## ESLint, frontend

Résultat : 21 erreurs et 5 avertissements en v0 comme en v1. Ces règles n'étaient pas visées par les corrections. Fichier : `eslint-frontend.json`.

## gitleaks (secrets)

Outil : gitleaks. Commande : `gitleaks detect --source . --report-format json --report-path docs\mesures\v1\gitleaks.json`.

Résultat : 0 secret en v0. En v1, gitleaks a d'abord signalé 3 détections dans `analyse/mesurer-B.ps1` (appels `curl -u` qui lisent le jeton dans la variable d'environnement SONAR_READ). Ce sont des faux positifs : aucune valeur secrète n'est écrite dans le script ni dans l'historique, ce qui a été vérifié par recherche des formats de jeton SonarQube. Ils sont déclarés dans `.gitleaksignore` et listés (sans valeur) dans `gitleaks-faux-positifs.json`. Après déclaration, le rapport indique 0 fuite.

## Routes protégées

Outil : scan des routes de l'API sans jeton. Fichier : `scan-routes-sans-token.csv`.

Résultat : 50 routes sur 51 protégées en v0, 51 sur 51 en v1 (hors inscription et connexion, publiques par conception). La route `GET /api/users/role/:role`, ouverte au départ, est maintenant protégée.

## Tests automatisés et couverture

Outil : Jest et Supertest. Commandes, dans `backend` : `npm test` et `npm run test:coverage`. Fichier : `jest-couverture.txt`.

| Mesure | v0 | v1 |
|---|---|---|
| Tests | 0 | 12 réussis sur 12 |
| Couverture des instructions | 0 % | 15,92 % |
| Couverture des branches | 0 % | 3,53 % |
| Couverture des fonctions | 0 % | 7,81 % |
| Couverture des lignes | 0 % | 16,85 % |

Interprétation : les tests portent sur l'authentification, les routes protégées et le CORS. La couverture reste faible, le taux de réussite seul ne suffit donc pas à conclure sur la fiabilité. SonarQube affiche 0 % parce qu'il n'importe pas le rapport de couverture.

## Lighthouse

Outil : Lighthouse 13.5.0, mode Mobile, sur le build de production du frontend (`npm run build` puis `npm run preview`, port 4173).

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Connexion, v0 | 98 | 78 | 100 | 82 |
| Connexion, v1 | 95 | 100 | 100 | 82 |
| User Stories, v0 | 92 | 77 | 100 | 83 |
| User Stories, v1 | 88 | 100 | 100 | 83 |

Connexion : mesure en ligne de commande (`npx lighthouse http://localhost:4173/ ...`). Deux essais supplémentaires donnent 96 et 97 de performance, ce qui indique une variation de quelques points d'un lancement à l'autre.

User Stories : mesure dans l'onglet Lighthouse de Chrome (fenêtre privée, « Clear storage » décoché). Un premier essai a donné 71 de performance avec un indice de vitesse du processeur de 1550, contre 2780 en v0 : la machine était saturée par SonarQube et les autres processus. Il est conservé dans `lighthouse-user-stories-essai1.report.*` mais n'est pas retenu. Le poids de la page (395 Kio) et le nombre de requêtes (12) sont identiques à la v0. L'essai retenu (indice 2469, indice de vitesse 2,3 s comme en v0) donne 88.

Interprétation : l'accessibilité passe de 78 à 100 et de 77 à 100 après les corrections (étiquettes des champs, zone principale, contrastes). Les écarts de performance restent dans la variation de mesure.

## Re-mesure finale (26 décembre 2026)

Mesure du commit `83400a6` de `develop`, avec le même script (`analyse/mesurer-B.ps1`) et les mêmes outils. Les fichiers bruts de ce dossier (SonarQube, npm audit, ESLint, gitleaks, routes, Jest) correspondent à cette mesure. Les sections ci-dessus décrivent la mesure intermédiaire du 6 décembre (commit `55f4f35`). Lighthouse n'a pas été relancé.

| Mesure | v0 | 6 décembre | 26 décembre |
|---|---|---|---|
| Bugs, périmètre B | 7 | 0 | 0 |
| Vulnérabilités, périmètre B | 1 | 0 | 0 |
| Code smells, périmètre B | 36 | 36 | 36 |
| Complexité, périmètre B | 325 | 332 | 332 |
| Lignes de code, périmètre B | 3634 | 3643 | 3649 |
| Bugs, projet entier | 47 | 40 | 0 |
| Vulnérabilités, projet entier | 2 | 1 | 0 |
| Code smells, projet entier | 110 | 110 | 110 |
| Routes protégées | 50 sur 51 | 51 sur 51 | 51 sur 51 |
| Tests réussis | aucun test | 12 | 100 (et 1 à écrire) |
| Couverture des lignes (Jest) | 0 % | 16,85 % | 42,98 % |
| npm audit, production (backend / frontend) | 14 / 5 | 13 / 5 | 2 / 0 |
| ESLint, erreurs du frontend | 21 | 21 | 20 |
| Secrets (gitleaks) | 0 | 0 après tri | 0 |

Interprétation : les bugs et les vulnérabilités signalés par SonarQube sont corrigés dans tout le projet. Les deux paquets encore signalés en production (`mongodb` et `mongoose`) sont documentés dans `docs/securite-exceptions.md`. Les code smells et la complexité n'ont pas baissé : le découpage des gros fichiers n'a pas été fait. La couverture reste sous la cible proposée de 50 %.

Limite : la couverture affichée par SonarQube (0 %) vient d'un scan local sans rapport de couverture. La valeur retenue est celle de Jest.
