# Analyse du perimetre B (User Stories, Rapports, Login) - v0-baseline

Date : 2026-12-06. Valeurs de depart mesurees sur le tag v0-baseline, voir docs/mesures/v0/. La colonne Valeur v1 donne l'etat apres corrections, mesures du 2026-12-06, voir docs/mesures/v1/lecture-B.md.

| N | Defaut | Qualite | Mesure temoin | Valeur de depart | Cible | Action | Valeur v1 | Statut |
|---|---|---|---|---|---|---|---|---|
| 1 | Route /api/users/role/:role accessible sans jeton | Securite | Routes protegees (scan sans jeton) | 50 sur 51 (98 %) | 51 sur 51 | Ajouter le middleware d'authentification | 51 sur 51 | Corrige |
| 2 | CORS ouvert a toutes les origines (app.js) | Securite | Vulnerabilites SonarQube du perimetre B | 1 | 0 | Restreindre l'origine par variable d'environnement | 0 | Corrige |
| 3 | Accessibilite insuffisante (contraste, select sans label, pas de balise main, boutons sans nom) | Capacite d'interaction | Score Lighthouse accessibilite, Connexion et User Stories | 78 et 77 | 90 ou plus | Corriger couleurs, labels, balise main, aria-label | 100 et 100 | Corrige, re-mesure |
| 4 | Aucun test automatise | Fiabilite | Couverture de tests, tests reussis | 0 test, 0 % | Tests des parcours critiques de B, tous reussis | Tests Jest et Supertest | 12 tests reussis, 16,85 % des lignes | Partiel : authentification, routes protegees et CORS testes, parcours User Stories et Rapports non couverts |
| 5 | Fichiers trop complexes : TabReports.jsx, controllers/reports.js, Reportgenerator.js | Maintenabilite | Complexite cyclomatique SonarQube | 55, 39, 35 | Complexite en baisse apres decoupage | Decouper en fonctions plus petites | 55, 39, 37 | Non traite |
| 6 | Appels de fonction asynchrone sans await (UserStoryPage.jsx) | Fiabilite | Bugs SonarQube du perimetre B | 3 (faux positifs probables) ; 7 une fois les dependances installees, voir docs/mesures/note-methode-sonarqube.md | 0 | void fetchStories(), puis void navigate() | 0 | Corrige |
| 7 | Texte saisi interprete comme du HTML dans les rapports generes (injection) | Securite | Test manuel d'injection (docs/mesures/preuve-xss.md) | HTML interprete | Texte affiche en toutes lettres | Echapper les champs saisis (fonction escapeHtml) | Texte affiche en toutes lettres (docs/mesures/v1/preuve-xss-apres.png) | Corrige, preuve avant et apres |
| 8 | URL de l'API ecrite en dur, pas de .env.example, fichier genere suivi par Git | Maintenabilite | Occurrences de localhost:5000 dans les 4 services du perimetre B | 5 | 0 | Variable VITE_API_URL, fichiers .env.example, .gitignore | 4, toutes comme valeur de repli apres VITE_API_URL | Corrige en partie : adresse configurable, valeur par defaut conservee |

## Causes principales

- Methode : pas de revue systematique de la securite des routes, pas de tests exiges avant fusion.
- Outils : pas de lint ni de tests dans une chaine automatique, donc les defauts passent sans alerte.
- Conception : un fichier ou un controleur qui fait trop de choses, sans separation des responsabilites.
- Competences et temps : application realisee en projet de fin d'etudes, sans exigence d'accessibilite, de tests ni de securite des entrees.