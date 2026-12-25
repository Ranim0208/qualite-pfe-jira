# Ishikawa n°1 : défaut dominant du périmètre A

> Responsable : Ryned. Image générée par `python analyse/ishikawa_A.py`.

![Diagramme d'Ishikawa du périmètre A](ishikawa-A.png)

**Défaut dominant : appels asynchrones non attendus** (SonarQube, règle S9383, gravité majeure). Il compte **10 bugs dans A**, dont **9 dans `useMyProject.js`**. C'est le motif n°1 du Pareto (`docs/pareto.md`), et ce fichier est un point chaud (complexité 85, `docs/points-chauds.md`).

Concrètement, le hook lance `fetchTasks()` ou `fetchData()` sans `await` ni `.catch()`, après la création, la modification ou la suppression d'une tâche, et dans les `useEffect`. Si l'appel échoue, l'erreur est perdue : l'écran garde une liste périmée et l'utilisateur n'est pas prévenu.

## Causes par famille

| Famille | Cause | Preuve |
|---------|-------|--------|
| **Méthode** | Personne ne relisait avant la fusion | 41 PR sur 44 fusionnées par l'auteur de leurs propres commits, en médiane 2,5 min après le dernier commit (`docs/dora.md`). |
| | Aucun test exigé | 0 test et 0 % de couverture au tag `v0-baseline`. |
| **Outils** | Le lint existe mais n'est jamais lancé automatiquement | Le script `npm run lint` est dans `frontend/package.json`, mais il n'y a pas de CI : 9 violations ESLint restaient dans A et B au tag. |
| | Aucune analyse statique | Aucun pipeline ni SonarQube dans l'historique d'origine. La règle aurait bloqué les 10 bugs. |
| | Pas de règle dédiée | Le cœur d'ESLint ne détecte pas les promesses non attendues : il faut la règle `no-floating-promises` de typescript-eslint, ou SonarQube (S9383). Aucune des deux n'était en place. |
| **Conception** | Trop de responsabilités dans un seul hook | `useMyProject.js` : 475 lignes, complexité 85 (seuil du contrat : 30). |
| | Rechargement complet après chaque action | 5 des 9 bugs sont des appels `fetchTasks()`, dont 4 relancés après une création, une modification, une suppression ou une évaluation, au lieu de mettre à jour l'état local. |
| | Pas de gestion d'erreur commune pour les appels à l'API | Chaque appel gère (ou ignore) ses erreurs à sa façon. |
| **Compétences et temps** | Frontend écrit en très peu de temps | 63 commits du 18 au 29/03/2026 (10 jours, `docs/dora.md`). |
| | Découpage fait dans l'urgence | Le hook a été extrait le 26/03 à 23:49 (commit `534dcf5`), 3 jours avant la fin, d'une page de 726 lignes : la complexité a été déplacée, pas réduite. |
| | Pratique de React mal maîtrisée | Un `useEffect` ne peut pas être `async` : l'appel est lancé sans être attendu, et le piège est fréquent sans lint pour le signaler. |

## Cause racine retenue

**Aucune barrière automatique (lint, analyse, tests) ni relecture n'existait avant la fusion, sous la pression de la date de fin.** La cause technique (un hook trop gros) est réelle, mais elle vient d'une cause de processus : rien n'arrêtait le code avant qu'il arrive dans `main`.

C'est la même cause racine que pour le périmètre B (`docs/ishikawa-B.md`). Deux périmètres, écrits par des personnes différentes, ont le même défaut de processus : c'est une raison forte de la traiter par une pratique DevOps plutôt que fichier par fichier.

## Actions liées (plan d'action)

| Cause | Action | Lien au plan |
|-------|--------|--------------|
| Pas de lint ni d'analyse en chaîne | ESLint et SonarQube dans la CI, avec un Quality Gate bloquant sur les nouveaux bugs (S9383 compris) | A1, D1 |
| Pas de relecture | `main` et `develop` protégées, une PR relue par un autre membre avant fusion | Règles de travail du contrat |
| Pas de tests | Tests sur la logique de A (pas seulement l'accès aux routes) | A2 |
| Hook trop complexe | Découper `useMyProject.js` en hooks par onglet (projet, sprints, rapports, tâches) | A3 |

> Les 10 bugs ont déjà été corrigés (PR #27, préfixe `void`). Cela supprime le symptôme, pas la cause : sans la règle en CI, le défaut peut revenir au prochain commit.
