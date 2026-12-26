# Parties de Maycem

## 2.2 SIPOC

Le SIPOC décrit l’application de suivi de PFE : qui fournit les informations (Supplier), ce qui est fourni (Input), le traitement (Process), le résultat (Output) et son destinataire (Customer).

| Fournisseur                            | Entrée                                | Processus            | Sortie                            | Client               |
| -------------------------------------- | ------------------------------------- | -------------------- | --------------------------------- | -------------------- |
| Étudiant                               | projet, sprints, user stories, tâches | Organiser le PFE     | backlog structuré                 | étudiant, encadrants |
| Étudiant                               | changements de statut                 | Suivre l’avancement  | historique, % de tâches Done      | étudiant, encadrants |
| Encadrants entreprise et universitaire | validation ou rejet d’une tâche Done  | Valider les tâches   | validation horodatée              | étudiant             |
| Étudiant                               | date, ordre du jour, compte rendu     | Gérer les réunions   | réunion complétée                 | encadrants           |
| Encadrant universitaire                | décision sur le contenu               | Valider les réunions | contenu validé                    | étudiant             |
| Étudiant                               | versions du rapport                   | Gérer les rapports   | historique des versions           | encadrants           |
| Application                            | données des processus précédents      | Produire la synthèse | dashboard, journal, rapports HTML | étudiant, encadrants |

Une tâche n’est pleinement validée qu’avec l’accord des deux encadrants. Un rejet la renvoie au statut ToDo.

## 2.4 Objectifs qualité et contrat de qualité

Le contrat de qualité (`docs/contrat-qualite.md`) est la référence des indicateurs et des seuils. Il s’appuie sur ISO/IEC 25010:2023 pour la qualité du produit et sur ISO/IEC 25019:2023 pour la qualité à l’utilisation, avec le vocabulaire de l’édition 2011.

| Domaine                | Indicateur                                           | Objectif                                    |
| ---------------------- | ---------------------------------------------------- | ------------------------------------------- |
| Sécurité               | routes privées protégées                             | 100 %                                       |
| Sécurité               | vulnérabilités, secrets réels, dépendances critiques | 0                                           |
| Fiabilité              | bugs SonarQube                                       | 0                                           |
| Fiabilité              | tests réussis                                        | au moins 95 %, aucun test critique en échec |
| Capacité d’interaction | accessibilité Lighthouse                             | au moins 90                                 |
| Maintenabilité         | couverture de lignes (proposition)                   | au moins 50 %                               |
| Maintenabilité         | complexité par fichier (proposition)                 | au plus 30                                  |

Les seuils de couverture et de complexité sont des propositions de l’équipe, à valider. La disponibilité, les tâches réussies, les durées et la satisfaction ne sont pas encore reportées dans le contrat.

Pour le périmètre D (réunions et validations), les bugs SonarQube passent de 14 à 0, sans vulnérabilité avant ni après. Les 16 routes protégées refusent l’accès sans jeton, avant comme après (commit `1228540`).

## 4.5 Plan d’action

Chaque défaut est relié à une métrique, une cause racine, une action et un responsable (`docs/plan-action.md`). Les causes racines sont un jugement d’équipe.

| Défaut (périmètre D)                            | Cause racine                           | Action                          | Résultat                  |
| ----------------------------------------------- | -------------------------------------- | ------------------------------- | ------------------------- |
| V1 : 14 bugs S9383                              | pas d’analyse automatique avant fusion | `void` devant les appels        | 0 bug                     |
| V2 : aucun test                                 | pas de test exigé avant fusion         | tests Jest et Supertest         | 13 tests réussis en local |
| V3 : réunion lisible sans être membre du projet | pas de relecture des droits d’accès    | contrôle des membres, refus 403 | corrigé et testé          |

Limite de V1 : `void` indique que la promesse n’est volontairement pas attendue, mais ne traite pas les erreurs. La correction repose sur les `try/catch` existants.

Limites restantes : la liste des réunions d’un projet (`listMeetings`) ne vérifie pas que l’utilisateur en est membre, et la réunion liée à une validation n’est pas vérifiée comme appartenant au même projet que la tâche.

## 5.3 Git, PR et revues

`main` contient la version livrée et `develop` sert à l’intégration. Le travail est fait sur des branches séparées (`feature/`, `fix/`, `test/`, `docs/`) avec des messages de commit de la forme `type(portée): message`.

La règle de l’équipe est de passer par une Pull Request vers `develop`. Depuis la protection des branches, une approbation et un pipeline réussi sont exigés avant la fusion.

Exemple de revue utile : sur la PR #90 (contrat de qualité), la relectrice a demandé trois corrections avant d’approuver (indicateur de disponibilité supprimé, norme de la qualité à l’utilisation, état du staging).
