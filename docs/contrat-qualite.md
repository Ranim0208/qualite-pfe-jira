# Contrat de qualité

Ce fichier est la référence des indicateurs et des seuils du projet (rapport DEFINE, section 1.6). Toute modification ultérieure doit être justifiée et enregistrée dans Git.

## Indicateurs, objectifs et mesures

| Domaine                | Indicateur                      | Objectif                                      | Avant (v0)                          | Après (v1)                  |
| ---------------------- | ------------------------------- | --------------------------------------------- | ----------------------------------- | --------------------------- |
| Sécurité               | Accès non autorisés acceptés    | 0                                             | 1 (route GET /api/users/role/:role) | 0                           |
| Sécurité               | Routes privées protégées        | 100 %                                         | 50 sur 51                           | 51 sur 51                   |
| Fiabilité              | Tests automatisés réussis       | Au moins 95 % et aucun test critique en échec | Aucun test                          | 100 réussis sur 101 (1 todo) |
| Fiabilité              | Disponibilité sur staging       | Au moins 99 % sur la période définie          | Non mesurée                         | Non mesurée (staging local) |
| Capacité d'interaction | Tâches représentatives réussies | Au moins 80 %                                 | Non mesuré                          | 34 sur 35 (97 %)            |
| Efficience             | Durée des tâches                | Respect des durées cibles (section 1.3)       | Non mesurée                         | 3 cibles sur 3 respectées   |
| Satisfaction           | Note moyenne post-test          | Au moins 4/5                                  | Non mesurée                         | 4,4 / 5                     |

## Indicateurs de code mesurés par outil

Ces indicateurs complètent le tableau ci-dessus. Règle de verdict : un écart par rapport à l'objectif est un défaut ; une valeur déjà conforme est un constat, pas un défaut.

| Domaine                | Indicateur                                        | Outil       | Objectif                                         | Avant (v0) A / B                | Après (v1) A / B                                      |
| ---------------------- | ------------------------------------------------- | ----------- | ------------------------------------------------ | ------------------------------- | ----------------------------------------------------- |
| Fiabilité              | Bugs ouverts                                      | SonarQube   | 0                                                | 10 / 7                          | 0 / 0                                                 |
| Sécurité               | Vulnérabilités ouvertes                           | SonarQube   | 0                                                | 0 / 1 (CORS, S5122)             | 0 / 0                                                 |
| Sécurité               | Injection HTML dans les rapports                  | Test manuel | Aucune                                           | B : exécutée                    | B : bloquée (captures avant/après)                    |
| Sécurité               | Secrets réels dans le code                        | gitleaks    | 0                                                | À relire                        | 0 détecté (faux positifs exclus par `.gitleaks.toml`) |
| Sécurité               | Failles des dépendances critiques                 | npm audit   | 0                                                | Backend 3, frontend 1           | Constat daté, voir règle 4                            |
| Capacité d'interaction | Accessibilité (Lighthouse)                        | Lighthouse  | Au moins 90                                      | A : 95 / B : 78 et 77           | A : 95 / B : 100 et 100                               |
| Maintenabilité         | Complexité par fichier                            | SonarQube   | Au plus 30 (proposition, à valider en équipe)    | A : 92, 85, 47 / B : 55, 39, 35 | Non traité                                            |
| Maintenabilité         | Couverture de lignes                              | Jest        | Au moins 50 % (proposition, à valider en équipe) | 0 %                             | 42,98 % (backend entier)                              |
| Performance            | Score de performance, médiane de plusieurs essais | Lighthouse  | Pas de cible                                     | A : 86                          | A : 90, bruit de mesure (essais de 76 à 94)           |

## Périmètre D (Réunions, Validations)

| Indicateur                  | Objectif | Avant (v0) | Après (v1) |
| --------------------------- | -------- | ---------- | ---------- |
| Bugs SonarQube              | 0        | 14         | 0          |
| Vulnérabilités SonarQube    | 0        | 0          | 0          |
| Routes protégées sans jeton | 100 %    | 16 sur 16  | 16 sur 16  |

