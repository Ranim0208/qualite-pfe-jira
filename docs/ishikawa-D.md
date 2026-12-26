# Ishikawa : défaut dominant du périmètre D (Réunions, Validations)

> Responsable : Maycem. Image générée par `python analyse/ishikawa_D.py`.
> Mesures : `docs/mesures/v0/perimetre-D/` (tag `v0-baseline`, commit `d6a2093`).

![Diagramme d'Ishikawa du périmètre D](ishikawa-D.png)

**Défaut dominant : appels asynchrones non attendus** (SonarQube, règle S9383). Il représente les **14 bugs du périmètre D**, répartis dans 6 pages de réunions et de validations.

**Impact réel, à ne pas surestimer.** Les fonctions appelées ont un `try/catch`, donc l'erreur n'est pas perdue. Dans les trois pages de validations, elle est seulement écrite dans la console.

## Causes observées, par famille

| Famille | Cause | Preuve |
|---|---|---|
| Méthode | Pas de relecture avant fusion (projet d'origine) | 41 PR sur 44 fusionnées par leur auteur (`docs/dora.md`) |
| Méthode | Aucun test | Aucun fichier de test au tag |
| Outils | Lint jamais lancé automatiquement | 7 erreurs ESLint dans D (`resume.txt`) ; aucun pipeline au tag |
| Outils | Pas d'analyse statique ni de règle sur les promesses | `frontend/eslint.config.js` sans `no-floating-promises` ; pas de configuration SonarQube au tag |
| Conception | Pages répétées par rôle | 6 pages (étudiant, encadrant, entreprise) avec le même motif d'appel |
| Conception | Chargements relancés après des actions | Appels à `fetchData()` ou `fetchTasksForValidation()` (`sonarqube-bugs-vulns-D.csv`) |
| Conception | Erreurs de chargement peu visibles | `console.error` seul dans les pages de validations |
| Compétences et temps | Frontend écrit en peu de temps | Commits du 18 au 29/03/2026 (`docs/dora.md`) |

Les liens entre ces constats et les bugs sont le jugement de l'auteure : les preuves montrent que les constats existent, pas qu'ils ont causé chaque bug.

## Second défaut, hors diagramme

Des réunions pouvaient être lues par des personnes extérieures au projet (V3). SonarQube ne l'a pas signalé ; il a été relevé à la lecture du code puis confirmé par un test.
