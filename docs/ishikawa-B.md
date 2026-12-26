# Ishikawa n°2 : défaut dominant du périmètre B

![Diagramme d'Ishikawa du périmètre B](ishikawa-B.png)

**Défaut dominant : API et rapports exposés** (route ouverte, CORS ouvert, injection HTML). Les trois relèvent de la **sécurité** : la route `/api/users/role/:role` renvoyait des noms et courriels sans jeton, le CORS `*` autorisait tous les sites, et un titre saisi comme du code s'exécutait dans le rapport.

## Causes par famille

| Famille | Causes | Défauts liés |
|---------|--------|--------------|
| **Méthode** | Pas de relecture des routes ni des Pull Requests ; aucun test exigé avant fusion ; pas de liste de contrôle sécurité | B1, B4 |
| **Outils** | Aucune analyse ni lint dans une chaîne automatique, donc aucune alerte ; scan de routes jamais lancé avant la mesure | B1, B2, B6 |
| **Conception** | Protection des routes à ajouter route par route (rien n'est protégé par défaut) ; CORS non restreint ; HTML des rapports construit sans échappement ; configuration écrite en dur | B1, B2, B7, B8 |
| **Compétences et temps** | Application réalisée en PFE sans exigence de sécurité ni d'accessibilité ; peu de temps pour la sécurité face aux fonctionnalités | B2, B3, B7 |

## Cause racine retenue

Aucune **barrière automatique ni relecture** n'existait avant la fusion du code : rien ne forçait à vérifier routes, CORS et entrées utilisateur. C'est pourquoi le plan d'action ajoute une chaîne CI (SonarQube, tests, gitleaks, `npm audit`) et des tests qui échouent si une route perd sa protection.

> Le lien entre ces causes et chaque défaut est un jugement de l'équipe, non une preuve.
