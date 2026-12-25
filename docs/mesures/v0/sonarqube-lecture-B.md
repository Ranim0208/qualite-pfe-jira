# SonarQube - perimetre B (User Stories, Rapports, Login) - v0-baseline

Outil et commande : voir docs/mesures/commandes.md. Commit analyse : d6a2093, date : 2026-12-05.
Fichiers : docs/mesures/v0/sonarqube-perimetre-B.csv et sonarqube-bugs-vulns-B.csv

| Mesure | Perimetre B | Projet entier |
|---|---|---|
| Lignes de code | 3634 | 15806 |
| Bugs | 3 | 21 |
| Vulnerabilites | 1 | 2 |
| Code smells | 36 | 110 |
| Complexite cyclomatique | 325 | 1807 |

## Lecture

- Vulnerabilite, backend/app.js ligne 31 (regle javascript:S5122, gravite majeure) : app.use(cors()) sans restriction d'origine. Tout site web peut appeler l'API depuis un navigateur. Le risque est limite car l'API attend un token Bearer et non un cookie, mais la regle n'est pas respectee. Qualite concernee : securite. Action prevue : restreindre l'origine autorisee par une variable d'environnement.
- 3 bugs, frontend/src/pages/student/UserStoryPage.jsx lignes 56, 110 et 121 (regle javascript:S9383, gravite majeure) : fetchStories() est appelee sans await ni void. La fonction gere deja ses erreurs avec un try/catch interne : impact reel probablement faible (faux positifs probables). Qualite concernee : fiabilite. Action prevue : void fetchStories().
- Fichiers les plus charges : Navbar.jsx (20 code smells), TabReports.jsx (complexite 55), controllers/reports.js (complexite 39), Reportgenerator.js (complexite 35). Candidats a un decoupage.
- Tests et couverture : aucun test automatise sur ce perimetre (couverture 0 %).
