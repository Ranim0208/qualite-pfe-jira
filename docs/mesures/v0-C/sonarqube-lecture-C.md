# SonarQube - perimetre C (Taches) - v0-baseline

Outil et commande : voir docs/mesures/commandes.md et analyse/mesurer-C.ps1. Commit analyse : d6a2093, date : 2026-12-21.
Fichiers : docs/mesures/v0-C/sonarqube-perimetre-C.csv et sonarqube-bugs-vulns-C.csv
Perimetre C (9 fichiers) : tous les fichiers dont le chemin contient "task" (a confirmer avec le chef de projet).

| Mesure | Perimetre C | Projet entier |
|---|---|---|
| Lignes de code | 2780 | 15806 |
| Bugs | 9 | 47 |
| Vulnerabilites | 0 | 2 |
| Code smells | 33 | 110 |
| Complexite cyclomatique | 277 | 1807 |
| Erreurs ESLint | 3 (5 fichiers) | 21 |

Le perimetre C pese 18 % des lignes du projet, 19 % des bugs (9 sur 47) et 15 % de la complexite.

## Lecture

- 8 bugs sur 9, frontend/src/pages/student/TasksPage.jsx, lignes 121, 144, 166, 189, 212, 241, 261 et 308 (regle javascript:S9383, gravite majeure) : une fonction asynchrone est appelee sans await ni void. Il s'agit de fetchProjects (ligne 121), fetchSprints (144), fetchStories (166) et fetchTasks (189, 212, 241, 261, 308). Si l'appel echoue, l'erreur n'est pas traitee a cet endroit. Qualite concernee : fiabilite. Action prevue : void ou await selon le cas, apres verification que chaque fonction gere ses erreurs. Meme regle que dans les perimetres A et B.
- 1 bug, frontend/src/styles/tasks.css ligne 727 (regle css:S4656, gravite majeure) : la propriete border est declaree deux fois dans la regle .tk-btn-submit ("border: none" puis "border: 1.5px solid ..."). La premiere est ecrasee. Impact visuel nul, defaut de proprete. Action prevue : supprimer la ligne inutile.
- Aucune vulnerabilite detectee par SonarQube sur ce perimetre. Cela ne prouve pas l'absence de defaut de securite cote serveur : le backend (controllers/task.js, routes/task.js) n'a ni bug ni code smell signale, et SonarQube ne detecte pas les controles d'acces manquants. Ces points demandent une lecture du code et un test (voir docs/ishikawa-C.md quand il existera).
- Fichier le plus charge : TasksPage.jsx. 771 lignes, complexite 147, 13 code smells, 8 bugs. C'est a lui seul 28 % des lignes du perimetre, 53 % de la complexite et 8 des 9 bugs. Candidat principal a un decoupage.
- Autres fichiers a surveiller : Taskmodals.jsx (complexite 51, 13 code smells), controllers/task.js (complexite 29, juste sous le seuil de 30 du contrat qualite), TaskValidationHistoryModal.jsx (complexite 24), TaskEvaluateModal.jsx (complexite 20, 5 code smells).
- ESLint : 3 erreurs sur les 5 fichiers du perimetre C dans le frontend (21 erreurs sur tout le frontend).
- Tests et couverture : aucun test automatise dans v0 (couverture 0 %). Le controleur task.js est donc entierement non teste.
