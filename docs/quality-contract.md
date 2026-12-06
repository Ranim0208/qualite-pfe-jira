# Contrat de qualité

Ce fichier est la référence des indicateurs et des seuils du projet (rapport DEFINE, section 1.6). Toute modification ultérieure doit être justifiée et enregistrée dans Git.

## Indicateurs, objectifs et mesures

| Domaine | Indicateur | Objectif | Avant (v0) | Après (v1) |
|---|---|---|---|---|
| Sécurité | Accès non autorisés acceptés | 0 | 1 (route GET /api/users/role/:role) | 0 |
| Sécurité | Routes privées protégées | 100 % | 50 sur 51 | 51 sur 51 |
| Fiabilité | Tests automatisés réussis | Au moins 95 % et aucun test critique en échec | Aucun test | 12 sur 12 |
| Fiabilité | Disponibilité sur staging | Au moins 99 % sur la période définie | Non mesurée | Non mesurée |
| Ergonomie | Tâches représentatives réussies | Au moins 80 % | Non mesuré | Non mesuré |
| Efficience | Durée des tâches | Respect des durées cibles (section 1.3) | Non mesurée | Non mesurée |
| Satisfaction | Note moyenne post-test | Au moins 4/5 | Non mesurée | Non mesurée |

## Notes de lecture

- Les valeurs « Avant » sont mesurées sur le tag v0-baseline, les valeurs « Après » sur la version corrigée (mesure du 6 décembre 2026, à mettre à jour après la re-mesure finale). Les résultats bruts, les outils et les commandes sont dans `docs/mesures/`.
- Routes protégées : scan de toutes les routes de l'API sans jeton, hors inscription et connexion, publiques par conception (`docs/mesures/v0/scan-routes-sans-token.csv` et `docs/mesures/v1/scan-routes-sans-token.csv`).
- Tests : les 12 tests portent sur l'authentification, les routes protégées et la configuration CORS. La couverture reste faible (16,85 % des lignes et 15,92 % des instructions, mesurées avec Jest), le taux de réussite seul ne suffit donc pas à conclure sur la fiabilité.
- La disponibilité sur staging, l'ergonomie, l'efficience et la satisfaction demandent un environnement de staging et des tests utilisateurs, qui ne sont pas encore en place.