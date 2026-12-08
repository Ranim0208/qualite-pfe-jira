# Points chauds de dette technique : périmètres A et B (phase Analyze)

> Responsable : Ryned. Image : `docs/points-chauds.png`. Données : `docs/mesures/analyse/points-chauds.csv`.

![Points chauds A et B](points-chauds.png)

## Principe

Un **point chaud** est un fichier à la fois **mal noté** par les outils et **souvent modifié**. C'est là que le refactoring rapporte le plus : chaque future modification passe par un code fragile. Un fichier mal noté mais rarement touché peut attendre, et le dire est une décision d'ingénieur.

On croise donc deux mesures :

| Axe | Mesure | Outil | Source |
|-----|--------|-------|--------|
| Mal noté | Complexité cyclomatique par fichier, seuil **30** (contrat de qualité) | SonarQube (v0-baseline) | `docs/mesures/v0-rescan/sonarqube-perimetre-A/B.csv` |
| Souvent modifié | Nombre de commits qui ont modifié le fichier, seuil : **plus que la médiane (2)** | `git log --follow --no-merges` | Historique des dépôts **d'origine** |

**Pourquoi l'historique d'origine ?** Ce dépôt a été créé avec un seul commit (`v0-baseline`), qui ne dit rien sur la façon dont le code a évolué. L'historique réel est dans les deux dépôts d'origine : `souaryned/pfe-backend` (58 commits, du 20/11/2025 au 29/03/2026) et `inesCherif/FrontendPFE` (63 commits, du 18/03 au 29/03/2026).

## Commande (rejouable)

```bash
python analyse/analyse_pareto_dora.py --backend ../pfe-backend --frontend ../FrontendPFE
# équivalent manuel, fichier par fichier :
git -C ../FrontendPFE log main --follow --no-merges --oneline -- src/components/Navbar.jsx | wc -l
# version de l'énoncé (tous les fichiers) :
git log --format=format: --name-only | sort | uniq -c | sort -rn
```

## Résultat : 8 points chauds

| Rang | Fichier | Périmètre | Complexité | Commits | Lignes | Lecture |
|------|---------|-----------|------------|---------|--------|---------|
| 1 | `frontend/src/components/Navbar.jsx` | B | 44 | **14** | 323 | Fichier le plus modifié de tout le frontend, et 20 code smells. |
| 2 | `backend/controllers/dashboard.js` | A | **92** | 5 | 334 | Complexité la plus élevée du projet. |
| 3 | `backend/controllers/project.js` | A | 33 | **8** | 165 | Juste au-dessus du seuil, mais touché à chaque évolution des projets. |
| 4 | `backend/controllers/reports.js` | B | 39 | 7 | 261 | |
| 5 | `frontend/src/pages/student/myproject/hooks/useMyProject.js` | A | **85** | 3 | 475 | Contient 9 des 10 bugs S9383 de A. Extrait le 26/03 d'un fichier modifié 9 fois (voir Limites). |
| 6 | `frontend/src/pages/student/myproject/tabs/TabReports.jsx` | B | 55 | 3 | 305 | |
| 7 | `backend/controllers/sprint.js` | A | 35 | 3 | 160 | |
| 8 | `frontend/src/utils/Reportgenerator.js` | B | 35 | 3 | 387 | |

Le classement suit la priorité « point chaud d'abord », puis le produit complexité × commits.

## Décisions

- **À refactorer en priorité (A)** : `useMyProject.js` et `dashboard.js`. Ce sont les deux complexités les plus élevées, et `useMyProject.js` concentre le défaut dominant de A (`docs/ishikawa-A.md`). Responsable : Mehdi (A3 du plan d'action).
- **À refactorer en priorité (B)** : `Navbar.jsx`, le fichier le plus instable du projet. Responsable : Ranim (B5).
- **Laissé en l'état, volontairement** : `Dashboardpage.jsx` (complexité 47, seulement 2 commits). Il est complexe mais stable ; le découper coûterait du temps sans réduire le risque des prochaines modifications.
- **Souvent modifiés mais simples** : `server.js` (8 commits, complexité 5), `UserStoryPage.jsx`, `AuthPage.jsx`, `controllers/userStory.js`. Pas de refactoring : des tests suffisent à sécuriser leurs changements fréquents.

## Limites

- **Renommages** : le 26/03/2026 (commit `534dcf5`, « Improve modularity »), l'ancienne page `src/pages/student/MyProjectPage.jsx` (726 lignes, **9 commits**) a été découpée en `myproject/MyProjectPage.jsx`, `hooks/useMyProject.js` et 3 onglets. `git log --follow` ne rattache pas tout cet historique au hook, qui est donc **sous-estimé** (3 commits) : en réalité, c'est le code le plus retouché du périmètre A.
- **Commits ≠ effort** : un commit peut changer une ligne ou cent. Le nombre de commits reste l'indicateur demandé par l'énoncé et le plus simple à rejouer.
- **Seuil de fréquence** : la médiane (2 commits) est basse, parce que le frontend a été écrit en 10 jours. Avec un seuil plus strict (5 commits), il ne resterait que `Navbar.jsx`, `dashboard.js`, `project.js` et `reports.js`.