Mesure « après » : commit `1228540` (`docs/mesures/v1/perimetre-D/`).

## Justification des seuils

- **0 bug et 0 vulnérabilité** : ces alertes signalent des risques de fiabilité ou de sécurité à traiter.
- **100 % de routes privées protégées** : une seule route ouverte suffit à exposer des données.
- **0 secret** : un secret publié dans Git reste dans l'historique ; contrôle par gitleaks en CI.
- **Couverture 50 % et complexité 30** : propositions de l'équipe, pas des valeurs imposées par une norme.

Références : ISO/IEC 25010:2023 pour la qualité du produit ; ISO/IEC 25019:2023 pour la qualité à l'utilisation, avec le vocabulaire de l'édition 2011 (efficacité, efficience, satisfaction), comme dans le rapport (section 1.4).

## Règles de mesure

1. Les valeurs « Avant » viennent du tag `v0-baseline` (commit `d6a2093`), qui ne bouge jamais.
2. Toujours lancer `npm ci` avant SonarQube : sans les dépendances, il voit 21 bugs au lieu de 47. La référence est le rescan `v0-rescan`.
3. Performance : plusieurs essais, on retient la médiane et on n'annonce aucun gain inférieur au bruit de mesure.
4. `npm audit` dépend de la date (la base des failles évolue) : il sert de constat, jamais de preuve d'amélioration.
5. Les jetons (SONAR_READ, SONAR_TOKEN) ne sont jamais écrits dans Git.
6. Aucun chiffre ne vient de l'IA : chaque valeur sort d'une commande lancée sur le dépôt (`docs/IA.md`).

## Règles de travail

- Un défaut = une branche `feature/...` = une Pull Request vers `develop`.
- Chaque Pull Request est relue par un autre membre avant la fusion.
- Une PR de correction indique la mesure avant/après dans sa description.
- Les branches `main` et `develop` sont protégées dans GitHub : une approbation et le contrôle `CI OK` sont exigés avant la fusion.

## Périmètres et responsables

| Périmètre | Contenu                                                | Responsable |
| --------- | ------------------------------------------------------ | ----------- |
| A         | Projets, Sprints, Dashboard                            | Mehdi       |
| B         | Utilisateurs, Authentification, User Stories, Rapports | Ranim       |
| C         | Tâches                                                 | Ryned       |
| D         | Réunions, Validations                                  | Maycem      |

## Critères d'acceptation de la validation à mi-parcours

- Les 11 défauts de A et B ont une cause racine et un responsable (`docs/plan-action.md`).
- Chaque correction annoncée est prouvée par une mesure « après » reproductible.
- Ce qui n'est pas corrigé est dit à l'oral.

## Notes de lecture

- Les valeurs « Avant » sont mesurées sur le tag v0-baseline, les valeurs « Après » sur la version corrigée (re-mesure finale des 24, 25 et 26 décembre 2026, détail dans `docs/tableau-de-bord.md`). Les résultats bruts, les outils et les commandes sont dans `docs/mesures/`.
- Routes protégées : scan de toutes les routes de l'API sans jeton, hors inscription et connexion, publiques par conception (`docs/mesures/v0/scan-routes-sans-token.csv` et `docs/mesures/v1/scan-routes-sans-token.csv`).
- Tests : au 26 décembre 2026 (commit `83400a6`), 100 tests réussis et 1 todo sur l'ensemble du projet. Couverture Jest : 42,98 % des lignes et 41,06 % des instructions, encore sous la cible proposée de 50 %.
- Tests utilisateurs : cinq participants sur le staging local, les 24 et 25 décembre 2026 (`docs/mesures/usage/resultats.md`). La disponibilité n'est pas mesurée, car aucun serveur ne reste en service.
