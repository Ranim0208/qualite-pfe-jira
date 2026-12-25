# Analyse du périmètre A (Projets, Sprints, Dashboard) - v0-baseline

Date : 2026-12-06. Valeurs de départ mesurées sur le tag v0-baseline, voir docs/mesures/v0-rescan/. La colonne Valeur v1 donne l'état après corrections, voir docs/mesures/v1-A/lecture-A.md et docs/mesures/v1-A/lecture-lighthouse-A.md.

Périmètre : 25 fichiers (3987 lignes) et 15 routes (/api/projects, /api/sprints, /api/dashboard). Méthode des points chauds : complexité par fichier (SonarQube), car l'historique Git est trop court pour compter les modifications.

## Défauts

| N | Défaut | Qualité | Mesure témoin | Valeur de départ | Cible | Action | Valeur v1 | Statut |
|---|---|---|---|---|---|---|---|---|
| 1 | Appels de fonction asynchrone sans await (useMyProject.js, Dashboardpage.jsx) | Fiabilité | Bugs SonarQube du périmètre A | 10 (règle S9383) | 0 | Préfixer par void les appels volontairement non attendus | 0 | Corrigé |
| 2 | Aucun test automatisé sur les routes de A | Fiabilité | Tests des routes de A | 0 test | Accès sans jeton testé sur les 15 routes | Tests Jest et Supertest (backend/tests/perimetre-A.test.js) | 16 tests réussis (15 routes et un jeton invalide) | Partiel : contrôle d'accès testé, logique métier (création de projet, sprints, calculs du dashboard) non testée |
| 3 | Fichiers trop complexes : controllers/dashboard.js, useMyProject.js, Dashboardpage.jsx | Maintenabilité | Complexité cyclomatique SonarQube | 92, 85, 47 | Complexité en baisse après découpage | Découper en fonctions plus petites | 92, 85, 47 | Non traité |

TabReports.jsx (complexité 55) se trouve dans le dossier de A mais appartient au périmètre B (Rapports) : il est traité dans analyse-perimetre-B.md, défaut n°5.

## Constats sans défaut

| Mesure témoin | Valeur de départ | Cible du contrat | Valeur v1 |
|---|---|---|---|
| Routes protégées sans jeton (A) | 15 sur 15 | 100 % | 15 sur 15 |
| Vulnérabilités SonarQube (A) | 0 | 0 | 0 |
| Lighthouse accessibilité (/dashboard) | 95 | 90 ou plus | 95 |
| Lighthouse bonnes pratiques (/dashboard) | 100 | non fixée | 100 |
| Lighthouse performance (/dashboard, médiane) | 86 | non fixée | 90 (bruit de mesure, 76 à 94) |

## Causes principales

- Méthode : pas de tests exigés avant fusion, pas de relecture des appels asynchrones.
- Outils : pas de lint ni d'analyse statique dans une chaîne automatique, donc les 10 bugs sont passés sans alerte.
- Conception : un controleur et un hook qui concentrent trop de responsabilités (92 et 85 de complexité).
- Compétences et temps : application réalisée en projet de fin d'études, sans exigence de tests.