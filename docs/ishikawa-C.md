# Ishikawa : défaut dominant du périmètre C (Tâches)

> Responsable : Ryned. Image générée par `python analyse/ishikawa_C.py`.
> Mesures : `docs/mesures/v0-C/` (tag `v0-baseline`, commit `d6a2093`). Le diagramme ne montre que les causes **prouvées**. Les hypothèses sont listées plus bas, séparément.

![Diagramme d'Ishikawa du périmètre C](ishikawa-C.png)

**Défaut dominant : appels asynchrones non attendus** (SonarQube, règle S9383, gravité majeure). Il compte **8 des 9 bugs du périmètre C**, tous dans `frontend/src/pages/student/TasksPage.jsx` (lignes 121, 144, 166, 189, 212, 241, 261 et 308). Le 9e bug est un doublon de propriété CSS sans effet (`tasks.css`, ligne 727). C'est le motif n°1 du Pareto (`docs/pareto.md`) et `TasksPage.jsx` est le fichier le plus chargé de C : 771 lignes, complexité 147, soit 53 % de la complexité du périmètre.

**Impact réel, à ne pas surestimer.** Les huit fonctions appelées (`fetchProjects`, `fetchSprints`, `fetchStories` et `fetchTasks`) ont chacune leur propre `try/catch`. Une erreur n'est donc pas perdue. Le vrai défaut est ailleurs : les trois premières se contentent de `console.error`, sans message à l'utilisateur ; seule `fetchTasks` affiche un message d'erreur. Même constat que pour le périmètre B.

## Causes prouvées, par famille

| Famille | Cause | Preuve |
|---------|-------|--------|
| **Méthode** | Personne ne relisait avant la fusion | 41 PR sur 44 fusionnées par l'auteur de leurs propres commits, médiane 2,5 min après le dernier commit (`docs/dora.md`). |
| | Aucun test | 0 test et 0 % de couverture au tag ; `controllers/task.js` (182 lignes, complexité 29) n'est couvert par aucun test. |
| **Outils** | Le lint existe mais n'est jamais lancé automatiquement | 3 erreurs ESLint dans les fichiers de C (21 sur tout le frontend), `docs/mesures/v0-C/resume.txt`. Aucun pipeline à l'époque. |
| | Aucune analyse statique | Pas de SonarQube dans l'historique d'origine ; la règle S9383 aurait signalé les 8 bugs. |
| | Pas de règle sur les promesses non attendues | Le cœur d'ESLint ne les détecte pas : il faut `no-floating-promises` (typescript-eslint) ou SonarQube. |
| **Conception** | Une page fait tout | `TasksPage.jsx` : 771 lignes, complexité 147, 13 code smells (seuil du contrat : 30 par fichier). |
| | Rechargement complet après chaque action | `fetchTasks()` est relancé après la création, la modification, la suppression et l'évaluation (lignes 212, 241, 261, 308), plus un appel dans un `useEffect` (ligne 189) : 5 des 8 bugs. |
| | Chargements qui n'avertissent pas | `fetchProjects`, `fetchSprints` et `fetchStories` : `console.error` seul. |
| **Compétences et temps** | Frontend écrit en peu de temps | 63 commits du 18 au 29/03/2026 (`docs/dora.md`). |
| | Remaniement tardif de la page | Commit `534dcf5` « Improve modularity », 26/03/2026 à 23:49, trois jours avant la fin. |

## Hypothèses (non prouvées : à ne pas présenter comme des faits)

| Hypothèse | Pourquoi elle reste une hypothèse | Comment la valider |
|-----------|-----------------------------------|--------------------|
| L'équipe connaît mal le piège de `async` dans `useEffect` | Aucune trace écrite ; un oubli de `await` peut être volontaire (fonction qui gère déjà ses erreurs). | Demander à l'auteur de `TasksPage.jsx` ; sinon la retirer. |
| La date de fin a poussé à livrer sans relire | Seul indice : les dates de commit. | Les dates ne prouvent pas l'intention : à formuler comme « cohérent avec », jamais comme une cause établie. |

## Défauts du backend que SonarQube ne voit pas

SonarQube n'a rien signalé sur `controllers/task.js`, `routes/task.js` et `models/task.js`. La lecture du code (tag `v0-baseline`) relève pourtant des défauts. Ils ont d'abord été **prouvés par lecture**. B2, B3 et B4 ont ensuite été couverts par des tests et corrigés (PR #54, #60 et #67).

| Réf. | Défaut | Où | Gravité attendue |
|------|--------|----|------------------|
| B1 | Aucun contrôle d'appartenance : tout étudiant connecté peut modifier ou supprimer **la tâche de n'importe quel projet**. Le code ne vérifie que le rôle. | `controllers/task.js` : `createTask`, `updateTask`, `deleteTask` | Élevée (contrôle d'accès) |
| B2 | `deleteTask` ne vérifie pas que la tâche appartient à la user story de l'URL (`updateTask` et `getTaskHistory` le font). | `controllers/task.js`, ligne 189 et suivantes | Moyenne |
| B3 | `deleteTask` renvoie `err.message` brut avec un statut 500 et contourne le gestionnaire d'erreurs commun. | `controllers/task.js`, ligne 213 à 215 | Moyenne (fuite d'informations) |
| B4 | Le titre saisi est inséré tel quel dans une expression régulière : le titre « . » est considéré comme doublon de n'importe quel titre d'un caractère, et un titre avec une parenthèse non fermée fait échouer la requête. | `controllers/task.js`, ligne 33 | Moyenne |
| B5 | La route de suppression autorise le rôle `company`, mais le contrôleur lui répond 403 : la règle de la route et celle du contrôleur se contredisent. | `routes/task.js`, ligne 282 ; `controllers/task.js`, ligne 196 | Faible |
| B6 | `validated: { type: Boolean, value: false }` : `value` n'est pas une option Mongoose, la valeur par défaut n'existe pas (il faut `default`). Sans effet aujourd'hui car `createTask` fixe `validated: false`. | `models/task.js`, ligne 52 | Faible (latent) |
| B7 | La documentation Swagger ne correspond pas au code : elle décrit `name` alors que le code lit `title`, et réserve la suppression à `company/admin`. | `routes/task.js`, en-tête | Faible |

À noter pour B4 : le cas « . » se reproduit en JavaScript, dont l'expression régulière suit la même règle ; il reste à le confirmer sur MongoDB. Et B1 est un contrôle d'accès manquant, pas une faille exploitée : le scan sans jeton de `docs/mesures/v0/` montre que toutes les routes de tâches refusent bien un appel **sans** jeton (401).

## Cause racine retenue

**Aucune barrière automatique (tests, lint, analyse) ni relecture n'existait avant la fusion.** Elle explique les deux familles de défauts : les 8 bugs du frontend, que SonarQube aurait signalés, et les défauts du backend, que seuls un test ou une relecture auraient révélés (B1 à B3 notamment). C'est la même cause racine que pour A et B (`docs/ishikawa-A.md`, `docs/ishikawa-B.md`) : le traiter par une pratique DevOps est plus efficace que fichier par fichier.

## Actions liées (plan d'action)

| Cause | Action | Lien au plan |
|-------|--------|--------------|
| Pas de lint ni d'analyse en chaîne | ESLint et SonarQube dans la CI avec Quality Gate bloquant (déjà en place sur `develop`) | CI |
| Pas de relecture | Une PR relue par un autre membre avant fusion | Règles de travail |
| Pas de tests | Tests du contrôleur `task.js` : B1, B2, B4, puis chemins nominaux | T1 |
| Défauts B1 à B3 | Contrôle d'appartenance, cohérence user story, `next(err)` | C1 |
| Défaut B4 | Échapper le titre ou comparer sans expression régulière | C1 |
| Page trop complexe | Découper `TasksPage.jsx` (liste, formulaires, chargements) | C1 |
| Chargements sans message | Afficher une erreur à l'utilisateur dans les trois chargements | C1 |

> Ce document décrit l'état de départ (`v0-baseline`). Corrigés depuis : les 8 promesses et les messages de chargement (PR #61), B2 et B3 (PR #67), B4 (PR #60). Restent ouverts : B1, B5, B6, B7 et le découpage de `TasksPage.jsx`. Suivi : `docs/plan-action.md`.
