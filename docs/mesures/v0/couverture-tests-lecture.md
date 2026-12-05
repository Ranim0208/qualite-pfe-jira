# Couverture de tests - v0-baseline

Outil : recherche de fichiers de test et de scripts de test dans le tag v0-baseline (PowerShell). Date : 2026-12-05.
Commande : voir docs/mesures/commandes.md (section couverture). Resume : Get-ChildItem -Recurse -File -Include *.test.js,*.spec.js,*.test.jsx,*.spec.jsx, hors node_modules.

| Mesure | Valeur |
|---|---|
| Fichiers de test | 0 |
| Script de test backend | absent (package.json : "echo Error: no test specified") |
| Outil de test frontend | aucun (ni vitest, ni jest) |
| Dossiers de tests | aucun |
| Couverture de depart | 0 % |

## Lecture

- Aucun test automatise dans l'application : la couverture de depart est de 0 %. Aucune regression ne serait detectee par un test.
- Qualite concernee : fiabilite. Le contrat fixe un taux de tests reussis de 95 % minimum : sans test, ce seuil ne peut pas etre verifie.
- Action prevue : installer Jest et Supertest cote backend, ecrire les tests du perimetre B (connexion reussie, mauvais mot de passe, route protegee sans jeton), puis mesurer la couverture avec la meme commande avant et apres.
