# Périmètre C (Tâches) : avant et après les corrections (K4c)

> Avant : tag `v0-baseline` (commit `d6a2093`), dossier `docs/mesures/v0-C/`.
> Après : `develop` au commit `62d59ed` (23/12/2026), dossier `docs/mesures/v1-C/`, produit par `analyse/mesurer-C.ps1`.
> Corrections de C1 fusionnées : #60 (B4), #61 (8 `void` et messages d'erreur côté frontend, doublon CSS), #67 (B2 et B3). Tests : #54 (T1).

## Résultats

| Mesure | Avant (v0) | Après (v1) | Évolution |
|---|---|---|---|
| Bugs SonarQube, périmètre C | **9** | **0** | -9 |
| Vulnérabilités SonarQube, périmètre C | 0 | 0 | = |
| Code smells, périmètre C | 33 | 33 | = |
| Complexité cyclomatique, périmètre C | 277 | 278 | +1 |
| Lignes de code, périmètre C | 2 780 | 2 791 | +11 |
| Erreurs ESLint, 5 fichiers de C | 3 | 2 | -1 |
| Tests automatiques du backend | 28 | 65 (+1 à faire) | +37 |
| Couverture de `controllers/task.js` | 5,95 % | **97,7 %** | +91,75 points |
| Couverture globale du backend (Jest) | 16,85 % | 25,23 % | +8,38 points |

Projet entier (pour mémoire, tous périmètres confondus, corrections de toute l'équipe) : bugs 47 → 21, vulnérabilités 2 → 1, code smells 110 → 110, erreurs ESLint du frontend 21 → 20.

## Lecture

- **Les 9 bugs de C sont fermés.** 8 par la règle S9383 dans `TasksPage.jsx` (appel marqué `void`) et 1 doublon CSS dans `tasks.css`.
- **Il faut dire honnêtement ce que ces 8 corrections changent.** Les fonctions appelées avaient déjà leur `try/catch` (voir `docs/ishikawa-C.md`) : `void` rend l'intention explicite et satisfait la règle, sans changer le comportement. L'amélioration réelle pour l'utilisateur est ailleurs : les trois chargements (projets, sprints, user stories) affichent maintenant un message d'erreur au lieu d'un simple `console.error`.
- **Trois défauts du backend sont corrigés et protégés par des tests** : B4 (le titre n'est plus lu comme une expression régulière), B2 (`deleteTask` vérifie la user story) et B3 (l'erreur passe par le gestionnaire commun). SonarQube ne les voyait pas : ils ne changent pas ses chiffres, mais les tests les empêchent de revenir.
- **Le contrôleur `task.js` est maintenant couvert à 97,7 %** (lignes 105 et 106 non couvertes), contre 5,95 % au départ.
- **Complexité et code smells n'ont pas bougé** (33 smells, complexité 277 → 278). Les corrections visaient les bugs. `TasksPage.jsx` fait toujours 771 lignes environ et reste le fichier le plus complexe du périmètre (147 au départ). Son découpage est une action **non réalisée** : elle est à garder dans le plan d'action ou à présenter comme limite.
- **B1 (contrôle d'appartenance au projet) n'est pas corrigé.** C'est le défaut le plus grave de la lecture du code (`docs/ishikawa-C.md`) : il reste un `test.todo`. Sa correction touche une règle métier et doit être décidée avec le chef de projet.
- **ESLint : 3 → 2 erreurs.** Il reste les deux erreurs de la règle `react-hooks/set-state-in-effect` dans les deux fenêtres modales (`TaskEvaluateModal.jsx` et `TaskValidationHistoryModal.jsx`) : non traitées. L'erreur de `TasksPage.jsx` (variable `err` inutilisée) est corrigée.

## Autres mesures (hors périmètre C, à titre d'information)

- **`npm audit` backend** : 31 vulnérabilités (4 critiques) contre 15 au départ. Les dépendances de production passent de 14 à 13. L'augmentation vient des dépendances de développement (tests) ou de nouveaux avis publiés depuis le 21/12 : à vérifier avec `npm audit --omit=dev` avant de la mettre dans le rapport, elle n'est pas due aux tâches.
- **`npm audit` frontend** : inchangé, 19 (2 critiques).
- **Couverture SonarQube** : affichée à 0,0 %, car le script n'envoie pas le rapport de couverture de Jest à SonarQube. Utiliser la couverture de Jest (25,23 %) comme référence, et le préciser dans le rapport.
- **Scan des routes sans jeton et gitleaks** : non relancés. Le scan des routes demande un backend démarré ; au départ, les 5 routes de tâches répondaient 401 (`docs/mesures/v0/scan-routes-sans-token.csv`).

## Limites

- La mesure « après » porte sur `develop` tout entier : les chiffres du projet incluent les corrections des autres périmètres. Seules les lignes « périmètre C » et `task.js` sont attribuables à ce travail.
- SonarQube est exécuté en local avec la même configuration qu'au départ (`analyse/sonar-project.properties`), mais sa version et ses règles peuvent évoluer : les écarts sont à lire comme des ordres de grandeur.
