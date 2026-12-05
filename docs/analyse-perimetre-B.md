# Analyse du perimetre B (User Stories, Rapports, Login) - v0-baseline

Date : 2026-12-05. Toutes les valeurs viennent de docs/mesures/v0/.

| N | Defaut | Qualite | Mesure temoin | Valeur de depart | Cible | Action prevue |
|---|---|---|---|---|---|---|
| 1 | Route /api/users/role/:role accessible sans jeton | Securite | Routes protegees (scan sans jeton) | 50 sur 51 (98 %) | 51 sur 51 | Ajouter le middleware d'authentification |
| 2 | CORS ouvert a toutes les origines (app.js) | Securite | Vulnerabilites SonarQube du perimetre B | 1 | 0 | Restreindre l'origine par variable d'environnement |
| 3 | Accessibilite insuffisante (contraste, select sans label, pas de balise main, boutons sans nom) | Capacite d'interaction | Score Lighthouse accessibilite, Connexion et User Stories | 78 et 77 | 90 ou plus | Corriger couleurs, labels, balise main, aria-label |
| 4 | Aucun test automatise | Fiabilite | Couverture de tests, tests reussis | 0 test, 0 % | Tests des parcours critiques de B, tous reussis | Tests Jest et Supertest (connexion, mauvais mot de passe, route protegee) |
| 5 | Fichiers trop complexes : TabReports.jsx, controllers/reports.js, Reportgenerator.js | Maintenabilite | Complexite cyclomatique SonarQube | 55, 39, 35 | Complexite en baisse apres decoupage | Decouper en fonctions plus petites |
| 6 | Appels de fonction asynchrone sans await (UserStoryPage.jsx) | Fiabilite | Bugs SonarQube du perimetre B | 3 (faux positifs probables) | 0 | void fetchStories() |

## Causes principales

- Methode : pas de revue systematique de la securite des routes, pas de tests exiges avant fusion.
- Outils : pas de lint ni de tests dans une chaine automatique, donc les defauts passent sans alerte.
- Conception : un fichier ou un controleur qui fait trop de choses, sans separation des responsabilites.
- Competences et temps : application realisee en projet de fin d'etudes, sans exigence d'accessibilite ni de tests.
